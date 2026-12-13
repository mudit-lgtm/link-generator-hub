import { createFileRoute } from "@tanstack/react-router";
import { ToolForm } from "@/components/tool-ui";
import { ToolPage, toolHead, type ToolPageConfig } from "@/components/tool-page";

const c: ToolPageConfig = {
  path: "/add-to-calendar-link-generator",
  name: "Add to Calendar Link Generator",
  title: "Add to Calendar Link Generator — Google, Outlook, Yahoo, ICS",
  description: "Create add-to-calendar links for Google Calendar, Outlook, Yahoo and downloadable .ics files from an event title, date, time and location. Free tool.",
  h1: "Add to Calendar Link Generator",
  intro: "Enter your event details once and get an add-to-calendar link for Google Calendar, Outlook.com, Yahoo Calendar or an .ics file that works with Apple Calendar and most other apps.",
  steps: ["Fill in the title and start and end time.", "Choose Google, Outlook, Yahoo or .ics.", "Copy the link into your invitation email, event page or confirmation message."],
  aeo: {
    question: "How do I create an add to calendar link?",
    answer: "Google Calendar uses calendar.google.com/calendar/render?action=TEMPLATE with text, dates, details and location parameters. Dates must be in UTC as YYYYMMDDTHHmmssZ. Outlook, Yahoo and .ics files have their own formats, which this tool builds for you.",
  },
  sections: [
    {
      h2: "Time zones",
      body: <p>Times you enter are read in your browser's time zone and converted to UTC inside the link, so guests see the event at the right local time wherever they are. Check the converted result in your own calendar before sending.</p>,
    },
  ],
  pitfalls: [
    { problem: "Entering a time without thinking about time zones", fix: "The link stores an absolute moment. Generate it from a device set to the event's time zone." },
    { problem: "Using the Google link for everyone", fix: "Apple Calendar and desktop Outlook need the .ics option. Offer both in your invites." },
    { problem: "Very long descriptions", fix: "Browsers limit URL length. Keep details short and link to the full agenda." },
  ],
  faqs: [
    { q: "Does Apple Calendar work?", a: "Yes, through the .ics option. Open the file and Apple Calendar offers to add the event." },
    { q: "Can I make an all-day event?", a: "Choose a start at 00:00 and an end at 00:00 the next day, or use your calendar app after adding the event." },
    { q: "Is the data sent anywhere?", a: "No. The link is built in your browser. It only reaches Google, Microsoft or Yahoo when someone clicks it." },
  ],
};

export const Route = createFileRoute("/add-to-calendar-link-generator")({
  head: () => toolHead(c),
  component: Page,
});

const utc = (local: string) => {
  const d = new Date(local);
  if (isNaN(d.getTime())) return null;
  return d;
};
const compact = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsEsc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

function Page() {
  const e = encodeURIComponent;
  return (
    <ToolPage c={c}>
      <ToolForm
        fields={[
          { name: "t", label: "Event title", type: "text", placeholder: "Product launch webinar" },
          { name: "start", label: "Starts", type: "datetime-local" },
          { name: "end", label: "Ends", type: "datetime-local" },
          { name: "loc", label: "Location (optional)", type: "text", placeholder: "Zoom or 1 Main St, Austin, TX" },
          { name: "det", label: "Description (optional)", type: "textarea" },
          { name: "cal", label: "Calendar", type: "select", default: "google", options: [
            { value: "google", label: "Google Calendar" }, { value: "outlook", label: "Outlook.com" }, { value: "yahoo", label: "Yahoo Calendar" }, { value: "ics", label: ".ics file (Apple, desktop Outlook)" },
          ] },
        ]}
        build={(v) => {
          const s = utc(v.start), en = utc(v.end);
          if (!v.t || !s || !en || en <= s) return "";
          const loc = String(v.loc || ""), det = String(v.det || "");
          switch (v.cal) {
            case "outlook":
              return `https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&subject=${e(v.t)}&startdt=${e(s.toISOString())}&enddt=${e(en.toISOString())}${loc ? `&location=${e(loc)}` : ""}${det ? `&body=${e(det)}` : ""}`;
            case "yahoo":
              return `https://calendar.yahoo.com/?v=60&title=${e(v.t)}&st=${compact(s)}&et=${compact(en)}${loc ? `&in_loc=${e(loc)}` : ""}${det ? `&desc=${e(det)}` : ""}`;
            case "ics": {
              const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Businestools Links//EN", "BEGIN:VEVENT",
                `UID:${compact(s)}-${Math.abs([...String(v.t)].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7))}@shortlink.businestools.online`,
                `DTSTAMP:${compact(new Date())}`, `DTSTART:${compact(s)}`, `DTEND:${compact(en)}`, `SUMMARY:${icsEsc(String(v.t))}`,
                ...(loc ? [`LOCATION:${icsEsc(loc)}`] : []), ...(det ? [`DESCRIPTION:${icsEsc(det)}`] : []), "END:VEVENT", "END:VCALENDAR"];
              return `data:text/calendar;charset=utf-8,${e(lines.join("\r\n"))}`;
            }
            default:
              return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${e(v.t)}&dates=${compact(s)}/${compact(en)}${loc ? `&location=${e(loc)}` : ""}${det ? `&details=${e(det)}` : ""}`;
          }
        }}
      />
    </ToolPage>
  );
}
