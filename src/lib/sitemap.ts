import { SITE_URL, canonicalUrl } from "./site";

/*
 * sitemap.xml is built from the route tree, so a new page under src/routes shows up
 * on its own. Left out: API routes (no component), dynamic routes ($param) and any
 * page whose head() sets robots "noindex" (currently /cv).
 *
 * When you change a page, update its date here so search engines re-crawl it.
 * A page missing from this list uses FALLBACK_LASTMOD, and a test flags it.
 */
export const LASTMOD: Record<string, string> = {
  "/": "2026-12-01",
  "/work/easytripai": "2026-11-28",
  "/work/sponsorjobfinder": "2026-11-28",
  "/work/sponsorlist": "2026-11-28",
  "/work/amstores": "2026-11-28",
};
const FALLBACK_LASTMOD = "2026-12-01";

type AnyRoute = {
  fullPath?: string;
  options?: { component?: unknown; head?: (ctx: unknown) => unknown };
};

function isNoindex(route: AnyRoute): boolean {
  try {
    const head = route.options?.head?.({
      matches: [],
      match: {},
      params: {},
    }) as { meta?: { name?: string; content?: string }[] } | undefined;
    return !!head?.meta?.some((m) => m?.name === "robots" && /noindex/i.test(m.content ?? ""));
  } catch {
    return false;
  }
}

export function sitemapPaths(routes: AnyRoute[]): string[] {
  const out = new Set<string>();
  for (const route of routes) {
    const path = route.fullPath;
    if (path && route.options?.component && !path.includes("$") && !isNoindex(route)) {
      out.add(path === "/" ? "/" : path.replace(/\/+$/, ""));
    }
  }
  return [...out].sort((a, b) => (a === "/" ? -1 : b === "/" ? 1 : a.localeCompare(b)));
}

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function sitemapXml(paths: string[]): string {
  const urls = paths
    .map((p) => {
      const loc = escapeXml(canonicalUrl(p));
      const lastmod = LASTMOD[p] ?? FALLBACK_LASTMOD;
      const priority = p === "/" ? "1.0" : "0.8";
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export { SITE_URL };
