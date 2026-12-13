import { createFileRoute } from "@tanstack/react-router";
import { ToolForm } from "@/components/tool-ui";
import { buildCalendar } from "@/lib/link-builders";
import { ToolPage, toolHead, type ToolPageConfig } from "@/components/tool-page";

const c: ToolPageConfig = {
  path: "/add-to-calendar-link-generator",
  name: "Add to Calendar Link Generator",
  title: "Add to Calendar Link Generator — Google, Outlook, Yahoo, ICS",
  description: "Create add-to-calendar links for Google Calendar, Outlook, Yahoo and downloadable .ics files from an event title, date, time and location. Free tool.",
  h1: "Add to Calendar Link Generator",
  intro: "Enter your event details once and get an add-to-calendar link for Google Calendar, Outlook.com, Yahoo Calendar or an .ics file that works with Apple Calendar and most other apps.",
  steps: ["Fill in the title and the start and end time, or tick All-day event.", "Choose Google, Outlook, Yahoo or .ics.", "Copy the link into your invitation email, event page or confirmation message. For .ics, download the file and attach or link it."],
  aeo: {
    question: "How do I create an add to calendar link?",
    answer: "Google Calendar uses calendar.google.com/calendar/render?action=TEMPLATE with text, dates, details and location parameters. Dates must be in UTC as YYYYMMDDTHHmmssZ. Outlook, Yahoo and .ics files have their own formats, which this tool builds for you.",
  },
  sections: [
    {
      h2: "Time zones",
      body: <p>Times you enter are read in your browser's time zone and converted to UTC inside the link, so guests see the event at the right local time wherever they are. All-day events skip the conversion. Check the result in your own calendar before sending.</p>,
    },
  ],
  pitfalls: [
    { problem: "Entering a time without thinking about time zones", fix: "The link stores an absolute moment. Generate it from a device set to the event's time zone." },
    { problem: "Using the Google link for everyone", fix: "Apple Calendar and desktop Outlook need the .ics option. Offer both in your invites." },
    { problem: "Very long descriptions", fix: "Browsers limit URL length. Keep details short and link to the full agenda." },
  ],
  faqs: [
    { q: "Does Apple Calendar work?", a: "Yes, through the .ics option. Open the file and Apple Calendar offers to add the event." },
    { q: "Can I make an all-day event?", a: "Tick All-day event and pick the first and last day. The link then uses date-only values, so there is no time zone shift." },
    { q: "Is the data sent anywhere?", a: "No. The link is built in your browser. It only reaches Google, Microsoft or Yahoo when someone clicks it." },
  ],
};

export const Route = createFileRoute("/add-to-calendar-link-generator")({
  head: () => toolHead(c),
  component: Page,
});

function Page() {
  return (
    <ToolPage c={c}>
      <ToolForm
        fields={[
          { name: "t", label: "Event title", type: "text", placeholder: "Product launch webinar" },
          { name: "allDay", label: "All-day event", type: "checkbox" },
          { name: "start", label: "Starts", type: "datetime-local" },
          { name: "end", label: "Ends", type: "datetime-local" },
          { name: "startDay", label: "First day", type: "date" },
          { name: "endDay", label: "Last day (blank = same day)", type: "date" },
          { name: "loc", label: "Location (optional)", type: "text", placeholder: "Zoom or 1 Main St, Austin, TX" },
          { name: "det", label: "Description (optional)", type: "textarea" },
          { name: "cal", label: "Calendar", type: "select", default: "google", options: [
            { value: "google", label: "Google Calendar" }, { value: "outlook", label: "Outlook.com" }, { value: "yahoo", label: "Yahoo Calendar" }, { value: "ics", label: ".ics file (Apple, desktop Outlook)" },
          ] },
        ]}
        showIf={{ start: (v) => !v.allDay, end: (v) => !v.allDay, startDay: (v) => !!v.allDay, endDay: (v) => !!v.allDay }}
        build={(v) => buildCalendar({ title: v.t, start: v.allDay ? v.startDay : v.start, end: v.allDay ? v.endDay : v.end, allDay: v.allDay, location: v.loc, details: v.det, cal: v.cal }).url}
        notes={(v) => buildCalendar({ title: v.t, start: v.allDay ? v.startDay : v.start, end: v.allDay ? v.endDay : v.end, allDay: v.allDay, location: v.loc, details: v.det, cal: v.cal }).note}
        extra={(v, out) => v.cal === "ics" && out ? (
          <a href={`data:text/calendar;charset=utf-8,${encodeURIComponent(out)}`} download="event.ics" className="inline-block px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90">Download event.ics</a>
        ) : null}
        outputLabel="Calendar link"
      />
    </ToolPage>
  );
}
