import { createFileRoute } from "@tanstack/react-router";
import { ToolForm } from "@/components/tool-ui";
import { ToolPage, toolHead, type ToolPageConfig } from "@/components/tool-page";

const clean = (s: unknown) => String(s ?? "").trim().replace(/^@/, "").replace(/^https?:\/\/[^/]+\//, "").replace(/\/+$/, "");

const c: ToolPageConfig = {
  path: "/social-profile-link-generator",
  name: "Social Profile Link Generator",
  title: "Social Profile Link Generator — Instagram, TikTok, Telegram",
  description: "Build clean profile, DM and invite links for Instagram, TikTok, Telegram, LinkedIn, Discord and Spotify from a username or ID. Free, in your browser.",
  h1: "Social Profile Link Generator",
  intro: "Type a username or ID and get the canonical link for Instagram, TikTok, Telegram, LinkedIn, Discord or Spotify — including Instagram DM links and Telegram bot start links.",
  steps: ["Pick the platform and link type.", "Enter the username (without @) or the ID or invite code.", "Copy the link into your bio, email signature, QR code or ad."],
  aeo: {
    question: "What is the URL format for a social media profile link?",
    answer: "Most profiles follow platform.com/username: instagram.com/name, tiktok.com/@name, t.me/name, linkedin.com/in/name. Discord invites use discord.gg/code and Spotify uses open.spotify.com/type/ID.",
  },
  example: {
    intro: "The same input, cleaned up for each platform:",
    rows: [
      { input: "Instagram profile — @acme.studio", output: "https://www.instagram.com/acme.studio/" },
      { input: "Instagram DM — acme.studio", output: "https://ig.me/m/acme.studio" },
      { input: "TikTok profile — @acme", output: "https://www.tiktok.com/@acme" },
      { input: "Spotify track — spotify:track:3n3Ppam7vgaVa1iaRUc9Lp", output: "https://open.spotify.com/track/3n3Ppam7vgaVa1iaRUc9Lp" },
    ],
    note: "The generator also accepts a full URL and strips it back to the username or ID.",
  },
  pitfalls: [
    { problem: "Including the @ in the username", fix: "Instagram, Telegram and LinkedIn paths do not use @. Only TikTok keeps it, and the generator adds it for you." },
    { problem: "Linking to a username you may rename", fix: "Renaming an account breaks every old link. Telegram and Discord invite codes can also be revoked, so test the link after generating it." },
    { problem: "Using a Spotify share link with tracking parameters", fix: "Share links carry ?si= parameters. The generator outputs the clean link without them." },
  ],
  faqs: [
    { q: "What is an Instagram DM link?", a: "ig.me/m/username opens a direct message thread with that account in the Instagram app, which makes it useful for bios and ads." },
    { q: "Can I link to a TikTok video with this tool?", a: "Yes, choose TikTok video and enter the numeric video ID and the username. The ID is the long number at the end of the video URL." },
    { q: "Does the link work if the app is not installed?", a: "Yes. Each link is a normal https URL that opens the app when it is installed and the website otherwise." },
  ],
};

export const Route = createFileRoute("/social-profile-link-generator")({
  head: () => toolHead(c),
  component: Page,
});

const OPTIONS = [
  { value: "ig", label: "Instagram profile" },
  { value: "igdm", label: "Instagram direct message" },
  { value: "tt", label: "TikTok profile" },
  { value: "ttv", label: "TikTok video (username + ID below)" },
  { value: "tg", label: "Telegram channel, group or user" },
  { value: "tgbot", label: "Telegram bot (start link)" },
  { value: "lin", label: "LinkedIn personal profile" },
  { value: "lic", label: "LinkedIn company page" },
  { value: "dc", label: "Discord invite" },
  { value: "sp-track", label: "Spotify track" },
  { value: "sp-album", label: "Spotify album" },
  { value: "sp-playlist", label: "Spotify playlist" },
  { value: "sp-artist", label: "Spotify artist" },
];

function Page() {
  return (
    <ToolPage c={c}>
      <ToolForm
        fields={[
          { name: "kind", label: "Platform and link type", type: "select", options: OPTIONS, default: "ig" },
          { name: "value", label: "Username, invite code or ID", type: "text", placeholder: "acme.studio" },
          { name: "vid", label: "TikTok video ID (only for TikTok video)", type: "text", placeholder: "7234567890123456789" },
        ]}
        build={(v) => {
          const kind = String(v.kind);
          let x = clean(v.value);
          if (!x) return "";
          if (kind.startsWith("sp-")) {
            x = String(v.value).trim().split("?")[0].split(/[:/]/).filter(Boolean).pop() || "";
            return `https://open.spotify.com/${kind.slice(3)}/${x}`;
          }
          if (kind === "ig") return `https://www.instagram.com/${x.replace(/^.*instagram\.com\//, "")}/`;
          if (kind === "igdm") return `https://ig.me/m/${x}`;
          if (kind === "tt") return `https://www.tiktok.com/@${x.replace(/^@/, "")}`;
          if (kind === "ttv") return v.vid ? `https://www.tiktok.com/@${x}/video/${String(v.vid).replace(/\D/g, "")}` : "";
          if (kind === "tg") return `https://t.me/${x.replace(/^t\.me\//, "")}`;
          if (kind === "tgbot") return `https://t.me/${x.replace(/^t\.me\//, "")}?start`;
          if (kind === "lin") return `https://www.linkedin.com/in/${x.replace(/^.*\/in\//, "")}/`;
          if (kind === "lic") return `https://www.linkedin.com/company/${x.replace(/^.*\/company\//, "")}/`;
          return `https://discord.gg/${x.replace(/^.*discord\.gg\//, "")}`;
        }}
      />
    </ToolPage>
  );
}
