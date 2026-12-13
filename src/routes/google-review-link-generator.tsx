import { createFileRoute } from "@tanstack/react-router";

import { ToolLayout } from "@/components/ToolLayout";
import {
  ToolHero, ToolCard, Field, inputCls, OutputBlock, HowToUse, FaqSection,
  WorkedExample, Pitfalls, Breadcrumbs, buildHead, AeoBlock, ToolForm,
} from "@/components/tool-ui";

const FAQS = [{"q": "Why does the link open the review dialog directly?", "a": "Google's `writereview` endpoint takes a Place ID and pops the 5-star modal once the user is signed in."}, {"q": "Is there an official way to get this link?", "a": "Yes. Google Business Profile can create a review link and QR code for you from the Ask for reviews option in your profile. This tool is a quick alternative when you already know your Place ID."}, {"q": "Where do I find my Place ID?", "a": "Use Google's free Place ID Finder. Search your business name and copy the ID shown."}, {"q": "Can I make it a QR code?", "a": "Yes — paste the result into the QR Code Link Generator and print it on receipts."}, {"q": "Does this work for unverified listings?", "a": "No — your Google Business Profile must be verified to collect reviews."}, {"q": "Will customers need a Google account?", "a": "Yes — Google requires a signed-in account to post reviews."}];
const STEPS = ["Find your Place ID with Google's Place ID Finder.", "Paste it above.", "Copy the writereview URL.", "Print it as a QR code or add it to receipts, SMS and emails."];
const TITLE = "Google Review Link Generator — Direct Review Link";
const DESC = "Make a direct Google review link from your Place ID that opens the Write a review box. Add it to QR codes, receipts, SMS and email. Free tool.";

export const Route = createFileRoute("/google-review-link-generator")({
  head: () => buildHead({
    title: TITLE, description: DESC, path: "/google-review-link-generator",
    name: "Google Review Link Generator", faqs: FAQS,
    breadcrumbs: [{ name: "Link Generator", item: "/" }, { name: "Google Review Link Generator", item: "/google-review-link-generator" }],
  }),
  component: Page,
});

function Page() {
  return (
    <ToolLayout>
      <Breadcrumbs trail={[{ label: "Link Generator", to: "/" }, { label: "Google Review Link Generator" }]} />
      <ToolHero h1={"Google Review Link Generator"} intro={"Turn your Google Business Place ID into a direct ‘Write a review’ link customers can tap from a QR code, SMS or receipt."} />

      <ToolForm
        fields={[
          { name: "pid", label: "Google Place ID", type: "text", placeholder: "ChIJN1t_tDeuEmsRUsoyG83frY4", hint: "Find yours with Google's Place ID Finder (developers.google.com/maps/documentation/places/web-service/place-id)." },
          { name: "kind", label: "Link type", type: "select", default: "write", options: [{ value: "write", label: "Write a review (opens the star box)" }, { value: "read", label: "Read reviews (opens the reviews list)" }] },
        ]}
        build={(v) => {
          const id = String(v.pid || "").trim();
          if (!/^[A-Za-z0-9_-]{20,}$/.test(id)) return "";
          return v.kind === "read" ? `https://search.google.com/local/reviews?placeid=${encodeURIComponent(id)}` : `https://search.google.com/local/writereview?placeid=${encodeURIComponent(id)}`;
        }}
        notes={(v, out) => (!out && String(v.pid || "").trim() ? "That does not look like a Place ID. It is a single string of letters, numbers, - and _ (usually starting with ChIJ), not a URL or a business name." : null)}
      />

      <HowToUse heading={"How to use the google review link generator"} steps={STEPS} />

      <AeoBlock
        question={"How do I create a Google review link?"}
        answer={"Use `https://search.google.com/local/writereview?placeid=YOUR_PLACE_ID`. Find your Place ID in Google's free Place ID Finder tool — it's a long alphanumeric string starting with `ChIJ`."}
       
      />


      <WorkedExample intro={"A dentist in Denver wants patients to land straight on the five-star box, not the business profile."} rows={[{"input": "Place ID ChIJN1t_tDeuEmsRUsoyG83frY4", "output": "https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4"}, {"input": "Same Place ID, read-reviews type", "output": "https://search.google.com/local/reviews?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4"}, {"input": "Business name only", "output": "No link. The tool needs the Place ID, which you can copy from the Place ID Finder"}]} note={"The write-review URL opens the star selector directly, which typically converts better than sending people to the profile page."} />

      <Pitfalls items={[{"problem": "Sending the maps listing URL instead", "fix": "That lands on the profile, where the review button is below the fold on mobile."}, {"problem": "Asking for reviews by bulk SMS blast", "fix": "Google's policy prohibits review gating and incentives; a plain ask after service is both compliant and more effective."}, {"problem": "Using a Place ID from the wrong location", "fix": "Multi-branch businesses have one ID per branch. Reviews land on whichever branch the ID belongs to."}, {"problem": "Only sharing the link by email", "fix": "Printed QR codes at the counter reliably outperform email for walk-in businesses."}]} />

      <FaqSection items={FAQS} heading={"FAQ"} />



    </ToolLayout>
  );
}
