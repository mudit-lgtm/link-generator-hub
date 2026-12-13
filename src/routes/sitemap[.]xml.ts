import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { ALL_PATHS } from "@/lib/seo-keywords";
import { SITE_LASTMOD, SITE_URL } from "@/lib/tools";

const PRIORITY: Record<string, string> = { "/": "1.0", "/about": "0.4", "/sitemap": "0.3" };

export function buildSitemapXml(): string {
  const urls = ALL_PATHS.map((p) => {
    const loc = p === "/" ? `${SITE_URL}/` : `${SITE_URL}${p}`;
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${SITE_LASTMOD}</lastmod>\n    <priority>${PRIORITY[p] ?? "0.8"}</priority>\n  </url>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () =>
        new Response(buildSitemapXml(), {
          headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
        }),
    },
  },
});
