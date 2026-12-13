import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { ALL_PATHS } from "@/lib/seo-keywords";

import { SITE_URL as BASE_URL } from "@/lib/tools";

const PRIORITY: Record<string, string> = {
  "/": "1.0",
  "/about": "0.4",
};

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls = ALL_PATHS.map((p) => {
          const priority = PRIORITY[p] ?? "0.8";
          return `  <url>\n    <loc>${BASE_URL}${p}</loc>\n    <priority>${priority}</priority>\n  </url>`;
        }).join("\n");
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
