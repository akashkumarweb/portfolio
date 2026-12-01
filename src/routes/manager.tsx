import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import { ThemeToggle } from "@/components/site/ThemeToggle";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { ManagerStats, RefRow } from "@/lib/manager/goatcounter-api";

/*
 * Akash's private page: CV views, downloads and recruiter links.
 * Locked by MANAGER_PASSWORD (checked on the server, see src/lib/manager), hidden from
 * search engines (noindex meta, X-Robots-Tag, robots.txt Disallow) and not linked anywhere.
 */

export const Route = createFileRoute("/manager")({
  head: () => ({
    meta: [
      { title: "Manager · akashbuilds" },
      { name: "robots", content: "noindex, nofollow, noarchive" },
    ],
  }),
  headers: () => ({
    "X-Robots-Tag": "noindex, nofollow, noarchive",
    "Cache-Control": "no-store",
  }),
  component: Manager,
});

const RANGES = [7, 30, 90, 365] as const;
const SITE = "https://akashbuilds.com";

const chartConfig = {
  views: { label: "CV views", color: "var(--primary)" },
  downloads: { label: "CV downloads", color: "var(--signal)" },
} satisfies ChartConfig;

type State =
  | { kind: "checking" }
  | { kind: "locked"; error?: string }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ok"; stats: ManagerStats };

const fmtDay = (d: string) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });

async function readError(res: Response): Promise<string> {
  try {
    return ((await res.json()) as { error?: string }).error ?? "Something went wrong.";
  } catch {
    return "Something went wrong.";
  }
}

function Manager() {
  const [days, setDays] = useState<(typeof RANGES)[number]>(30);
  const [state, setState] = useState<State>({ kind: "checking" });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (d: number) => {
    setState((s) => (s.kind === "ok" ? s : { kind: "loading" }));
    try {
      const res = await fetch(`/api/manager/stats?days=${d}`, {
        cache: "no-store",
        credentials: "same-origin",
      });
      if (res.status === 401) return setState({ kind: "locked" });
      if (res.status === 503) {
        const body = (await res
          .clone()
          .json()
          .catch(() => ({}))) as { code?: string };
        if (body.code === "not_configured")
          return setState({ kind: "locked", error: await readError(res) });
      }
      if (!res.ok) return setState({ kind: "error", message: await readError(res) });
      setState({ kind: "ok", stats: (await res.json()) as ManagerStats });
    } catch {
      setState({ kind: "error", message: "Couldn't reach the server." });
    }
  }, []);

  useEffect(() => {
    void load(days);
  }, [days, load]);

  async function unlock(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = String(new FormData(e.currentTarget).get("password") ?? "");
    if (!password) return;
    setBusy(true);
    try {
      const res = await fetch("/api/manager/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
        credentials: "same-origin",
      });
      if (!res.ok) setState({ kind: "locked", error: await readError(res) });
      else await load(days);
    } catch {
      setState({ kind: "locked", error: "Couldn't reach the server." });
    } finally {
      setBusy(false);
    }
  }

  async function lock() {
    await fetch("/api/manager/logout", {
      method: "POST",
      credentials: "same-origin",
    }).catch(() => {});
    setState({ kind: "locked" });
  }

  const unlocked = state.kind === "ok" || state.kind === "error" || state.kind === "loading";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="/" className="font-mono text-xs uppercase tracking-wider hover:text-primary">
            <span aria-hidden>←</span> Akash Kumar · Manager
          </a>
          <div className="flex items-center gap-2">
            <ClientOnly fallback={<span className="w-8" />}>
              <ThemeToggle />
            </ClientOnly>
            {unlocked && (
              <button
                type="button"
                onClick={lock}
                className="rounded-full border border-ink px-4 py-2 font-mono text-xs uppercase tracking-wider hover:bg-ink hover:text-background"
              >
                Lock
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        {state.kind === "checking" && (
          <p className="font-mono text-xs text-muted-foreground">Loading…</p>
        )}

        {state.kind === "locked" && (
          <form
            onSubmit={unlock}
            className="mx-auto mt-16 max-w-sm rounded border border-border bg-card p-6"
          >
            <p
              aria-hidden
              className="font-mono text-xs uppercase tracking-wider text-muted-foreground"
            >
              Private
            </p>
            <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight">
              Manager is locked
            </h1>
            <label
              htmlFor="password"
              className="mt-5 block font-mono text-xs uppercase tracking-wider"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              autoFocus
              className="mt-1.5 w-full rounded border border-input bg-background px-3 py-2.5 text-sm"
            />
            {state.error && (
              <p className="mt-3 text-sm text-destructive" role="alert">
                {state.error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy}
              className="mt-5 w-full rounded-full bg-primary px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {busy ? "Checking…" : "Unlock"}
            </button>
          </form>
        )}

        {unlocked && (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  Private · only you
                </p>
                <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight">
                  CV views and downloads
                </h1>
              </div>
              <div
                role="group"
                aria-label="Date range"
                className="flex gap-1 rounded-full border border-border p-1"
              >
                {RANGES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={days === r}
                    onClick={() => setDays(r)}
                    className={`rounded-full px-3 py-1.5 font-mono text-xs ${days === r ? "bg-ink text-background" : "hover:text-primary"}`}
                  >
                    {r === 365 ? "1y" : `${r}d`}
                  </button>
                ))}
              </div>
            </div>
            {state.kind === "loading" && (
              <p className="mt-10 font-mono text-xs text-muted-foreground">Loading…</p>
            )}
            {state.kind === "error" && (
              <p className="mt-10 rounded border border-destructive/40 p-4 text-sm" role="alert">
                {state.message}
              </p>
            )}
            {state.kind === "ok" && <StatsView stats={state.stats} />}
            <LinkBuilder />
          </>
        )}
      </main>
    </div>
  );
}

function StatsView({ stats }: { stats: ManagerStats }) {
  const rate = stats.cvViews ? Math.round((stats.cvDownloads / stats.cvViews) * 100) : 0;
  return (
    <>
      <section aria-label="Totals" className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Tile label="CV views" value={stats.cvViews} hint="unique visitors to /cv" />
        <Tile label="CV downloads" value={stats.cvDownloads} hint="PDF link clicks" />
        <Tile label="Download rate" value={`${rate}%`} hint="downloads ÷ views" />
        <Tile label="Site visitors" value={stats.siteVisitors} hint="unique, all pages" />
      </section>

      <Panel title="Day by day" note="Days in UTC" className="mt-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-72 w-full">
          <LineChart data={stats.daily} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="day"
              tickFormatter={fmtDay}
              tickLine={false}
              axisLine={false}
              minTickGap={24}
            />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} />
            <ChartTooltip
              content={<ChartTooltipContent labelFormatter={(v) => fmtDay(String(v))} />}
            />
            <ChartLegend content={<ChartLegendContent />} />
            <Line
              dataKey="views"
              type="linear"
              isAnimationActive={false}
              stroke="var(--color-views)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
            <Line
              dataKey="downloads"
              type="linear"
              isAnimationActive={false}
              stroke="var(--color-downloads)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ChartContainer>
      </Panel>

      <Panel title="Recruiter links" note="Links like /cv?ref=acme-recruiter" className="mt-6">
        <RefTable
          rows={stats.links}
          empty="No tracked-link visits yet. Make a link below and send it to a recruiter."
        />
      </Panel>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Panel title="Websites that sent people to the CV">
          <RefTable rows={stats.referrers} empty="No referring websites yet." />
        </Panel>
        <Panel title="Top referrers, whole site">
          <Counts
            rows={stats.siteReferrers.map((r) => ({
              key: r.name,
              count: r.visitors,
            }))}
            empty="No referrers yet."
          />
        </Panel>
        <Panel title="Top pages">
          <Counts
            rows={stats.pages.map((p) => ({ key: p.path, count: p.visitors }))}
            empty="No page views yet."
          />
        </Panel>
        <Panel title="More detail">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Countries, devices, browsers and campaigns are on your{" "}
            <a href={stats.dashboardUrl} className="text-primary underline underline-offset-4">
              GoatCounter dashboard
            </a>
            . Numbers here refresh every minute.
          </p>
        </Panel>
      </div>
    </>
  );
}

function LinkBuilder() {
  const [ref, setRef] = useState("");
  const [copied, setCopied] = useState(false);
  const clean = ref
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^[-._]+|-+$/g, "")
    .slice(0, 64);
  const url = clean ? `${SITE}/cv?ref=${clean}` : "";

  async function copy() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <Panel
      title="Make a recruiter link"
      note="One link per company or recruiter shows who opened your CV."
      className="mt-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label htmlFor="ref" className="sr-only">
          Company or recruiter
        </label>
        <input
          id="ref"
          value={ref}
          onChange={(e) => setRef(e.target.value)}
          placeholder="e.g. acme-recruiter"
          className="w-full rounded border border-input bg-background px-3 py-2.5 text-sm sm:max-w-xs"
        />
        <code className="min-h-10 flex-1 break-all rounded bg-muted px-3 py-2.5 font-mono text-xs">
          {url || `${SITE}/cv?ref=…`}
        </code>
        <button
          type="button"
          onClick={copy}
          disabled={!url}
          className="rounded-full bg-primary px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-primary-foreground hover:opacity-90 disabled:opacity-40"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </Panel>
  );
}

function RefTable({ rows, empty }: { rows: RefRow[]; empty: string }) {
  if (rows.length === 0) return <Empty>{empty}</Empty>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[20rem] text-sm">
        <thead>
          <tr className="border-b border-border text-left font-mono text-xs uppercase tracking-wider text-muted-foreground">
            <th className="py-2 pr-4 font-normal">Name</th>
            <th className="py-2 pr-4 text-right font-normal">Views</th>
            <th className="py-2 text-right font-normal">Downloads</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-b border-border/60 last:border-0">
              <td className="max-w-[16rem] truncate py-2 pr-4 font-mono">{r.name}</td>
              <td className="py-2 pr-4 text-right tabular-nums">{r.views}</td>
              <td
                className={`py-2 text-right tabular-nums ${r.downloads ? "font-semibold text-signal" : ""}`}
              >
                {r.downloads}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Tile({ label, value, hint }: { label: string; value: number | string; hint?: string }) {
  return (
    <div className="rounded border border-border bg-card p-4">
      <p className="font-mono text-[0.7rem] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-display text-3xl font-extrabold tabular-nums tracking-tight">
        {value}
      </p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Panel({
  title,
  note,
  className = "",
  children,
}: {
  title: string;
  note?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`rounded border border-border bg-card p-4 sm:p-5 ${className}`}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-lg font-bold tracking-tight">{title}</h2>
        {note && <p className="text-xs text-muted-foreground">{note}</p>}
      </div>
      {children}
    </section>
  );
}

function Counts({ rows, empty }: { rows: { key: string; count: number }[]; empty: string }) {
  if (rows.length === 0) return <Empty>{empty}</Empty>;
  const max = Math.max(...rows.map((r) => r.count), 1);
  return (
    <ul className="space-y-1.5 text-sm">
      {rows.map((r) => (
        <li key={r.key} className="relative flex justify-between gap-4 rounded px-2 py-1">
          <span
            aria-hidden
            className="absolute inset-y-0 left-0 rounded bg-primary/12"
            style={{ width: `${(r.count / max) * 100}%` }}
          />
          <span className="relative truncate">{r.key}</span>
          <span className="relative tabular-nums text-muted-foreground">{r.count}</span>
        </li>
      ))}
    </ul>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}
