import { createFileRoute, Link } from "@tanstack/react-router";
import { ToolLayout, IconToolGrid } from "@/components/ToolLayout";
import { ToolHero, FaqSection, buildHead } from "@/components/tool-ui";
import { GROUPS, TOOLS, SITE_URL, toolByPath, toolsInGroup } from "@/lib/tools";

const FAQS = [
  { q: "What is a link generator?", a: "A link generator builds a correctly formatted URL from simple inputs, for example a wa.me chat link from a phone number, a UTM-tagged campaign URL, or a direct download link from a share link. It handles the encoding so the link works on the first try." },
  { q: "Are these link generators free?", a: "Yes. Every tool is free to use with no signup, no account and no usage limit." },
  { q: "Is my data sent to a server?", a: "No. Links are assembled in your browser. The only exception is the short link tool, which sends the URL you enter to the free is.gd service to create the short link." },
  { q: "Which generator should I start with?", a: "For customer contact, start with the WhatsApp link generator or the mailto link generator. For marketing, use the UTM link generator and then the QR code link generator. For files, use the Google Drive or direct download tools." },
];

const TITLE = "Free Link Generator — 22 Tools to Build URLs Correctly";
const DESC = "Free link generator hub: WhatsApp, mailto, UTM, QR code, short link, Google review, maps, calendar, payment, direct download and more. No signup.";

export const Route = createFileRoute("/")({
  head: () => {
    const h = buildHead({
      title: TITLE, description: DESC, path: "/", name: "Link Generator Hub", faqs: FAQS,
      breadcrumbs: [{ name: "Link Generator", item: "/" }],
      extraSchemas: [
        { "@context": "https://schema.org", "@type": "WebSite", name: "Businestools Links", url: "/" },
        {
          "@context": "https://schema.org", "@type": "ItemList", name: "Free link generators",
          itemListElement: TOOLS.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.label, url: t.to })),
        },
      ],
    });
    return { ...h, scripts: h.scripts.filter((s) => !s.children.includes('"@type":"WebApplication"')) };
  },
  component: Page,
});

const FEATURED = ["/whatsapp-link-generator", "/utm-link-generator", "/qr-code-link-generator", "/short-link-generator", "/google-review-link-generator", "/mailto-link-generator"]
  .map(toolByPath).filter((t) => !!t) as typeof TOOLS;

function Page() {
  return (
    <ToolLayout>
      <ToolHero
        eyebrow="Free • No signup • Built in your browser"
        h1="Free Link Generator: 22 Tools to Build Any Link"
        intro="Pick the kind of link you need and get a correctly encoded URL in seconds: chat links, email links, tracking links, QR codes, maps, calendar invites, payment requests and direct file links."
      />

      <IconToolGrid heading="Most-used link generators" tools={FEATURED} />

      {GROUPS.map((g) => (
        <section key={g.id} className="mt-14" aria-labelledby={`g-${g.id}`}>
          <h2 id={`g-${g.id}`} className="text-2xl md:text-3xl font-bold mb-1">{g.title}</h2>
          <p className="text-sm text-muted-foreground mb-4">{g.blurb}</p>
          <IconToolGrid tools={toolsInGroup(g.id)} />
        </section>
      ))}

      <section className="mt-14 text-base text-foreground/85 leading-relaxed space-y-4">
        <h2 className="text-2xl md:text-3xl font-bold">How these link generators work</h2>
        <p>
          Every link here follows the format the platform documents itself. The tool takes plain input such as a phone number, a Place ID or a file ID,
          applies the right percent-encoding, and shows the result next to a copy button. Nothing is stored, and the page runs without an account.
        </p>
        <p>
          Common workflows combine tools: tag a landing page with the <Link to="/utm-link-generator" className="text-primary font-semibold hover:underline">UTM link generator</Link>,
          shorten it with the <Link to="/short-link-generator" className="text-primary font-semibold hover:underline">short link generator</Link>, then print it with the{" "}
          <Link to="/qr-code-link-generator" className="text-primary font-semibold hover:underline">QR code link generator</Link>. To collect reviews, build the link with the{" "}
          <Link to="/google-review-link-generator" className="text-primary font-semibold hover:underline">Google review link generator</Link> and turn it into a QR code the same way.
        </p>
        <p>
          Not sure who runs this? Read <Link to="/about" className="text-primary font-semibold hover:underline">about Businestools Links</Link>.
        </p>
      </section>

      <FaqSection items={FAQS} heading="Link generator FAQ" />
    </ToolLayout>
  );
}
