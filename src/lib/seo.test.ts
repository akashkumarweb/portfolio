import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";
import { mapPath, redirectFor } from "./redirects";
import { LASTMOD, sitemapPaths, sitemapXml } from "./sitemap";

const req = (url: string, headers: Record<string, string> = {}) => new Request(url, { headers });
const pages = () =>
  sitemapPaths(
    Object.values(
      createRouter({ routeTree, context: { queryClient: new QueryClient() } }).routesById,
    ),
  );
const loc = (r: Response | null) => r?.headers.get("location");

describe("redirects", () => {
  it("sends http and www to https://akashbuilds.com in one hop", () => {
    const r = redirectFor(req("http://www.akashbuilds.com/cv/", { host: "www.akashbuilds.com" }));
    expect(r?.status).toBe(301);
    expect(loc(r)).toBe("https://akashbuilds.com/cv");
    expect(loc(redirectFor(req("http://akashbuilds.com/", { "x-forwarded-proto": "http" })))).toBe(
      "https://akashbuilds.com/",
    );
  });

  it("leaves canonical URLs alone", () => {
    expect(redirectFor(req("https://akashbuilds.com/"))).toBeNull();
    expect(redirectFor(req("https://akashbuilds.com/work/easytripai"))).toBeNull();
    expect(redirectFor(req("http://localhost:3000/cv"))).toBeNull();
  });

  it("maps old CV and old site URLs", () => {
    expect(mapPath("/resume")).toBe("/cv");
    expect(mapPath("/Resume.pdf")).toBe("/akash-cv.pdf");
    expect(mapPath("/akash-cv-kumar.pdf")).toBe("/akash-cv.pdf");
    expect(mapPath("/case-studies/easytripai/")).toBe("/work/easytripai");
    expect(mapPath("/services/react-development")).toBe("/");
    expect(mapPath("/cv/")).toBe("/cv");
    expect(mapPath("/privacy-policy")).toBe("/privacy");
    expect(mapPath("/cv")).toBeNull();
  });

  it("keeps the query string", () => {
    expect(loc(redirectFor(req("https://akashbuilds.com/resume?utm_source=linkedin")))).toBe(
      "https://akashbuilds.com/cv?utm_source=linkedin",
    );
  });

  it("never redirects a page that exists", () => {
    for (const p of pages()) expect(mapPath(p)).toBeNull();
  });
});

describe("sitemap", () => {
  const paths = pages();

  it("lists public pages and skips API and noindex pages", () => {
    expect(paths[0]).toBe("/");
    expect(paths).toContain("/work/easytripai");
    expect(paths).not.toContain("/api/ask");
    expect(paths).not.toContain("/sitemap.xml");
    expect(paths).not.toContain("/cv");
  });

  it("has a lastmod date for every page", () => {
    expect(paths.filter((p) => !LASTMOD[p])).toEqual([]);
  });

  it("is well-formed XML with absolute https URLs", () => {
    const xml = sitemapXml(paths);
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    expect(doc.getElementsByTagName("parsererror")).toHaveLength(0);
    const locs = [...doc.getElementsByTagName("loc")].map((n) => n.textContent);
    expect(locs).toHaveLength(paths.length);
    for (const l of locs) expect(l).toMatch(/^https:\/\/akashbuilds\.com(\/|$)/);
  });
});
