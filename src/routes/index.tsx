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
            extraSchemas: [
        { "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "Businestools Links", url: "/", inLanguage: "en", publisher: { "@id": `${SITE_URL}/#organization` } },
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

const WORKFLOWS: { title: string; steps: { to: string; label: string }[]; why: string }[] = [
  { title: "Track a campaign and print it", steps: [{ to: "/utm-link-generator", label: "Tag with UTM" }, { to: "/short-link-generator", label: "Shorten" }, { to: "/qr-code-link-generator", label: "Make a QR code" }], why: "Tag the landing page so analytics can attribute visits, shorten it for SMS or print, then turn it into a scannable code." },
  { title: "Collect Google reviews", steps: [{ to: "/google-review-link-generator", label: "Build the review link" }, { to: "/qr-code-link-generator", label: "Make a QR code" }, { to: "/sms-link-generator", label: "Send by text" }], why: "A direct review link on a counter card or follow-up text turns happy customers into reviews." },
  { title: "Let customers contact you", steps: [{ to: "/whatsapp-link-generator", label: "WhatsApp chat" }, { to: "/sms-link-generator", label: "Text or call" }, { to: "/mailto-link-generator", label: "Email" }, { to: "/email-signature-link-generator", label: "Signature" }], why: "Offer every channel from one page, then reuse the same links in your email signature." },
  { title: "Promote an event", steps: [{ to: "/add-to-calendar-link-generator", label: "Add to calendar" }, { to: "/meeting-link-generator", label: "Meeting link" }, { to: "/google-maps-link-generator", label: "Directions" }, { to: "/social-share-link-generator", label: "Share links" }], why: "Give guests a one-click calendar entry, the join or venue details, and an easy way to share." },
  { title: "Share a file or a video", steps: [{ to: "/google-drive-direct-link-generator", label: "Drive direct link" }, { to: "/direct-download-link-generator", label: "Dropbox & OneDrive" }, { to: "/youtube-link-generator", label: "YouTube timestamp" }, { to: "/iframe-embed-link-generator", label: "Embed code" }], why: "Convert share pages into direct downloads, or link to the exact moment of a video and embed it." },
  { title: "Publish clean links on a website", steps: [{ to: "/slug-generator", label: "URL slug" }, { to: "/html-link-generator", label: "HTML link" }, { to: "/affiliate-link-generator", label: "Affiliate tag" }], why: "Readable URLs, correctly marked-up links, and tagged affiliate or referral URLs with the right rel attributes." },
];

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
          <IconToolGrid flush tools={toolsInGroup(g.id)} />
        </section>
      ))}

      <section className="mt-14" aria-labelledby="workflows">
        <h2 id="workflows" className="text-2xl md:text-3xl font-bold mb-2">Popular workflows</h2>
        <p className="text-sm text-muted-foreground mb-5">Most links need more than one step. These combinations cover the common jobs.</p>
        <ol className="grid md:grid-cols-2 gap-3">
          {WORKFLOWS.map((w) => (
            <li key={w.title} className="rounded-xl border border-border bg-card p-5 shadow-card">
              <h3 className="font-bold mb-2">{w.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {w.steps.map((s, i) => (
                  <span key={s.to}>
                    {i > 0 && <span aria-hidden> → </span>}
                    <Link to={s.to} className="text-primary font-semibold hover:underline">{s.label}</Link>
                  </span>
                ))}
              </p>
              <p className="text-sm text-foreground/80 leading-relaxed mt-2">{w.why}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14 text-base text-foreground/85 leading-relaxed space-y-4">
        <h2 className="text-2xl md:text-3xl font-bold">How these link generators work</h2>
        <p>
          Every link here follows the format the platform documents itself. The tool takes plain input such as a phone number, a Place ID or a file URL,
          applies the right percent-encoding, checks it, and shows the result next to a copy button and a test link. Links are built in your browser and no account is needed.
        </p>
        <p>
          Not sure who runs this site? Read <Link to="/about" className="text-primary font-semibold hover:underline">about Businestools Links</Link>.
        </p>
      </section>

      <FaqSection items={FAQS} heading="Link generator FAQ" />
    </ToolLayout>
  );
}
