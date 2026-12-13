import { createFileRoute } from "@tanstack/react-router";

import { ToolLayout } from "@/components/ToolLayout";
import {
  ToolHero, ToolCard, Field, inputCls, OutputBlock, HowToUse, FaqSection,
  WorkedExample, Pitfalls, Breadcrumbs, buildHead, AeoBlock, ToolForm,
} from "@/components/tool-ui";
import { SEO } from "@/lib/seo-keywords";

const KW = SEO["/slug-generator"]?.keywords ?? [];

const FAQS = [{"q": "Should slugs contain stop words?", "a": "Usually no — strip ‘the’, ‘a’, ‘of’ unless they're integral to the meaning."}, {"q": "Underscores or hyphens?", "a": "Hyphens. Google treats `-` as a separator and `_` as a word joiner."}, {"q": "Does length matter?", "a": "Shorter is better; aim for under 60 characters and 3–5 words."}, {"q": "Should I include the year?", "a": "Only for evergreen content you'll update; otherwise it dates the URL."}, {"q": "What about non-English characters?", "a": "Transliterate to ASCII for maximum compatibility, as this tool does."}];
const STEPS = ["Enter the article title or sentence.", "The slug updates as you type.", "Copy it into your CMS permalink field.", "Avoid changing slugs after publish — redirect if you must."];
const TITLE = "URL Slug Generator — Clean SEO-Friendly Slugs";
const DESC = "Turn any title into a clean, lowercase, hyphenated URL slug, with accents removed and special characters stripped. Free, instant, in your browser.";

export const Route = createFileRoute("/slug-generator")({
  head: () => buildHead({
    title: TITLE, description: DESC, path: "/slug-generator",
    name: "SEO URL Slug Generator", faqs: FAQS,
    breadcrumbs: [{ name: "Link Generator", item: "/" }, { name: "SEO URL Slug Generator", item: "/slug-generator" }],
  }),
  component: Page,
});

function Page() {
  return (
    <ToolLayout>
      <Breadcrumbs trail={[{ label: "Link Generator", to: "/" }, { label: "SEO URL Slug Generator" }]} />
      <ToolHero h1={"SEO-Friendly URL Slug Generator"} intro={"Convert any title into a clean, lowercase, hyphen-separated slug ideal for WordPress permalinks and SEO-friendly URLs."} keywords={KW} />

      <ToolForm
        fields={[{"name": "t", "label": "Title or sentence", "type": "text", "placeholder": "How to write great SEO titles"}]}
        build={(v) => { return String(v.t||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s-]/g,'').trim().replace(/\s+/g,'-').replace(/-+/g,'-').slice(0,80); }}
        
      />

      <HowToUse heading={"How to use the seo url slug generator"} steps={STEPS} />

      <AeoBlock
        question={"What makes a good SEO URL slug?"}
        answer={"Keep it short, lowercase, hyphen-separated, free of stop words and Unicode marks, and include the primary keyword. Google and most CMSs treat hyphens as word separators."}
        keywords={KW}
      />


      <WorkedExample intro={"Three article titles turned into URLs that read well and stay stable."} rows={[{"input": "\"How We Cut Load Time by 60%\"", "output": "how-we-cut-load-time-by-60"}, {"input": "\"Caf\u00e9 & Bar: 2026 Guide\"", "output": "cafe-bar-2026-guide \u2014 accents folded, symbols dropped"}, {"input": "\"  Multiple   spaces  \"", "output": "multiple-spaces \u2014 trimmed and collapsed"}]} note={"Short slugs of three to five meaningful words are easier to share and hold up better when a headline is later rewritten."} />

      <Pitfalls items={[{"problem": "Putting the date in the slug", "fix": "Evergreen articles look stale by next year. Keep dates out unless the content really is time-bound."}, {"problem": "Changing a published slug", "fix": "Every existing link and ranking breaks. If you must, add a 301 redirect from the old path."}, {"problem": "Stop words padding the URL", "fix": "Drop the, a and of. They add length without adding meaning."}, {"problem": "Non-Latin characters left raw", "fix": "They become percent-encoded gibberish when copied. Transliterate instead."}]} />

      <FaqSection items={FAQS} keywords={KW} heading={"FAQ"} />


    </ToolLayout>
  );
}
