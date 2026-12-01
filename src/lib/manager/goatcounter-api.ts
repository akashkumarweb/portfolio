// Server-side only: GOATCOUNTER_API_TOKEN must never reach the browser.
// API docs: https://www.goatcounter.com/help/api

import { DOWNLOAD_EVENT, cleanRef } from "@/lib/analytics";

export type RefRow = { name: string; views: number; downloads: number };
export type ManagerStats = {
  days: number;
  cvViews: number;
  cvDownloads: number;
  siteVisitors: number;
  daily: { day: string; views: number; downloads: number }[];
  /** ?ref= tags from tracked links (and utm_source). */
  links: RefRow[];
  /** Websites that sent people to the CV (LinkedIn, Google, …). */
  referrers: RefRow[];
  siteReferrers: { name: string; visitors: number }[];
  pages: { path: string; visitors: number }[];
  dashboardUrl: string;
};

type HitStat = { name: string; count: number; ref_scheme?: string };
type HitList = {
  path_id: number;
  path: string;
  event: boolean;
  count: number;
  stats?: { day: string; daily: number }[];
};

export class GoatCounterError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const CV_PATH = "/cv";

function dayString(t: number): string {
  return new Date(t).toISOString().slice(0, 10);
}

export function createGoatCounterClient(opts: {
  code: string;
  token: string;
  fetch?: typeof fetch | undefined;
}) {
  const base = `https://${opts.code}.goatcounter.com/api/v0`;
  const doFetch = opts.fetch ?? fetch;

  async function get<T>(
    path: string,
    params: Record<string, string | number | boolean>,
  ): Promise<T> {
    const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
    const res = await doFetch(`${base}${path}?${qs}`, {
      headers: {
        authorization: `Bearer ${opts.token}`,
        "content-type": "application/json",
      },
    });
    if (!res.ok)
      throw new GoatCounterError(`GoatCounter ${path} answered ${res.status}`, res.status);
    return (await res.json()) as T;
  }

  return {
    async stats(days: number, now = Date.now()): Promise<ManagerStats> {
      const range = {
        start: `${dayString(now - (days - 1) * 86_400_000)}T00:00:00Z`,
        end: `${dayString(now)}T23:59:59Z`,
      };

      const [hits, total, toprefs] = await Promise.all([
        get<{ hits: HitList[] }>("/stats/hits", {
          ...range,
          limit: 100,
          daily: true,
        }),
        get<{ total: number }>("/stats/total", range),
        get<{ stats: HitStat[] }>("/stats/toprefs", { ...range, limit: 20 }),
      ]);

      const cv = hits.hits.find((h) => !h.event && h.path === CV_PATH);
      const dl = hits.hits.find((h) => h.event && h.path === DOWNLOAD_EVENT);
      const refsFor = (h: HitList | undefined) =>
        h
          ? get<{ refs: HitStat[] }>(`/stats/hits/${h.path_id}`, {
              ...range,
              limit: 100,
            }).then((r) => r.refs ?? [])
          : Promise.resolve([]);
      const [cvRefs, dlRefs] = await Promise.all([refsFor(cv), refsFor(dl)]);

      // Merge view and download referrers by name, then split tracked-link tags from websites.
      const rows = new Map<string, RefRow & { scheme: string }>();
      const add = (list: HitStat[], key: "views" | "downloads") => {
        for (const r of list) {
          const name = (r.name ?? "").trim();
          if (!name) continue; // direct visits
          const row = rows.get(name) ?? {
            name,
            views: 0,
            downloads: 0,
            scheme: r.ref_scheme ?? "o",
          };
          row[key] += r.count;
          rows.set(name, row);
        }
      };
      add(cvRefs, "views");
      add(dlRefs, "downloads");
      const sorted = [...rows.values()].sort(
        (a, b) => b.downloads - a.downloads || b.views - a.views || a.name.localeCompare(b.name),
      );
      const isLink = (r: { name: string; scheme: string }) =>
        (r.scheme === "c" || r.scheme === "o") && cleanRef(r.name) === r.name;
      const strip = ({ name, views, downloads }: RefRow) => ({
        name,
        views,
        downloads,
      });

      const series = new Map<string, { day: string; views: number; downloads: number }>();
      for (let i = days - 1; i >= 0; i--) {
        const day = dayString(now - i * 86_400_000);
        series.set(day, { day, views: 0, downloads: 0 });
      }
      for (const s of cv?.stats ?? []) {
        const d = series.get(s.day);
        if (d) d.views = s.daily;
      }
      for (const s of dl?.stats ?? []) {
        const d = series.get(s.day);
        if (d) d.downloads = s.daily;
      }

      return {
        days,
        cvViews: cv?.count ?? 0,
        cvDownloads: dl?.count ?? 0,
        siteVisitors: total.total ?? 0,
        daily: [...series.values()],
        links: sorted.filter(isLink).map(strip),
        referrers: sorted
          .filter((r) => !isLink(r))
          .map(strip)
          .slice(0, 20),
        siteReferrers: (toprefs.stats ?? [])
          .filter((r) => r.name)
          .slice(0, 10)
          .map((r) => ({ name: r.name, visitors: r.count })),
        pages: hits.hits
          .filter((h) => !h.event)
          .slice(0, 10)
          .map((h) => ({ path: h.path, visitors: h.count })),
        dashboardUrl: `https://${opts.code}.goatcounter.com`,
      };
    },
  };
}
