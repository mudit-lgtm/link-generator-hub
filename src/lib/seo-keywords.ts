// Derived from src/lib/tools.ts so the sitemap, nav and tests share one list of pages.
import { TOOLS } from "./tools";

export type PageKeywords = { path: string; primary: string; keywords: string[] };

export const SEO: Record<string, PageKeywords> = {
  "/": { path: "/", primary: "link generator", keywords: ["link generator", "free link generator", "url generator"] },
  ...Object.fromEntries(TOOLS.map((t) => [t.to, { path: t.to, primary: t.primary, keywords: [t.primary] }])),
  "/sitemap": { path: "/sitemap", primary: "sitemap", keywords: ["sitemap"] },
  "/about": { path: "/about", primary: "about businestools links", keywords: ["about businestools links"] },
};

export const ALL_PATHS = Object.keys(SEO);
