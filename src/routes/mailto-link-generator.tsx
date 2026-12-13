import { createFileRoute } from "@tanstack/react-router";

import { ToolLayout } from "@/components/ToolLayout";
import {
  ToolHero, ToolCard, Field, inputCls, OutputBlock, HowToUse, FaqSection,
  WorkedExample, Pitfalls, Breadcrumbs, buildHead, AeoBlock, ToolForm,
} from "@/components/tool-ui";
import { SEO } from "@/lib/seo-keywords";

const KW = SEO["/mailto-link-generator"]?.keywords ?? [];

const FAQS = [{"q": "Will every email client open the link?", "a": "All major clients — Gmail (with the right default), Apple Mail, Outlook, Thunderbird — handle mailto links."}, {"q": "Why are line breaks broken?", "a": "Encode newlines as `%0A` (or just type them in the body field above — we encode automatically)."}, {"q": "Can I send multiple recipients?", "a": "Yes — comma-separate addresses in `to`, `cc` or `bcc`."}, {"q": "Are mailto attachments possible?", "a": "No — RFC 6068 does not allow attachments via mailto links."}, {"q": "How long can a mailto link be?", "a": "There is no fixed limit; some clients and browsers cut very long mailto links, so keep bodies short and link to a page for details."}];
const STEPS = ["Enter the recipient address.", "Add subject, body and optional CC/BCC.", "Copy the mailto: link.", "Add it to a button, signature or website CTA."];
const TITLE = "Mailto Link Generator — Subject, Body, CC & Gmail Link";
const DESC = "Build a mailto: link with subject, body, CC and BCC, or a Gmail compose link, with correct encoding. Copy the link or the HTML. Free tool.";

export const Route = createFileRoute("/mailto-link-generator")({
  head: () => buildHead({
    title: TITLE, description: DESC, path: "/mailto-link-generator",
    name: "Mailto Link Generator", faqs: FAQS,
    breadcrumbs: [{ name: "Link Generator", item: "/" }, { name: "Mailto Link Generator", item: "/mailto-link-generator" }],
  }),
  component: Page,
});

function Page() {
  return (
    <ToolLayout>
      <Breadcrumbs trail={[{ label: "Link Generator", to: "/" }, { label: "Mailto Link Generator" }]} />
      <ToolHero h1={"Mailto & Gmail Link Generator"} intro={DESC} keywords={KW} />

      <ToolForm
        fields={[{"name": "to", "label": "To", "type": "email", "placeholder": "team@example.com"}, {"name": "subject", "label": "Subject", "type": "text"}, {"name": "body", "label": "Body", "type": "textarea"}, {"name": "cc", "label": "CC (optional)", "type": "text"}, {"name": "bcc", "label": "BCC (optional)", "type": "text"}, {"name": "client", "label": "Link type", "type": "select", "default": "mailto", "options": [{"value": "mailto", "label": "mailto: link (any email app)"}, {"value": "gmail", "label": "Gmail compose link (opens Gmail on the web)"}]}]}
        build={(v) => { if(!v.to) return ''; if(v.client==='gmail'){ const g=new URLSearchParams({view:'cm',fs:'1',to:v.to}); if(v.subject)g.set('su',v.subject); if(v.body)g.set('body',v.body); if(v.cc)g.set('cc',v.cc); if(v.bcc)g.set('bcc',v.bcc); return `https://mail.google.com/mail/?${g.toString().replace(/\+/g,'%20')}`; } const p=new URLSearchParams(); if(v.subject)p.set('subject',v.subject); if(v.body)p.set('body',v.body); if(v.cc)p.set('cc',v.cc); if(v.bcc)p.set('bcc',v.bcc); const q=p.toString().replace(/\+/g,'%20'); return `mailto:${v.to}${q?'?'+q:''}`; }}
        
      />

      <HowToUse heading={"How to use the mailto link generator"} steps={STEPS} />

      <AeoBlock
        question={"How do I build a mailto link with a subject and body?"}
        answer={"Use `mailto:address@example.com?subject=Hi&body=Message`. Subject and body must be URL-encoded; multiple recipients separate with commas; CC and BCC use `cc=` and `bcc=` params."}
        keywords={KW}
      />


      <WorkedExample intro={"A support page that opens a pre-addressed email with the ticket template already filled in."} rows={[{"input": "To support@example.com, subject \"Refund request\"", "output": "mailto:support@example.com?subject=Refund%20request"}, {"input": "\u2026plus CC billing@example.com and a two-line body", "output": "&cc=billing%40example.com&body=Order%20number%3A%0AReason%3A"}, {"input": "Two recipients", "output": "mailto:a@example.com,b@example.com \u2014 comma separated, no spaces"}]} note={"The @ in a CC or BCC address must be encoded as %40; the first address after mailto: does not need encoding."} />

      <Pitfalls items={[{"problem": "Publishing a plain address in the page text", "fix": "Scrapers harvest it within days. The mailto link itself is enough; the address does not need to appear as visible text."}, {"problem": "Long bodies", "fix": "Some clients, notably older Outlook builds, cut very long mailto URLs. Keep templates to a few prompting lines."}, {"problem": "Assuming a desktop mail client exists", "fix": "On machines with no configured client nothing happens. Show the address as a copyable fallback next to the button."}, {"problem": "Using real line breaks in the body", "fix": "They must be encoded as %0A, otherwise the link breaks at the first newline."}]} />

      <FaqSection items={FAQS} keywords={KW} heading={"FAQ"} />



    </ToolLayout>
  );
}
