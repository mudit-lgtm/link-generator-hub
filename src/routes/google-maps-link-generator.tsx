import { createFileRoute } from "@tanstack/react-router";

import { ToolLayout } from "@/components/ToolLayout";
import { buildMapsLink } from "@/lib/link-builders";
import {
  ToolHero, ToolCard, Field, inputCls, OutputBlock, HowToUse, FaqSection,
  WorkedExample, Pitfalls, Breadcrumbs, buildHead, AeoBlock, ToolForm,
} from "@/components/tool-ui";

const FAQS = [{"q": "Can I use latitude and longitude?", "a": "Yes — paste `lat,lng` as the query. Maps treats the comma value as coordinates."}, {"q": "Does the link work on iOS?", "a": "Yes — iPhones open Google Maps if installed or fall back to Apple Maps via the URL."}, {"q": "How do I link to a specific Place ID?", "a": "Choose Specific place and add the Place ID. The link is https://www.google.com/maps/search/?api=1&query=NAME&query_place_id=PLACE_ID, the documented format."}, {"q": "Can I add a starting point?", "a": "Yes. Choose Directions and fill in the starting point. Leave it blank to start from the visitor's current location."}, {"q": "Is there a character limit?", "a": "URLs over ~2,000 chars may truncate in SMS — shorten the result for messaging."}];
const STEPS = ["Choose a link type, then enter an address, place name or lat,lng coordinates.", "For directions, add a starting point and travel mode if you want them.", "Copy the URL.", "Add it to your site, email or QR code."];
const TITLE = "Google Maps Link Generator — Place & Directions Links";
const DESC = "Create Google Maps links for a place, address or coordinates, or a directions link with travel mode. Free, works on web and mobile.";

export const Route = createFileRoute("/google-maps-link-generator")({
  head: () => buildHead({
    title: TITLE, description: DESC, path: "/google-maps-link-generator",
    name: "Google Maps Link Generator", faqs: FAQS,
    breadcrumbs: [{ name: "Link Generator", item: "/" }, { name: "Google Maps Link Generator", item: "/google-maps-link-generator" }],
  }),
  component: Page,
});

function Page() {
  return (
    <ToolLayout>
      <Breadcrumbs trail={[{ label: "Link Generator", to: "/" }, { label: "Google Maps Link Generator" }]} />
      <ToolHero h1={"Google Maps Directions Link Generator"} intro={"Generate a Google Maps link for any address, lat/lng or place — with optional travel mode for directions."} />

      <ToolForm
        fields={[
          { name: "kind", label: "Link type", type: "select", default: "search", options: [
            { value: "search", label: "Show a place or pin" }, { value: "directions", label: "Directions" },
            { value: "placeid", label: "Specific place (with Place ID)" }, { value: "embed", label: "Embed code for a web page" },
          ] },
          { name: "q", label: "Address, place name or lat,lng", type: "text", placeholder: "1600 Amphitheatre Pkwy, Mountain View, CA" },
          { name: "origin", label: "Starting point (blank = visitor's location)", type: "text", placeholder: "Union Square, San Francisco" },
          { name: "mode", label: "Travel mode", type: "select", default: "", options: [{ value: "", label: "Visitor's last-used mode" }, { value: "driving", label: "Driving" }, { value: "walking", label: "Walking" }, { value: "bicycling", label: "Bicycling" }, { value: "transit", label: "Transit" }] },
          { name: "pid", label: "Place ID", type: "text", placeholder: "ChIJj61dQgK6j4AR4GeTYWZsKWw" },
        ]}
        showIf={{ origin: (v) => v.kind === "directions", mode: (v) => v.kind === "directions", pid: (v) => v.kind === "placeid" }}
        build={(v) => buildMapsLink({ kind: v.kind, q: v.q, origin: v.origin, mode: v.mode, placeId: v.pid }).url}
        notes={(v) => buildMapsLink({ kind: v.kind, q: v.q, origin: v.origin, mode: v.mode, placeId: v.pid }).note}
        multiline={false}
      />

      <HowToUse heading={"How to use the google maps link generator"} steps={STEPS} />

      <AeoBlock
        question={"What's the URL format for a Google Maps link?"}
        answer={"Use `https://www.google.com/maps/search/?api=1&query=<address>` to show a place, or `https://www.google.com/maps/dir/?api=1&destination=<address>&travelmode=driving` for turn-by-turn directions."}
       
      />


      <WorkedExample intro={"A venue page that opens turn-by-turn directions rather than a search results list."} rows={[{"input": "Address 1600 Amphitheatre Pkwy, Mountain View CA", "output": "https://www.google.com/maps/search/?api=1&query=1600%20Amphitheatre%20Pkwy%2C%20Mountain%20View%20CA"}, {"input": "Same address, directions mode", "output": "https://www.google.com/maps/dir/?api=1&destination=1600%20Amphitheatre%20Pkwy&travelmode=driving"}, {"input": "Coordinates 37.4220,-122.0841", "output": "https://www.google.com/maps/search/?api=1&query=37.4220%2C-122.0841 (exact pin)"}]} note={"Coordinates beat addresses for venues in retail parks or new developments, where geocoding often drops the pin at the wrong entrance."} />

      <Pitfalls items={[{"problem": "Copying the long URL from the browser bar", "fix": "Those contain session data and can stop resolving. The api=1 format is the documented, stable one."}, {"problem": "Not setting travelmode", "fix": "Maps defaults to the user's last mode, which may be transit when your visitors drive."}, {"problem": "Embedding an address with a suite number", "fix": "Suite numbers confuse geocoding. Put the street address in the link and the suite in the page text."}, {"problem": "Assuming the app opens on iPhone", "fix": "Without Google Maps installed the link falls back to the browser, which is fine \u2014 but do not label the button \"open in app\"."}]} />

      <FaqSection items={FAQS} heading={"FAQ"} />



    </ToolLayout>
  );
}
