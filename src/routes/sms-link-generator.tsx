import { createFileRoute } from "@tanstack/react-router";
import { ToolForm } from "@/components/tool-ui";
import { ToolPage, toolHead, type ToolPageConfig } from "@/components/tool-page";

const c: ToolPageConfig = {
  path: "/sms-link-generator",
  name: "SMS & Phone Call Link Generator",
  title: "SMS & Phone Call Link Generator — sms:, tel:, FaceTime",
  description: "Generate click-to-text sms: links with a prefilled message, click-to-call tel: links with extensions, and FaceTime links. Includes copy-ready HTML. Free tool.",
  h1: "SMS & Phone Call Link Generator",
  intro: "Make a link that opens the messaging app with a prefilled text, starts a phone call, or starts a FaceTime call. Output as a bare URI or as a ready-to-paste HTML link.",
  steps: ["Pick text, call or FaceTime.", "Enter the number in international format, for example +15555550123.", "Add the message or extension if needed, then copy the link or the HTML."],
  aeo: {
    question: "How do I make a clickable phone number or text link?",
    answer: "Use tel:+15555550123 for a call and sms:+15555550123?body=Hello for a text with a prefilled message. Put the number in international format with no spaces, and percent-encode the message.",
  },
  example: {
    intro: "From the same number, +1 (555) 555-0123:",
    rows: [
      { input: "Text with message \"Hi, I'd like a quote\"", output: "sms:+15555550123?body=Hi%2C%20I'd%20like%20a%20quote" },
      { input: "Call with extension 204", output: "tel:+15555550123,204" },
      { input: "FaceTime video", output: "facetime:+15555550123" },
    ],
  },
  pitfalls: [
    { problem: "Leaving spaces, dashes or brackets in the number", fix: "Keep only the + and digits. The generator strips the rest." },
    { problem: "Using sms: links on desktop-only pages", fix: "Desktop browsers often have no handler for sms: or tel:. Show the number as text as well." },
    { problem: "Very long prefilled messages", fix: "Keep texts short. Some devices truncate the body or ask the user to split it." },
  ],
  faqs: [
    { q: "Does the sms: body parameter work on both iPhone and Android?", a: "Yes. sms:NUMBER?body=TEXT is supported on current iOS and Android. Very old iOS versions needed &body= instead." },
    { q: "How do I add an extension to a tel: link?", a: "Add a comma after the number followed by the extension, for example tel:+15555550123,204. The comma is a short pause before dialing it." },
    { q: "Which devices support FaceTime links?", a: "facetime: and facetime-audio: open on Apple devices. Other devices will show nothing, so offer a tel: link too." },
  ],
};

export const Route = createFileRoute("/sms-link-generator")({
  head: () => toolHead(c),
  component: Page,
});

function Page() {
  return (
    <ToolPage c={c}>
      <ToolForm
        fields={[
          { name: "kind", label: "Link type", type: "select", default: "sms", options: [
            { value: "sms", label: "Text message (sms:)" }, { value: "tel", label: "Phone call (tel:)" },
            { value: "facetime", label: "FaceTime video" }, { value: "facetime-audio", label: "FaceTime audio" },
          ] },
          { name: "phone", label: "Phone number (international format)", type: "tel", placeholder: "+15555550123" },
          { name: "body", label: "Prefilled message (text only)", type: "textarea", placeholder: "Hi, I'd like a quote" },
          { name: "ext", label: "Extension (call only)", type: "text", placeholder: "204" },
          { name: "label", label: "Link text (for the HTML version)", type: "text", default: "Contact us" },
          { name: "html", label: "Output as HTML link", type: "checkbox" },
        ]}
        build={(v) => {
          const p = String(v.phone || "").replace(/[^+0-9]/g, "");
          if (!p) return "";
          let href = "";
          if (v.kind === "tel") href = `tel:${p}${v.ext ? `,${String(v.ext).replace(/\D/g, "")}` : ""}`;
          else if (v.kind === "sms") href = `sms:${p}${v.body ? `?body=${encodeURIComponent(String(v.body))}` : ""}`;
          else href = `${v.kind}:${p}`;
          return v.html ? `<a href="${href}">${String(v.label || "Contact us").replace(/</g, "&lt;")}</a>` : href;
        }}
      />
    </ToolPage>
  );
}
