import { createFileRoute } from "@tanstack/react-router";

import { ToolLayout } from "@/components/ToolLayout";
import {
  ToolHero, HowToUse, FaqSection,
  WorkedExample, Pitfalls, Breadcrumbs, buildHead, AeoBlock, ToolForm,
} from "@/components/tool-ui";
import { SEO } from "@/lib/seo-keywords";

const KW = SEO["/html-link-generator"]?.keywords ?? [];

const FAQS = [{"q": "Does it support Markdown?", "a": "Yes — choose Markdown and you get `[text](url)` output."}, {"q": "When should I use nofollow?", "a": "On paid, sponsored or user-generated links so search engines don't pass ranking credit."}, {"q": "Why add rel=noopener?", "a": "It stops the new tab from accessing your page via window.opener."}, {"q": "Can I use it for emails?", "a": "Yes — HTML output pastes into most email builders."}, {"q": "Is the code SEO friendly?", "a": "Yes, real anchor tags with descriptive text are exactly what crawlers read."}];
const STEPS = ["Paste the destination URL.", "Write the anchor text people will click.", "Pick HTML, Markdown or BBCode.", "Copy the code into your page, README or forum post."];
const TITLE = "HTML Link Generator — HTML, Markdown & BBCode Links";
const DESC = "Create HTML anchor tags, Markdown and BBCode links, or #anchor jump links, with new-tab and nofollow options. Copy-ready code. Free tool.";

export const Route = createFileRoute("/html-link-generator")({
  head: () => buildHead({
    title: TITLE, description: DESC, path: "/html-link-generator",
    name: "HTML Link Generator", faqs: FAQS,
    breadcrumbs: [{ name: "Link Generator", item: "/" }, { name: "HTML Link Generator", item: "/html-link-generator" }],
  }),
  component: Page,
});

function Page() {
  return (
    <ToolLayout>
      <Breadcrumbs trail={[{ label: "Link Generator", to: "/" }, { label: "HTML Link Generator" }]} />
      <ToolHero h1={"HTML, Markdown & BBCode Link Generator"} intro={DESC} keywords={KW} />

      <ToolForm
        fields={[{"name": "url", "label": "Destination URL", "type": "url", "placeholder": "https://example.com/page"}, {"name": "text", "label": "Anchor text (or the heading text for a jump link)", "type": "text", "placeholder": "Visit our pricing page"}, {"name": "format", "label": "Output format", "type": "select", "default": "html", "options": [{"value": "html", "label": "HTML <a>"}, {"value": "markdown", "label": "Markdown"}, {"value": "bbcode", "label": "BBCode"}, {"value": "plain", "label": "Plain text"}, {"value": "anchor", "label": "Jump link to a section (#anchor)"}]}, {"name": "blank", "label": "Open in a new tab", "type": "checkbox", "default": true}, {"name": "nofollow", "label": "Add rel=\"nofollow\"", "type": "checkbox"}]}
        build={(v) => { if(v.format==='anchor'){ const h=String(v.text||'').trim(); if(!h) return ''; const slug=h.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s-]/g,'').trim().replace(/\s+/g,'-'); const base=String(v.url||'').replace(/#.*$/,''); return `${base}#${slug}\n<h2 id="${slug}">${h}</h2>`; } if(!v.url) return ''; const t=String(v.text||v.url); const u=String(v.url); if(v.format==='markdown') return `[${t}](${u})`; if(v.format==='bbcode') return `[url=${u}]${t}[/url]`; if(v.format==='plain') return `${t} — ${u}`; const rel=[v.blank?'noopener':'', v.nofollow?'nofollow':''].filter(Boolean).join(' '); return `<a href="${u}"${v.blank?' target="_blank"':''}${rel?` rel="${rel}"`:''}>${t}</a>`; }}
      />

      <HowToUse heading={"How to use the html link generator"} steps={STEPS} />

      <AeoBlock question={"How do I make a clickable link in HTML?"} answer={"Wrap the anchor text in an `<a href=\"URL\">` tag. Add `target=\"_blank\" rel=\"noopener\"` to open a new tab safely, and `rel=\"nofollow\"` for paid or untrusted links."} keywords={KW} />


      <WorkedExample intro={"The same link written for a web page, a README and a forum post."} rows={[{"input": "HTML, opens in a new tab", "output": "<a href=\"https://example.com\" target=\"_blank\" rel=\"noopener\">Example</a>"}, {"input": "Markdown", "output": "[Example](https://example.com)"}, {"input": "BBCode", "output": "[url=https://example.com]Example[/url]"}]} note={"rel=\"noopener\" is not optional on target=\"_blank\": without it the opened page can manipulate the tab it came from."} />

      <Pitfalls items={[{"problem": "\"Click here\" as the anchor text", "fix": "Screen readers list links out of context, and search engines learn nothing. Describe the destination."}, {"problem": "Adding nofollow to internal links", "fix": "It wastes crawl signals inside your own site. Reserve nofollow for untrusted or paid outbound links."}, {"problem": "Opening every link in a new tab", "fix": "It breaks the back button and confuses mobile users. Reserve it for PDFs and third-party tools."}, {"problem": "Unescaped ampersands in href", "fix": "Write &amp; in HTML; a bare & can break validation and some parsers."}]} />

      <FaqSection items={FAQS} keywords={KW} heading={"FAQ"} />


    </ToolLayout>
  );
}
