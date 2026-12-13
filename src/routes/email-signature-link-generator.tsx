import { createFileRoute } from "@tanstack/react-router";

import { ToolLayout } from "@/components/ToolLayout";
import {
  ToolHero, HowToUse, FaqSection,
  WorkedExample, Pitfalls, Breadcrumbs, buildHead, AeoBlock, ToolForm,
} from "@/components/tool-ui";
import { SEO } from "@/lib/seo-keywords";

const KW = SEO["/email-signature-link-generator"]?.keywords ?? [];

const FAQS = [{"q": "Does it work in Gmail?", "a": "Yes — paste the rendered block into Gmail's signature editor."}, {"q": "Why inline styles?", "a": "Most email clients remove <style> blocks, so styling must live on the element."}, {"q": "Can I add an image logo?", "a": "Host the image and add an <img> tag inside the table cell."}, {"q": "Will links be tracked?", "a": "Only if you append UTM parameters — use the UTM Link Generator."}, {"q": "Is a table needed?", "a": "Tables remain the most reliable layout in Outlook."}];
const STEPS = ["Fill in your name, title and contact details.", "Add your website and LinkedIn URL.", "Copy the HTML block.", "Paste it into Gmail or Outlook signature settings."];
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
      <ToolHero h1={"Email Signature Link Generator"} intro={DESC} keywords={KW} />

      <ToolForm
        fields={[{"name": "name", "label": "Full name", "type": "text", "placeholder": "Jordan Lee"}, {"name": "title", "label": "Job title & company", "type": "text", "placeholder": "Head of Growth, Acme Inc"}, {"name": "email", "label": "Email", "type": "email", "placeholder": "jordan@acme.com"}, {"name": "phone", "label": "Phone", "type": "tel", "placeholder": "+15555550123"}, {"name": "site", "label": "Website", "type": "url", "placeholder": "https://acme.com"}, {"name": "linkedin", "label": "LinkedIn URL", "type": "url", "placeholder": "https://linkedin.com/in/jordanlee"}]}
        build={(v) => { if(!v.name) return ''; const rows=[`<strong>${v.name}</strong>`]; if(v.title) rows.push(v.title); const links=[]; if(v.email) links.push(`<a href="mailto:${v.email}">${v.email}</a>`); if(v.phone) links.push(`<a href="tel:${String(v.phone).replace(/[^+0-9]/g,'')}">${v.phone}</a>`); if(v.site) links.push(`<a href="${v.site}">${String(v.site).replace(/^https?:\/\//,'')}</a>`); if(v.linkedin) links.push(`<a href="${v.linkedin}">LinkedIn</a>`); if(links.length) rows.push(links.join(' &middot; ')); return `<table><tr><td style="font:14px Arial,sans-serif;color:#222">${rows.join('<br>')}</td></tr></table>`; }}
      />

      <HowToUse heading={"How to use the email signature link generator"} steps={STEPS} />

      <AeoBlock question={"How do I add clickable links to an email signature?"} answer={"Use real anchor tags: `mailto:` for email, `tel:` for phone and a full `https://` URL for your site. Inline styles are required because email clients strip stylesheets."} keywords={KW} />


      <WorkedExample intro={"A signature block that works in Gmail, Outlook and Apple Mail without breaking."} rows={[{"input": "Name, role, phone, site", "output": "A table-based HTML block with a tel: and https: link"}, {"input": "Booking link added", "output": "An inline text link, not a button image"}, {"input": "Logo image", "output": "Must be an absolute https URL \u2014 attachments show as a red X for many recipients"}]} note={"Outlook's renderer ignores flexbox and most modern CSS; signatures survive only as simple tables with inline styles."} />

      <Pitfalls items={[{"problem": "Using a hosted image for the whole signature", "fix": "Images are blocked by default in many clients, leaving a blank signature with no contact details."}, {"problem": "Social icons with no alt text", "fix": "Blocked-image mode shows nothing at all. Alt text keeps the links usable."}, {"problem": "Bare tracking links", "fix": "Spam filters score redirect chains in signatures harshly. Link to your own domain."}, {"problem": "A five-line disclaimer", "fix": "It inflates every reply in a thread. Keep it short or link to the policy page."}]} />

      <FaqSection items={FAQS} keywords={KW} heading={"FAQ"} />


    </ToolLayout>
  );
}
