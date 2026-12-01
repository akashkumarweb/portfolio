import { createFileRoute } from "@tanstack/react-router";
import { sitemapPaths, sitemapXml } from "@/lib/sitemap";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        // Lazy import: the route tree imports this file, so a static import would be circular.
        const { getRouter } = await import("@/router");
        return new Response(sitemapXml(sitemapPaths(Object.values(getRouter().routesById))), {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
