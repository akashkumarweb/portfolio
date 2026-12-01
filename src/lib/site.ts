// Used by canonical tags, og:url, the sitemap and the redirects.
export const SITE_URL = "https://akashbuilds.com";
export const SITE_HOST = "akashbuilds.com";

// No trailing slash (except for the home page), no query or hash.
export function canonicalUrl(pathname: string): string {
  const path = pathname === "/" ? "" : pathname.replace(/\/+$/, "");
  return `${SITE_URL}${path}`;
}
