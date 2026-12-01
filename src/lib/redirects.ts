import { SITE_HOST } from "./site";

/*
 * Permanent (301) redirects, checked before any page renders (see src/server.ts).
 * They work on any host, so the site keeps one canonical URL per page even when the
 * host has no redirect rules of its own. Host-level rules, where you add them, run first.
 *
 * 1. Canonical origin: http -> https and www.akashbuilds.com -> akashbuilds.com.
 * 2. Trailing slashes: /cv/ -> /cv.
 * 3. Old URLs from the previous Next.js site and old CV file names (OLD_PATHS below).
 * All three are folded into a single hop, so a crawler never follows a chain.
 */

// Keys are lowercase with no trailing slash. Keep in sync with the README table.
const OLD_PATHS: Record<string, string> = {
  // Old CV links
  "/resume": "/cv",
  "/cv.pdf": "/akash-cv.pdf",
  "/resume.pdf": "/akash-cv.pdf",
  "/akash-cv-kumar.pdf": "/akash-cv.pdf",
  "/akash-kumar-cv.pdf": "/akash-cv.pdf",
  "/akash-kumar-resume.pdf": "/akash-cv.pdf",
  "/akash-resume.pdf": "/akash-cv.pdf",
  // Earlier name of the private stats page
  "/admin/analytics": "/manager",
  // Pages from the previous akashbuilds.com (Next.js) sitemap
  "/home": "/",
  "/index.html": "/",
  "/about": "/#about",
  "/contact": "/#contact",
  "/portfolio": "/#work",
  "/case-studies": "/#work",
  "/case-studies/easytripai": "/work/easytripai",
  "/case-studies/ai-integration": "/#work",
  "/case-studies/crypto-analysis": "/#work",
  "/case-studies/astp-website-redesign": "/#work",
  "/services": "/",
  "/blog": "/",
  "/privacy-policy": "/privacy",
  "/terms": "/",
};

// Every sub-page of these goes to the same place, e.g. /services/react-development.
const OLD_PREFIXES: [prefix: string, to: string][] = [
  ["/services/", "/"],
  ["/blog/", "/"],
  ["/case-studies/", "/#work"],
];

function isLocal(host: string): boolean {
  return /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)(:\d+)?$/.test(host);
}

export function mapPath(pathname: string): string | null {
  const trimmed = pathname.length > 1 ? pathname.replace(/\/+$/, "") || "/" : pathname;
  const key = trimmed.toLowerCase();
  if (OLD_PATHS[key]) return OLD_PATHS[key];
  for (const [prefix, to] of OLD_PREFIXES) if (key.startsWith(prefix)) return to;
  return trimmed !== pathname ? trimmed : null;
}

export function redirectFor(request: Request): Response | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;

  const url = new URL(request.url);
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? url.host)
    .split(",")[0]!
    .trim()
    .toLowerCase();
  const proto = (request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", ""))
    .split(",")[0]!
    .trim()
    .toLowerCase();

  let origin: string | null = null;
  if (!isLocal(host)) {
    const bareHost = host.replace(/^www\./, "");
    const wrongHost = bareHost === SITE_HOST && host !== SITE_HOST;
    if (wrongHost || (bareHost === SITE_HOST && proto === "http")) origin = `https://${SITE_HOST}`;
  }

  const newPath = mapPath(url.pathname);
  if (!origin && newPath === null) return null;

  const target = new URL(newPath ?? url.pathname, origin ?? `${url.protocol}//${host || url.host}`);
  // Keep the query string (e.g. utm tags) unless the target already sets a hash.
  if (url.search && !target.hash) target.search = url.search;

  return new Response(null, {
    status: 301,
    headers: {
      location: target.toString(),
      "cache-control": "public, max-age=3600",
    },
  });
}
