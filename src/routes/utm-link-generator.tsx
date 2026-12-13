import { createFileRoute } from "@tanstack/react-router";

import { ToolLayout } from "@/components/ToolLayout";
import { buildUtm } from "@/lib/link-builders";
import {
  ToolHero, ToolCard, Field, inputCls, OutputBlock, HowToUse, FaqSection,
  WorkedExample, Pitfalls, Breadcrumbs, buildHead, AeoBlock, ToolForm,
} from "@/components/tool-ui";

const FAQS = [{"q": "Are UTM values case-sensitive?", "a": "Yes — `Email` and `email` show as two rows. Stick to lowercase to keep reports clean."}, {"q": "Should I UTM internal links?", "a": "No — internal UTMs overwrite the original source. Use them only on external referrers."}, {"q": "What's the difference between source and medium?", "a": "`utm_source` is where (newsletter, twitter), `utm_medium` is how (email, social, cpc)."}, {"q": "Where do UTMs show up in GA4?", "a": "Under Acquisition → Traffic acquisition; also in Explorations and Looker Studio."}, {"q": "Can I shorten the URL?", "a": "Yes — most short-link tools preserve query params so attribution stays intact."}];
const STEPS = ["Paste the destination URL.", "Fill in source, medium and campaign at minimum.", "Optionally add term and content for paid or creative-variant tracking.", "Copy and use the URL in the matching channel."];
const TITLE = "UTM Link Generator — Campaign URL Builder for GA4";
const DESC = "Add utm_source, utm_medium, utm_campaign, utm_term and utm_content to any URL so GA4 can attribute traffic to the right campaign. Free tool.";

export const Route = createFileRoute("/utm-link-generator")({
  head: () => buildHead({
    title: TITLE, description: DESC, path: "/utm-link-generator",
    name: "UTM Link Generator", faqs: FAQS,
    breadcrumbs: [{ name: "Link Generator", item: "/" }, { name: "UTM Link Generator", item: "/utm-link-generator" }],
  }),
  component: Page,
});

function Page() {
  return (
    <ToolLayout>
      <Breadcrumbs trail={[{ label: "Link Generator", to: "/" }, { label: "UTM Link Generator" }]} />
      <ToolHero h1={"Google Analytics UTM Link Generator"} intro={"Build campaign URLs with the standard UTM parameters that Google Analytics, GA4 and most marketing tools recognize."} />

      <ToolForm
        fields={[
          { name: "u", label: "Landing page URL", type: "text", placeholder: "https://example.com/landing" },
          { name: "source", label: "utm_source (where the traffic comes from)", type: "text", placeholder: "newsletter" },
          { name: "medium", label: "utm_medium (the channel type)", type: "text", placeholder: "email" },
          { name: "campaign", label: "utm_campaign (the initiative)", type: "text", placeholder: "spring_sale" },
          { name: "id", label: "utm_id (optional, for GA4 data import)", type: "text" },
          { name: "term", label: "utm_term (optional, paid keyword)", type: "text" },
          { name: "content", label: "utm_content (optional, ad or link variant)", type: "text" },
          { name: "normalize", label: "Lowercase values and replace spaces with underscores", type: "checkbox", default: true },
        ]}
        build={(v) => buildUtm({ url: v.u, source: v.source, medium: v.medium, campaign: v.campaign, id: v.id, term: v.term, content: v.content, normalize: v.normalize }).url}
        notes={(v) => { const r = buildUtm({ url: v.u, source: v.source, medium: v.medium, campaign: v.campaign, id: v.id, term: v.term, content: v.content, normalize: v.normalize }); return r.warnings[0] ?? null; }}
      />

      <HowToUse heading={"How to use the utm link generator"} steps={STEPS} />

      <AeoBlock
        question={"What are the standard UTM parameters?"}
        answer={"The five UTMs are `utm_source` (where), `utm_medium` (channel), `utm_campaign` (initiative), and the optional `utm_term` (paid keyword) and `utm_content` (creative variant). GA4 reads them automatically."}
       
      />


      <WorkedExample intro={"One newsletter, two placements, so GA4 can tell the header banner from the footer text link."} rows={[{"input": "source newsletter, medium email, campaign spring_sale", "output": "?utm_source=newsletter&utm_medium=email&utm_campaign=spring_sale"}, {"input": "\u2026plus content header_banner", "output": "&utm_content=header_banner"}, {"input": "Campaign typed as \"Spring Sale\"", "output": "spring_sale \u2014 GA4 treats Spring Sale and spring_sale as two campaigns"}]} note={"Keep every value lowercase with underscores. Case differences are the single most common cause of split campaign rows in GA4."} />

      <Pitfalls items={[{"problem": "Tagging internal links", "fix": "A UTM on a link between your own pages starts a new session and destroys attribution for the original source."}, {"problem": "Putting UTMs on a link that redirects", "fix": "Some redirect services strip query strings. Test the final landing URL, not the short link."}, {"problem": "Using medium for the platform name", "fix": "Medium describes the channel type (email, cpc, social). The platform belongs in source."}, {"problem": "Tagging paid search links twice", "fix": "Google Ads auto-tagging already adds gclid. Manual UTMs on top can override it and hide conversion data."}]} />

      <FaqSection items={FAQS} heading={"FAQ"} />



    </ToolLayout>
  );
}
