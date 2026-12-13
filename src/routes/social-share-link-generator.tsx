import { createFileRoute } from "@tanstack/react-router";
import { ToolForm } from "@/components/tool-ui";
import { ToolPage, toolHead, type ToolPageConfig } from "@/components/tool-page";

const c: ToolPageConfig = {
  path: "/social-share-link-generator",
  name: "Social Share Link Generator",
  title: "Social Share Link Generator — Facebook, X, LinkedIn, Reddit",
  description: "Create share links for Facebook, X (Twitter), LinkedIn, Reddit, Pinterest, Telegram and WhatsApp that open with your URL and text prefilled. Free tool.",
  h1: "Social Share Link Generator",
  intro: "Build a share URL for Facebook, X, LinkedIn, Reddit, Pinterest, Telegram or WhatsApp. Visitors who click it land on the platform's share screen with your page and text already filled in.",
  steps: ["Choose the network.", "Paste the page URL and, where supported, add the post text, hashtags, or image URL.", "Copy the link and use it behind a share button or in an email."],
  aeo: {
    question: "How do I make a share link for a web page?",
    answer: "Each network has a share endpoint that takes your URL as a parameter, for example facebook.com/sharer/sharer.php?u=URL or x.com/intent/post?url=URL. The URL must be percent-encoded, which this tool does for you.",
  },
  example: {
    intro: "Sharing https://example.com/guide?ref=a&b=1 with the text \"Worth a read\":",
    rows: [
      { input: "Facebook", output: "https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fexample.com%2Fguide%3Fref%3Da%26b%3D1" },
      { input: "X", output: "https://x.com/intent/post?url=https%3A%2F%2Fexample.com%2Fguide%3Fref%3Da%26b%3D1&text=Worth%20a%20read" },
    ],
    note: "Without encoding, the & in the page URL would be read as the start of a new parameter and the shared link would be cut short.",
  },
  pitfalls: [
    { problem: "Not encoding the page URL", fix: "Characters like & ? and # inside the shared URL must be percent-encoded or the network truncates it." },
    { problem: "Expecting Facebook to use your text", fix: "Facebook ignores any prefilled text and builds the post from the page's Open Graph tags, so set og:title and og:image on the page." },
    { problem: "Pinterest link without an image", fix: "Pinterest requires a media (image) URL. Without it the pin dialog cannot open." },
  ],
  faqs: [
    { q: "Do these links need an API key or app?", a: "No. They are public share endpoints and open in any browser." },
    { q: "Should I use twitter.com or x.com?", a: "Both resolve to the same share screen. The generator uses x.com/intent/post." },
    { q: "Can I add tracking to the shared URL?", a: "Yes. Tag the page URL first with the UTM link generator, then paste the tagged URL here." },
  ],
};

export const Route = createFileRoute("/social-share-link-generator")({
  head: () => toolHead(c),
  component: Page,
});

function Page() {
  const e = encodeURIComponent;
  return (
    <ToolPage c={c}>
      <ToolForm
        fields={[
          { name: "net", label: "Network", type: "select", default: "facebook", options: [
            { value: "facebook", label: "Facebook" }, { value: "x", label: "X (Twitter)" }, { value: "linkedin", label: "LinkedIn" },
            { value: "reddit", label: "Reddit" }, { value: "pinterest", label: "Pinterest" }, { value: "telegram", label: "Telegram" }, { value: "whatsapp", label: "WhatsApp" },
          ] },
          { name: "u", label: "Page URL to share", type: "url", placeholder: "https://example.com/article" },
          { name: "text", label: "Post text or title (not used by Facebook or LinkedIn)", type: "text", placeholder: "Worth a read" },
          { name: "tags", label: "Hashtags for X, comma-separated (optional)", type: "text", placeholder: "seo,webdev" },
          { name: "img", label: "Image URL (Pinterest only)", type: "url", placeholder: "https://example.com/cover.jpg" },
        ]}
        build={(v) => {
          const u = String(v.u || "").trim();
          if (!u) return "";
          const t = String(v.text || "").trim();
          switch (v.net) {
            case "x": {
              const tags = String(v.tags || "").replace(/[#\s]/g, "");
              return `https://x.com/intent/post?url=${e(u)}${t ? `&text=${e(t)}` : ""}${tags ? `&hashtags=${e(tags)}` : ""}`;
            }
            case "linkedin": return `https://www.linkedin.com/sharing/share-offsite/?url=${e(u)}`;
            case "reddit": return `https://www.reddit.com/submit?url=${e(u)}${t ? `&title=${e(t)}` : ""}`;
            case "pinterest": return v.img ? `https://www.pinterest.com/pin/create/button/?url=${e(u)}&media=${e(String(v.img).trim())}${t ? `&description=${e(t)}` : ""}` : "";
            case "telegram": return `https://t.me/share/url?url=${e(u)}${t ? `&text=${e(t)}` : ""}`;
            case "whatsapp": return `https://wa.me/?text=${e(t ? `${t} ${u}` : u)}`;
            default: return `https://www.facebook.com/sharer/sharer.php?u=${e(u)}`;
          }
        }}
      />
    </ToolPage>
  );
}
