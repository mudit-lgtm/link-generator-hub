import { createFileRoute } from "@tanstack/react-router";

import { ToolLayout } from "@/components/ToolLayout";
import { buildSignature } from "@/lib/link-builders";
import {
  ToolHero, HowToUse, FaqSection,
  WorkedExample, Pitfalls, Breadcrumbs, buildHead, AeoBlock, ToolForm,
} from "@/components/tool-ui";

const FAQS = [{"q": "Does it work in Gmail?", "a": "Yes. Copy the preview and paste it into Gmail's signature editor. Gmail does not accept raw HTML there, so paste the formatted preview, not the code."}, {"q": "Why inline styles?", "a": "Most email clients remove <style> blocks, so styling must live on the element."}, {"q": "Can I add an image logo?", "a": "Yes. Enter the URL of a logo you have already hosted. It must be a public https image, because attached images show as a red X for many recipients."}, {"q": "Will links be tracked?", "a": "Only if you append UTM parameters — use the UTM Link Generator."}, {"q": "Is a table needed?", "a": "Tables remain the most reliable layout in Outlook."}];
const STEPS = ["Fill in your name, title and contact details.", "Add your website and LinkedIn URL.", "Check the preview, then copy the HTML or the formatted preview.", "Paste it into Gmail or Outlook signature settings."];
const TITLE = "Email Signature Link Generator — HTML Signature";
const DESC = "Create a copy-paste HTML email signature with linked email, phone, website and LinkedIn. Works in Gmail and Outlook. Free, no signup.";

export const Route = createFileRoute("/email-signature-link-generator")({
  head: () => buildHead({
    title: TITLE, description: DESC, path: "/email-signature-link-generator",
    name: "Email Signature Link Generator", faqs: FAQS,
    breadcrumbs: [{ name: "Link Generator", item: "/" }, { name: "Email Signature Link Generator", item: "/email-signature-link-generator" }],
  }),
  component: Page,
});

function Page() {
  return (
    <ToolLayout>
      <Breadcrumbs trail={[{ label: "Link Generator", to: "/" }, { label: "Email Signature Link Generator" }]} />
      <ToolHero h1={"Email Signature Link Generator"} intro={DESC} />

      <ToolForm
        fields={[
          { name: "name", label: "Full name", type: "text", placeholder: "Jordan Lee" },
          { name: "title", label: "Job title & company", type: "text", placeholder: "Head of Growth, Acme Inc" },
          { name: "email", label: "Email", type: "email", placeholder: "jordan@acme.com" },
          { name: "phone", label: "Phone", type: "tel", placeholder: "+1 555 555 0123" },
          { name: "site", label: "Website", type: "text", placeholder: "https://acme.com" },
          { name: "linkedin", label: "LinkedIn URL", type: "text", placeholder: "https://linkedin.com/in/jordanlee" },
          { name: "booking", label: "Booking link (optional)", type: "text", placeholder: "https://calendly.com/jordan/30min" },
          { name: "bookingText", label: "Booking link text", type: "text", placeholder: "Book a meeting" },
          { name: "logo", label: "Logo or photo URL (optional, must be a public https image)", type: "text", placeholder: "https://acme.com/logo.png" },
        ]}
        build={(v) => buildSignature({ name: v.name, title: v.title, email: v.email, phone: v.phone, site: v.site, linkedin: v.linkedin, bookingUrl: v.booking, bookingText: v.bookingText, logo: v.logo })}
        outputLabel="Signature HTML"
        multiline
        extra={(_v, out) => out ? (
          <div>
            <span className="block text-sm font-semibold mb-1.5">Preview</span>
            <div className="rounded-lg border border-border bg-white p-4 text-black" dangerouslySetInnerHTML={{ __html: out }} />
            <p className="mt-2 text-xs text-muted-foreground">Select the preview and copy it to paste the formatted signature into Gmail or Outlook, or copy the HTML above for tools that accept code.</p>
          </div>
        ) : null}
      />

      <HowToUse heading={"How to use the email signature link generator"} steps={STEPS} />

      <AeoBlock question={"How do I add clickable links to an email signature?"} answer={"Use real anchor tags: `mailto:` for email, `tel:` for phone and a full `https://` URL for your site. Inline styles are required because email clients strip stylesheets."} />


      <WorkedExample intro={"A signature block that works in Gmail, Outlook and Apple Mail without breaking."} rows={[{"input": "Name, role, phone, site", "output": "A table-based HTML block with a tel: and https: link"}, {"input": "Booking link added", "output": "An inline text link, not a button image"}, {"input": "Logo image", "output": "Must be an absolute https URL \u2014 attachments show as a red X for many recipients"}]} note={"Outlook's renderer ignores flexbox and most modern CSS; signatures survive only as simple tables with inline styles."} />

      <Pitfalls items={[{"problem": "Using a hosted image for the whole signature", "fix": "Images are blocked by default in many clients, leaving a blank signature with no contact details."}, {"problem": "Social icons with no alt text", "fix": "Blocked-image mode shows nothing at all. Alt text keeps the links usable."}, {"problem": "Bare tracking links", "fix": "Spam filters score redirect chains in signatures harshly. Link to your own domain."}, {"problem": "A five-line disclaimer", "fix": "It inflates every reply in a thread. Keep it short or link to the policy page."}]} />

      <FaqSection items={FAQS} heading={"FAQ"} />


    </ToolLayout>
  );
}
