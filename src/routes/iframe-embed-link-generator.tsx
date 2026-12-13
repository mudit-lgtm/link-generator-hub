import { createFileRoute } from "@tanstack/react-router";

import { ToolLayout } from "@/components/ToolLayout";
import {
  ToolHero, HowToUse, FaqSection,
  WorkedExample, Pitfalls, Breadcrumbs, buildHead, AeoBlock, ToolForm,
} from "@/components/tool-ui";
import { SEO } from "@/lib/seo-keywords";

const KW = SEO["/iframe-embed-link-generator"]?.keywords ?? [];

const FAQS = [{"q": "Why is my iframe blank?", "a": "The target site likely blocks framing with X-Frame-Options or CSP frame-ancestors."}, {"q": "How do I embed YouTube?", "a": "Use the youtube.com/embed/VIDEO_ID form, not the watch URL."}, {"q": "Is lazy loading included?", "a": "Yes, loading=\"lazy\" is added so embeds don't slow first paint."}, {"q": "Can I make it responsive?", "a": "Keep width at 100% and wrap it in a container with a fixed aspect ratio."}, {"q": "Does it hurt SEO?", "a": "Iframe content isn't credited to your page, so keep key text outside the frame."}];
const STEPS = ["Paste the embed URL (use /embed/ for YouTube).", "Add a short title for screen readers.", "Set width and height.", "Copy the snippet into your HTML."];
const TITLE = "Iframe Embed Code Generator — Responsive iframe";
const DESC = "Generate iframe embed code for any URL with width, height, title, lazy loading and fullscreen options. Copy and paste into your page. Free tool.";

export const Route = createFileRoute("/iframe-embed-link-generator")({
  head: () => buildHead({
    title: TITLE, description: DESC, path: "/iframe-embed-link-generator",
    name: "Iframe Embed Link Generator", faqs: FAQS,
    breadcrumbs: [{ name: "Link Generator", item: "/" }, { name: "Iframe Embed Link Generator", item: "/iframe-embed-link-generator" }],
  }),
  component: Page,
});

function Page() {
  return (
    <ToolLayout>
      <Breadcrumbs trail={[{ label: "Link Generator", to: "/" }, { label: "Iframe Embed Link Generator" }]} />
      <ToolHero h1={"Iframe Embed Code Generator"} intro={DESC} keywords={KW} />

      <ToolForm
        fields={[{"name": "url", "label": "URL to embed", "type": "url", "placeholder": "https://www.youtube.com/embed/dQw4w9WgXcQ"}, {"name": "title", "label": "Accessible title", "type": "text", "placeholder": "Product demo video"}, {"name": "width", "label": "Width", "type": "text", "default": "100%"}, {"name": "height", "label": "Height (px)", "type": "number", "default": "420"}, {"name": "fs", "label": "Allow fullscreen", "type": "checkbox", "default": true}]}
        build={(v) => { if(!v.url) return ''; const w=v.width||'100%'; const h=v.height||420; return `<iframe src="${v.url}" width="${w}" height="${h}" title="${v.title||'Embedded content'}" style="border:0" loading="lazy"${v.fs?' allowfullscreen':''}></iframe>`; }}
      />

      <HowToUse heading={"How to use the iframe link generator"} steps={STEPS} />

      <AeoBlock question={"How do I embed a link in an iframe?"} answer={"Use `<iframe src=\"URL\" title=\"...\" loading=\"lazy\"></iframe>`. Sites that send `X-Frame-Options: DENY` cannot be embedded — use a normal link instead."} keywords={KW} />


      <WorkedExample intro={"A YouTube walkthrough embedded on a docs page without wrecking mobile layout."} rows={[{"input": "Video ID dQw4w9WgXcQ", "output": "<iframe src=\"https://www.youtube.com/embed/dQw4w9WgXcQ\" \u2026>"}, {"input": "Start at 1:30", "output": "\u2026/embed/ID?start=90"}, {"input": "Responsive wrapper", "output": "A 16:9 aspect-ratio box so the video scales instead of overflowing"}]} note={"youtube-nocookie.com behaves identically but defers tracking cookies until playback, which simplifies consent banners."} />

      <Pitfalls items={[{"problem": "Embedding the watch URL", "fix": "/watch?v= refuses to frame. Only the /embed/ path works inside an iframe."}, {"problem": "Fixed pixel width", "fix": "A 640px iframe overflows a 390px phone screen. Use a percentage width with an aspect-ratio wrapper."}, {"problem": "No loading=\"lazy\"", "fix": "Each embed pulls hundreds of kilobytes on page load and visibly hurts your Core Web Vitals."}, {"problem": "Missing title attribute", "fix": "Screen readers announce \"iframe\" with no context, and it is an accessibility failure."}]} />

      <FaqSection items={FAQS} keywords={KW} heading={"FAQ"} />


    </ToolLayout>
  );
}
