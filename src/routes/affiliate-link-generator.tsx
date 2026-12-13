import { createFileRoute } from "@tanstack/react-router";

import { ToolLayout } from "@/components/ToolLayout";
import { buildAffiliate } from "@/lib/link-builders";
import {
  ToolHero, ToolCard, Field, inputCls, OutputBlock, HowToUse, FaqSection,
  WorkedExample, Pitfalls, Breadcrumbs, buildHead, AeoBlock, ToolForm,
} from "@/components/tool-ui";

const FAQS = [{"q": "What is the `ascsubtag` parameter?", "a": "Amazon's sub-ID parameter, useful for telling placements apart inside one Associates account. For other programs, change the sub-ID parameter name."}, {"q": "Will tagging break the product URL?", "a": "No — Amazon ignores extra params and still loads the right product."}, {"q": "Do I need to disclose affiliate links?", "a": "Yes — the FTC requires clear disclosure on US-facing content."}, {"q": "Can I use this for non-Amazon affiliates?", "a": "Yes — change the parameter name to match your network (e.g. `aff_id`, `partner`)."}, {"q": "Why is my tag stripped sometimes?", "a": "Affiliate redirects from other networks can drop params. Use a permalink directly to the merchant."}];
const STEPS = ["Paste a product URL.", "Keep tag for Amazon, or change the parameter name to ref or whatever your program uses.", "Enter your tag and optional sub-ID.", "Copy the tagged URL into posts, videos or email."];
const TITLE = "Affiliate & Referral Link Generator — Add Tags to URLs";
const DESC = "Add your Amazon Associates tag, sub-ID, or a referral code to any URL without breaking it. Works with any affiliate or referral parameter. Free tool.";

export const Route = createFileRoute("/affiliate-link-generator")({
  head: () => buildHead({
    title: TITLE, description: DESC, path: "/affiliate-link-generator",
    name: "Affiliate Link Generator", faqs: FAQS,
    breadcrumbs: [{ name: "Link Generator", item: "/" }, { name: "Affiliate Link Generator", item: "/affiliate-link-generator" }],
  }),
  component: Page,
});

function Page() {
  return (
    <ToolLayout>
      <Breadcrumbs trail={[{ label: "Link Generator", to: "/" }, { label: "Affiliate Link Generator" }]} />
      <ToolHero h1={"Affiliate & Referral Link Generator"} intro={"Append your Amazon Associates tag, any other affiliate parameter, or a referral code such as ref=alex42 to a URL. Existing parameters are kept and a duplicate is replaced."} />

      <ToolForm
        fields={[
          { name: "u", label: "Product or landing page URL", type: "text", placeholder: "https://www.amazon.com/dp/B08N5WRWNW" },
          { name: "param", label: "Parameter name (tag for Amazon, ref for most referral programs)", type: "text", default: "tag", placeholder: "tag" },
          { name: "tag", label: "Your affiliate tag or referral code", type: "text", placeholder: "yourtag-20" },
          { name: "subParam", label: "Sub-ID parameter name", type: "text", default: "ascsubtag", placeholder: "ascsubtag" },
          { name: "sub", label: "Sub-ID (optional, to tell placements apart)", type: "text", placeholder: "newsletter" },
          { name: "clean", label: "Clean Amazon URLs down to /dp/ASIN", type: "checkbox", default: true },
        ]}
        build={(v) => buildAffiliate({ url: v.u, param: v.param, tag: v.tag, subParam: v.subParam, sub: v.sub, cleanAmazon: v.clean }).url}
        notes={(v) => buildAffiliate({ url: v.u, param: v.param, tag: v.tag, subParam: v.subParam, sub: v.sub, cleanAmazon: v.clean }).note}
      />

      <HowToUse heading={"How to use the Affiliate Link Generator"} steps={STEPS} />

      <AeoBlock
        question={"How do I build an Amazon affiliate link?"}
        answer={"Take any Amazon product URL and append `?tag=yourtag-20` (or `&tag=…` if the URL already has a query). Add `&ascsubtag=` for per-placement tracking inside Amazon Associates reports."}
       
      />


      <WorkedExample intro={"One product page, tagged for three different affiliate placements so payouts can be told apart."} rows={[{"input": "Amazon product URL + tag acme-20", "output": "https://www.amazon.com/dp/B08N5WRWNW?tag=acme-20 (long URL cleaned to /dp/ASIN)"}, {"input": "Generic program, sub-id \"newsletter\"", "output": "https://example.com/pricing?ref=acme&subid=newsletter (parameter names set to ref and subid)"}, {"input": "Link already carrying ?ref=", "output": "The existing ref is replaced, not appended twice"}]} note={"Sub-IDs are the only reliable way to see which placement earned a commission; most networks report them for 60-90 days."} />

      <Pitfalls items={[{"problem": "Cloaking links behind a redirect without disclosure", "fix": "Most programs require a visible affiliate disclosure; hiding the destination can end the partnership."}, {"problem": "Losing the tag through a shortener", "fix": "Some shorteners strip query strings. Always open the short link and confirm the tag survives to the landing page."}, {"problem": "Putting the tag on a deep category page", "fix": "Amazon in particular pays on the session, but a broken or expired product URL earns nothing. Check the product is still live."}, {"problem": "Emailing Amazon affiliate links", "fix": "Their operating agreement forbids it. Link to a page on your own site instead and put the affiliate link there."}]} />

      <FaqSection items={FAQS} heading={"FAQ"} />



    </ToolLayout>
  );
}
