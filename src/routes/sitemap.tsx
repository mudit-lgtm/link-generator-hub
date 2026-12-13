import { createFileRoute, Link } from "@tanstack/react-router";
import { ToolLayout } from "@/components/ToolLayout";
import { Breadcrumbs, ToolHero, buildHead } from "@/components/tool-ui";
import { GROUPS, TOOLS, toolsInGroup } from "@/lib/tools";

const TITLE = "Sitemap — All Free Link Generators";
const DESC = "Every Businestools Links page in one place: link generators grouped by category, plus the About page and the XML sitemap for search engines.";

export const Route = createFileRoute("/sitemap")({
  head: () => {
    const h = buildHead({
      title: TITLE, description: DESC, path: "/sitemap", name: "Sitemap", faqs: [],
      breadcrumbs: [{ name: "Link Generator", item: "/" }, { name: "Sitemap", item: "/sitemap" }],
      extraSchemas: [{ "@context": "https://schema.org", "@type": "CollectionPage", name: TITLE, url: "/sitemap", description: DESC }],
    });
    return { ...h, scripts: h.scripts.filter((x) => !x.children.includes('"@type":"WebApplication"')) };
  },
  component: Page,
});

function Page() {
  return (
    <ToolLayout>
      <Breadcrumbs trail={[{ label: "Link Generator", to: "/" }, { label: "Sitemap" }]} />
      <ToolHero h1="Sitemap" intro={`All ${TOOLS.length} link generators and site pages, grouped by what they do.`} />
      <div className="grid md:grid-cols-2 gap-x-10 gap-y-8">
        <section>
          <h2 className="text-lg font-bold mb-3">Site</h2>
          <ul className="space-y-2 text-sm md:text-base">
            <li><Link to="/" className="text-primary font-semibold hover:underline">Free Link Generator hub</Link><span className="text-muted-foreground"> — every tool, grouped by category.</span></li>
            <li><Link to="/about" className="text-primary font-semibold hover:underline">About Businestools Links</Link><span className="text-muted-foreground"> — who runs this and how the tools work.</span></li>
            <li><a href="/sitemap.xml" className="text-primary font-semibold hover:underline">XML sitemap</a><span className="text-muted-foreground"> — for search engines.</span></li>
          </ul>
        </section>
        {GROUPS.map((g) => (
          <section key={g.id}>
            <h2 className="text-lg font-bold mb-3">{g.title}</h2>
            <ul className="space-y-2 text-sm md:text-base">
              {toolsInGroup(g.id).map((t) => (
                <li key={t.to}>
                  <Link to={t.to} className="text-primary font-semibold hover:underline">{t.label}</Link>
                  <span className="text-muted-foreground"> — {t.blurb}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </ToolLayout>
  );
}
