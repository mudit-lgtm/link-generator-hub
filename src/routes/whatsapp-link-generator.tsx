import { createFileRoute } from "@tanstack/react-router";

import { ToolLayout } from "@/components/ToolLayout";
import {
  ToolHero, ToolCard, Field, inputCls, OutputBlock, HowToUse, FaqSection,
  WorkedExample, Pitfalls, Breadcrumbs, buildHead, AeoBlock, ToolForm,
} from "@/components/tool-ui";
import { buildWhatsAppLink, whatsAppNote } from "@/lib/link-builders";

const FAQS = [{"q": "Do I need WhatsApp Business?", "a": "No — wa.me works with any WhatsApp account, personal or Business."}, {"q": "Why isn't the link working?", "a": "The number must include the country code and drop the leading 0 of the local number, so +44 (0)7700 900123 becomes 447700900123. This tool does that for you; if the link still fails, check that the number is registered on WhatsApp."}, {"q": "Can I add multiple lines to the message?", "a": "Yes — newlines are encoded as `%0A` automatically by the URL encoder."}, {"q": "Is there a character limit on the message?", "a": "There is no documented limit, but keep it short so the link stays reliable across apps."}, {"q": "Can I track clicks?", "a": "Wrap the wa.me URL behind a short-link generator or UTM-tagged redirect."}];
const STEPS = ["Enter your full phone number (country code + number, digits only).", "Type the message you want pre-filled when customers tap.", "Copy the wa.me link.", "Add it to your website, Instagram bio, email signature or QR code."];
const TITLE = "WhatsApp Link Generator — Free wa.me Click-to-Chat Link";
const DESC = "Create a wa.me WhatsApp link with a prefilled message. Works on iPhone, Android and desktop, with no need to save the number. Free, no signup.";

export const Route = createFileRoute("/whatsapp-link-generator")({
  head: () => buildHead({
    title: TITLE, description: DESC, path: "/whatsapp-link-generator",
    name: "WhatsApp Link Generator", faqs: FAQS,
    breadcrumbs: [{ name: "Link Generator", item: "/" }, { name: "WhatsApp Link Generator", item: "/whatsapp-link-generator" }],
  }),
  component: Page,
});

function Page() {
  return (
    <ToolLayout>
      <Breadcrumbs trail={[{ label: "Link Generator", to: "/" }, { label: "WhatsApp Link Generator" }]} />
      <ToolHero h1={"WhatsApp Click-to-Chat Link Generator"} intro={"Build a wa.me click-to-chat link with a prefilled message. Customers tap the link and your message is pre-typed — no contact save required."} />

      <ToolForm
        fields={[
          { name: "phone", label: "Phone number", type: "tel", placeholder: "+44 7700 900123", hint: "Any format works: +44 (0)7700 900123, 0044 7700 900123 or 07700 900123 with a default country code." },
          { name: "cc", label: "Default country code (only for numbers without + or 00)", type: "text", placeholder: "44" },
          { name: "msg", label: "Pre-filled message (optional)", type: "textarea", placeholder: "Hi! I'd like to know more about…" },
        ]}
        build={(v) => buildWhatsAppLink(v.phone || "", v.msg, v.cc)}
        notes={(v, out) => whatsAppNote(v.phone || "", out)}
      />

      <HowToUse heading={"How to use the whatsapp link generator"} steps={STEPS} />

      <AeoBlock
        question={"How do I create a WhatsApp click-to-chat link?"}
        answer={"Use the format `https://wa.me/<countrycode+number>?text=<urlencoded message>`. The phone number must be digits only with the country code; the message must be URL-encoded."}
       
      />


      <WorkedExample intro={"A Chicago bakery wants order enquiries to land in WhatsApp with the order form already typed out."} rows={[{"input": "Phone +1 (555) 123-4567, no message", "output": "https://wa.me/15551234567"}, {"input": "Phone +44 7700 900123, message \"Hi, is the sourdough available today?\"", "output": "https://wa.me/447700900123?text=Hi%2C%20is%20the%20sourdough%20available%20today%3F"}, {"input": "Message with two lines (order + pickup time)", "output": "\u2026?text=Order%3A%202%20loaves%0APickup%3A%204pm"}]} note={"Line breaks become %0A, so a multi-line order template arrives formatted in the chat."} />

      <Pitfalls items={[{"problem": "Leaving the + or leading zeros in the number", "fix": "wa.me accepts digits only. +44 (0)7700 900123 must be sent as 447700900123 \u2014 the national trunk zero is dropped."}, {"problem": "Using api.whatsapp.com links in Instagram bios", "fix": "Some in-app browsers block the api subdomain. wa.me redirects cleanly on both iOS and Android."}, {"problem": "Very long prefilled messages", "fix": "WhatsApp does not publish a hard limit, but long URLs are fragile in some apps and browsers. Keep the template short and let the customer add detail."}, {"problem": "Expecting the message to send itself", "fix": "WhatsApp only pre-types the text. The customer still taps send, which is why a question works better than a statement."}]} />

      <FaqSection items={FAQS} heading={"FAQ"} />



    </ToolLayout>
  );
}
