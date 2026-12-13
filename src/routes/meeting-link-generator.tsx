import { createFileRoute } from "@tanstack/react-router";
import { ToolForm } from "@/components/tool-ui";
import { ToolPage, toolHead, type ToolPageConfig } from "@/components/tool-page";

const c: ToolPageConfig = {
  path: "/meeting-link-generator",
  name: "Meeting & Booking Link Generator",
  title: "Meeting Link Generator — Zoom, Meet, Teams, Calendly",
  description: "Build Zoom join links with passcode, Google Meet links, a Microsoft Teams schedule-meeting link and Calendly booking links with UTM tags. Free, no signup.",
  h1: "Meeting & Booking Link Generator",
  intro: "Create a shareable join or booking link for Zoom, Google Meet, Microsoft Teams or Calendly. Zoom links can embed the passcode so guests join in one click.",
  steps: ["Choose the service.", "Enter the meeting ID, Meet code or Calendly handle.", "Copy the link into an invite, email or website button."],
  aeo: {
    question: "How do I create a Zoom link from a meeting ID?",
    answer: "Use https://zoom.us/j/MEETING_ID and append ?pwd=PASSCODE_HASH if the meeting has a passcode. Remove spaces from the ID first. Copy the pwd value from the invite link Zoom gives you, because it is an encoded hash, not the plain passcode.",
  },
  example: {
    intro: "Examples of the output for each service:",
    rows: [
      { input: "Zoom — 123 4567 8901", output: "https://zoom.us/j/12345678901" },
      { input: "Google Meet — blank code", output: "https://meet.google.com/new" },
      { input: "Teams — subject \"Weekly sync\"", output: "https://teams.microsoft.com/l/meeting/new?subject=Weekly%20sync" },
      { input: "Calendly — acme / 30min / source newsletter", output: "https://calendly.com/acme/30min?utm_source=newsletter" },
    ],
  },
  pitfalls: [
    { problem: "Putting the plain passcode in a Zoom pwd parameter", fix: "The pwd value in invite links is an encoded hash. Copy it from Zoom's own invite link rather than typing the passcode." },
    { problem: "Sharing a Meet code for a meeting that has not started", fix: "Meet codes only work for scheduled or active meetings. Use the meet.google.com/new option to start an instant meeting." },
    { problem: "Expecting a Teams link without opening Teams", fix: "Teams join URLs are issued by Teams when a meeting is created. The link here opens Teams' new-meeting form, it does not create the meeting itself." },
  ],
  faqs: [
    { q: "Can this create a real Zoom or Teams meeting?", a: "No. It formats links for meetings that exist or opens the creation screen. Creating a meeting requires signing in to the service." },
    { q: "Does meet.google.com/new work for everyone?", a: "It starts an instant meeting for the signed-in Google account. Guests need the final meeting URL that appears after it starts." },
    { q: "How do I track bookings by channel?", a: "Add a UTM source to the Calendly link, then check the source in Calendly's analytics or your own analytics." },
  ],
};

export const Route = createFileRoute("/meeting-link-generator")({
  head: () => toolHead(c),
  component: Page,
});

function Page() {
  return (
    <ToolPage c={c}>
      <ToolForm
        fields={[
          { name: "svc", label: "Service", type: "select", default: "zoom", options: [
            { value: "zoom", label: "Zoom meeting" }, { value: "meet", label: "Google Meet" }, { value: "teams", label: "Microsoft Teams (new meeting)" }, { value: "calendly", label: "Calendly booking page" },
          ] },
          { name: "a", label: "Zoom ID / Meet code / Teams subject / Calendly handle", type: "text", placeholder: "123 4567 8901" },
          { name: "b", label: "Zoom pwd hash / Calendly event slug (optional)", type: "text", placeholder: "30min" },
          { name: "utm", label: "Calendly utm_source (optional)", type: "text", placeholder: "newsletter" },
        ]}
        build={(v) => {
          const a = String(v.a || "").trim();
          const b = String(v.b || "").trim();
          switch (v.svc) {
            case "meet": return a ? `https://meet.google.com/${a.replace(/^.*meet\.google\.com\//, "")}` : "https://meet.google.com/new";
            case "teams": return `https://teams.microsoft.com/l/meeting/new${a ? `?subject=${encodeURIComponent(a)}` : ""}`;
            case "calendly": {
              if (!a) return "";
              const h = a.replace(/^@/, "").replace(/^.*calendly\.com\//, "");
              return `https://calendly.com/${h}${b ? `/${b}` : ""}${v.utm ? `?utm_source=${encodeURIComponent(String(v.utm))}` : ""}`;
            }
            default: {
              const id = a.replace(/\D/g, "");
              return id ? `https://zoom.us/j/${id}${b ? `?pwd=${encodeURIComponent(b)}` : ""}` : "";
            }
          }
        }}
      />
    </ToolPage>
  );
}
