import { createFileRoute } from "@tanstack/react-router";
import { ToolForm } from "@/components/tool-ui";
import { ToolPage, toolHead, type ToolPageConfig } from "@/components/tool-page";

const c: ToolPageConfig = {
  path: "/app-store-link-generator",
  name: "App Store & Google Play Link Generator",
  title: "App Store & Google Play Link Generator — Free Tool",
  description: "Build apps.apple.com and play.google.com links from an app ID or package name, with country, language and UTM referrer. Free tool, no signup.",
  h1: "App Store & Google Play Link Generator",
  intro: "Create the canonical download link for an iOS or Android app. Add a country code for the Apple App Store or a UTM referrer for Google Play to see which campaign drives installs.",
  steps: ["Choose Apple App Store or Google Play.", "Enter the numeric app ID (Apple) or the package name (Google).", "Optionally add the country, language or campaign, then copy the link."],
  aeo: {
    question: "How do I find the link to my app in the App Store or Google Play?",
    answer: "Apple links use apps.apple.com/COUNTRY/app/NAME/idNUMBER, and the number is your app ID. Google Play links use play.google.com/store/apps/details?id=PACKAGE_NAME, such as com.example.app.",
  },
  example: {
    intro: "From the same app on each store:",
    rows: [
      { input: "Apple — id 389801252, country us, slug instagram", output: "https://apps.apple.com/us/app/instagram/id389801252" },
      { input: "Google Play — com.instagram.android, utm_source=newsletter", output: "https://play.google.com/store/apps/details?id=com.instagram.android&referrer=utm_source%3Dnewsletter" },
    ],
  },
  pitfalls: [
    { problem: "Hardcoding one country in an Apple link", fix: "If the app is not available in that storefront, users see an error. Omit the country to let Apple choose, or use the most common one." },
    { problem: "Putting UTM parameters directly on a Play Store link", fix: "Google Play reads campaign data from the referrer parameter, with the UTM string encoded inside it." },
    { problem: "Using a link where the app is not yet live", fix: "Test the final link on an iPhone and an Android phone." },
  ],
  faqs: [
    { q: "Where do I find my Apple app ID?", a: "In App Store Connect under App Information as Apple ID, or in the number after id in any existing App Store link." },
    { q: "Where do I find my Android package name?", a: "In the Play Console, or in the id= value of any existing Play Store link." },
    { q: "Is there a deep link feature?", a: "These are store links. Deep links into specific screens of an app need app-specific URL schemes or universal links set up by the app developer." },
  ],
};

export const Route = createFileRoute("/app-store-link-generator")({
  head: () => toolHead(c),
  component: Page,
});

function Page() {
  return (
    <ToolPage c={c}>
      <ToolForm
        fields={[
          { name: "store", label: "Store", type: "select", default: "apple", options: [{ value: "apple", label: "Apple App Store" }, { value: "google", label: "Google Play" }] },
          { name: "id", label: "Apple app ID or Android package name", type: "text", placeholder: "389801252 or com.example.app" },
          { name: "country", label: "Country code (Apple only)", type: "text", placeholder: "us", default: "us" },
          { name: "slug", label: "App name slug (Apple only, optional)", type: "text", placeholder: "my-app" },
          { name: "hl", label: "Language (Google Play only, optional)", type: "text", placeholder: "en" },
          { name: "utm", label: "Campaign / referrer (Google Play only, optional)", type: "text", placeholder: "utm_source=newsletter&utm_medium=email" },
        ]}
        build={(v) => {
          const id = String(v.id || "").trim();
          if (!id) return "";
          if (v.store === "google") {
            const q = new URLSearchParams({ id });
            if (v.hl) q.set("hl", String(v.hl).trim());
            if (v.utm) q.set("referrer", String(v.utm).trim());
            return `https://play.google.com/store/apps/details?${q.toString()}`;
          }
          const num = id.replace(/\D/g, "");
          if (!num) return "";
          const cc = String(v.country || "").trim().toLowerCase();
          const slug = String(v.slug || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
          return `https://apps.apple.com/${cc ? `${cc}/` : ""}${slug ? `app/${slug}/` : "app/"}id${num}`;
        }}
      />
    </ToolPage>
  );
}
