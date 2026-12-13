/** Single source of truth for every indexable tool page: nav, footer, hub, related links and sitemap. */
export type ToolGroup = "messaging" | "social" | "marketing" | "meetings" | "files";

export type Tool = {
  to: string;
  label: string;
  short: string;
  icon: string;
  blurb: string;
  group: ToolGroup;
  primary: string;
  accent?: string;
};

export const GROUPS: { id: ToolGroup; title: string; blurb: string }[] = [
  { id: "messaging", title: "Messaging & Contact Links", blurb: "Open a chat, email, call or text with one tap." },
  { id: "social", title: "Social & Sharing Links", blurb: "Profile, share and video links for social platforms." },
  { id: "marketing", title: "Marketing & Tracking Links", blurb: "Campaign tracking, short links, QR codes and review links." },
  { id: "meetings", title: "Meetings, Maps & Payments", blurb: "Calendar invites, meeting joins, directions and payment requests." },
  { id: "files", title: "Files, Embeds & Apps", blurb: "Direct download links, embed code, HTML links and app store URLs." },
];

export const TOOLS: Tool[] = [
  { to: "/whatsapp-link-generator", label: "WhatsApp Link Generator", short: "WhatsApp", icon: "💬", group: "messaging", primary: "whatsapp link generator",
    blurb: "wa.me click-to-chat link with a prefilled message.", accent: "from-green-400 to-emerald-500" },
  { to: "/mailto-link-generator", label: "Mailto Link Generator", short: "Mailto & Gmail", icon: "✉️", group: "messaging", primary: "mailto link generator",
    blurb: "Email link with subject, body, CC and BCC, plus a Gmail compose version.", accent: "from-sky-400 to-blue-500" },
  { to: "/sms-link-generator", label: "SMS & Phone Call Link Generator", short: "SMS & Call", icon: "📞", group: "messaging", primary: "sms link generator",
    blurb: "sms:, tel: and FaceTime links for click-to-text and click-to-call.", accent: "from-emerald-400 to-teal-600" },
  { to: "/email-signature-link-generator", label: "Email Signature Generator", short: "Email Signature", icon: "✍️", group: "messaging", primary: "email signature link generator",
    blurb: "Copy-paste HTML signature with linked email, phone and website.", accent: "from-violet-500 to-purple-700" },
  { to: "/social-profile-link-generator", label: "Social Profile Link Generator", short: "Social Profiles", icon: "👤", group: "social", primary: "social media link generator",
    blurb: "Instagram, TikTok, Telegram, LinkedIn, Discord and Spotify links.", accent: "from-fuchsia-500 to-pink-600" },
  { to: "/social-share-link-generator", label: "Social Share Link Generator", short: "Share Links", icon: "🔁", group: "social", primary: "social share link generator",
    blurb: "Share URLs for Facebook, X, LinkedIn, Reddit, Pinterest and Telegram.", accent: "from-blue-600 to-indigo-700" },
  { to: "/youtube-link-generator", label: "YouTube Link Generator", short: "YouTube", icon: "▶️", group: "social", primary: "youtube link generator",
    blurb: "Timestamped, autoplay and subscribe-confirmation YouTube links.", accent: "from-red-500 to-rose-500" },
  { to: "/utm-link-generator", label: "UTM Link Generator", short: "UTM Builder", icon: "📊", group: "marketing", primary: "utm link generator",
    blurb: "Campaign URLs with utm_source, medium, campaign, term and content.", accent: "from-violet-400 to-indigo-500" },
  { to: "/short-link-generator", label: "Short Link Generator", short: "Short Link", icon: "✂️", group: "marketing", primary: "short link generator",
    blurb: "Shorten any URL with the free is.gd service.", accent: "from-cyan-400 to-sky-500" },
  { to: "/qr-code-link-generator", label: "QR Code Link Generator", short: "QR Code", icon: "▦", group: "marketing", primary: "qr code link generator",
    blurb: "Turn any link into a downloadable QR code PNG, generated in your browser.", accent: "from-slate-700 to-slate-900" },
  { to: "/affiliate-link-generator", label: "Affiliate & Referral Link Generator", short: "Affiliate & Referral", icon: "🛒", group: "marketing", primary: "affiliate link generator",
    blurb: "Add an Amazon tag, sub-ID or referral code to any URL.", accent: "from-orange-400 to-rose-500" },
  { to: "/google-review-link-generator", label: "Google Review Link Generator", short: "Google Review", icon: "⭐", group: "marketing", primary: "google review link generator",
    blurb: "Direct link that opens the review box for your Google Business Profile.", accent: "from-yellow-400 to-amber-500" },
  { to: "/slug-generator", label: "SEO URL Slug Generator", short: "URL Slug", icon: "🔡", group: "marketing", primary: "slug generator",
    blurb: "Turn any title into a clean, lowercase, hyphenated URL slug.", accent: "from-teal-400 to-cyan-500" },
  { to: "/meeting-link-generator", label: "Meeting & Booking Link Generator", short: "Meeting Links", icon: "🎥", group: "meetings", primary: "meeting link generator",
    blurb: "Zoom, Google Meet, Microsoft Teams and Calendly links.", accent: "from-blue-400 to-sky-600" },
  { to: "/add-to-calendar-link-generator", label: "Add to Calendar Link Generator", short: "Add to Calendar", icon: "📅", group: "meetings", primary: "add to calendar link generator",
    blurb: "Google Calendar, Outlook, Yahoo and .ics event links.", accent: "from-purple-400 to-fuchsia-500" },
  { to: "/google-maps-link-generator", label: "Google Maps Link Generator", short: "Google Maps", icon: "📍", group: "meetings", primary: "google maps link generator",
    blurb: "Place and directions links from an address or coordinates.", accent: "from-rose-400 to-red-500" },
  { to: "/payment-link-generator", label: "Payment Link Generator", short: "Payment Link", icon: "💳", group: "meetings", primary: "payment link generator",
    blurb: "PayPal.Me, Venmo, Cash App and UPI payment request links.", accent: "from-emerald-500 to-teal-600" },
  { to: "/google-drive-direct-link-generator", label: "Google Drive Direct Link Generator", short: "Drive Direct Link", icon: "📁", group: "files", primary: "google drive direct link generator",
    blurb: "Convert a Drive share link into a direct download link.", accent: "from-yellow-400 to-amber-600" },
  { to: "/direct-download-link-generator", label: "Direct Download Link Generator", short: "Direct Download", icon: "⬇️", group: "files", primary: "direct download link generator",
    blurb: "Dropbox, OneDrive and Drive direct links plus image, audio, video and PDF embed code.", accent: "from-emerald-500 to-green-700" },
  { to: "/html-link-generator", label: "HTML Link Generator", short: "HTML Link", icon: "</>", group: "files", primary: "html link generator",
    blurb: "HTML, Markdown and BBCode links, plus #anchor jump links.", accent: "from-sky-500 to-indigo-600" },
  { to: "/iframe-embed-link-generator", label: "Iframe Embed Generator", short: "Iframe Embed", icon: "🖥️", group: "files", primary: "iframe embed generator",
    blurb: "Responsive iframe embed code for any URL.", accent: "from-slate-500 to-slate-700" },
  { to: "/app-store-link-generator", label: "App Store & Google Play Link Generator", short: "App Store Links", icon: "🍎", group: "files", primary: "app store link generator",
    blurb: "apps.apple.com and play.google.com links with country and referrer.", accent: "from-slate-800 to-zinc-950" },
  { to: "/magnet-link-generator", label: "Magnet Link Generator", short: "Magnet Link", icon: "🧲", group: "files", primary: "magnet link generator",
    blurb: "Build a magnet URI from a BitTorrent info hash with trackers.", accent: "from-zinc-500 to-slate-700" },
];

export const SITE_URL = "https://shortlink.businestools.online";
/** Update when page content changes materially; emitted as <lastmod> in the XML sitemap. */
export const SITE_LASTMOD = "2026-12-13";
export const TOOL_PATHS = TOOLS.map((t) => t.to);
export const toolByPath = (p: string) => TOOLS.find((t) => t.to === p);
export const toolsInGroup = (g: ToolGroup) => TOOLS.filter((t) => t.group === g);

/** Hand-picked related tools (path -> paths). Falls back to same-group siblings. */
export const RELATED: Record<string, string[]> = {
  "/whatsapp-link-generator": ["/qr-code-link-generator", "/sms-link-generator", "/utm-link-generator", "/social-profile-link-generator"],
  "/mailto-link-generator": ["/email-signature-link-generator", "/meeting-link-generator", "/utm-link-generator", "/sms-link-generator"],
  "/sms-link-generator": ["/whatsapp-link-generator", "/mailto-link-generator", "/payment-link-generator", "/email-signature-link-generator"],
  "/email-signature-link-generator": ["/mailto-link-generator", "/sms-link-generator", "/social-profile-link-generator", "/utm-link-generator"],
  "/social-profile-link-generator": ["/social-share-link-generator", "/whatsapp-link-generator", "/qr-code-link-generator", "/youtube-link-generator"],
  "/social-share-link-generator": ["/utm-link-generator", "/short-link-generator", "/social-profile-link-generator", "/app-store-link-generator"],
  "/youtube-link-generator": ["/social-share-link-generator", "/qr-code-link-generator", "/iframe-embed-link-generator", "/utm-link-generator"],
  "/utm-link-generator": ["/short-link-generator", "/qr-code-link-generator", "/affiliate-link-generator", "/slug-generator"],
  "/short-link-generator": ["/utm-link-generator", "/qr-code-link-generator", "/app-store-link-generator", "/affiliate-link-generator"],
  "/qr-code-link-generator": ["/whatsapp-link-generator", "/google-review-link-generator", "/payment-link-generator", "/utm-link-generator"],
  "/affiliate-link-generator": ["/utm-link-generator", "/short-link-generator", "/qr-code-link-generator", "/html-link-generator"],
  "/google-review-link-generator": ["/qr-code-link-generator", "/google-maps-link-generator", "/short-link-generator", "/whatsapp-link-generator"],
  "/slug-generator": ["/utm-link-generator", "/html-link-generator", "/short-link-generator", "/social-share-link-generator"],
  "/meeting-link-generator": ["/add-to-calendar-link-generator", "/mailto-link-generator", "/google-maps-link-generator", "/qr-code-link-generator"],
  "/add-to-calendar-link-generator": ["/meeting-link-generator", "/google-maps-link-generator", "/mailto-link-generator", "/html-link-generator"],
  "/google-maps-link-generator": ["/google-review-link-generator", "/add-to-calendar-link-generator", "/meeting-link-generator", "/iframe-embed-link-generator"],
  "/payment-link-generator": ["/qr-code-link-generator", "/short-link-generator", "/whatsapp-link-generator", "/email-signature-link-generator"],
  "/google-drive-direct-link-generator": ["/direct-download-link-generator", "/magnet-link-generator", "/html-link-generator", "/short-link-generator"],
  "/direct-download-link-generator": ["/google-drive-direct-link-generator", "/magnet-link-generator", "/iframe-embed-link-generator", "/html-link-generator"],
  "/html-link-generator": ["/slug-generator", "/iframe-embed-link-generator", "/google-drive-direct-link-generator", "/direct-download-link-generator"],
  "/iframe-embed-link-generator": ["/youtube-link-generator", "/google-maps-link-generator", "/html-link-generator", "/direct-download-link-generator"],
  "/app-store-link-generator": ["/qr-code-link-generator", "/utm-link-generator", "/short-link-generator", "/social-share-link-generator"],
  "/magnet-link-generator": ["/direct-download-link-generator", "/google-drive-direct-link-generator", "/qr-code-link-generator", "/html-link-generator"],
};
