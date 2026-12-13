/** Pure link-building logic shared by the tool pages (and unit-tested in tests/builders.test.ts). */

const enc = encodeURIComponent;

/* ---------------------------------------------------------------- WhatsApp */

/**
 * Build a wa.me click-to-chat URL. Handles "+44 (0)7700 900123", "0044…", and local numbers with
 * a leading 0 when a default country code is supplied. Returns "" unless the result is 8–15 digits (E.164).
 */
export function buildWhatsAppLink(phone: string, message?: string, defaultCountry?: string): string {
  let s = (phone || "").trim().replace(/\(0\)/g, "");
  const hasPlus = s.startsWith("+");
  let digits = s.replace(/\D/g, "");
  let international = hasPlus;
  if (!hasPlus && digits.startsWith("00")) { digits = digits.replace(/^00+/, ""); international = true; }
  const cc = (defaultCountry || "").replace(/\D/g, "");
  if (!international && cc) {
    if (digits.startsWith("0")) digits = cc + digits.replace(/^0+/, "");
    else if (!digits.startsWith(cc)) digits = cc + digits;
  }
  if (digits.length < 8 || digits.length > 15) return "";
  const text = message ? `?text=${enc(message)}` : "";
  return `https://wa.me/${digits}${text}`;
}

export function whatsAppNote(phone: string, out: string): string | null {
  if (!phone.trim()) return null;
  if (out) return null;
  const d = phone.replace(/\D/g, "");
  if (d.length < 8) return "That number is too short. Include the country code, for example +44 7700 900123.";
  if (d.length > 15) return "That number is too long. International numbers have at most 15 digits including the country code.";
  return null;
}

/* ------------------------------------------------------------------- Slug */

const CYR: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
  с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya", і: "i", ї: "yi", є: "ye",
};
const LATIN_EXTRA: Record<string, string> = { ß: "ss", æ: "ae", œ: "oe", ø: "o", đ: "d", ð: "d", ł: "l", þ: "th", ı: "i" };
export const STOP_WORDS = new Set(["a", "an", "the", "of", "and", "or", "to", "in", "on", "for", "with", "at", "by", "from", "is", "are", "be", "as", "it", "that", "this"]);

export function slugify(text: string, opts: { stopWords?: boolean; maxLength?: number } = {}): string {
  const folded = String(text ?? "").toLowerCase()
    .replace(/[\u0400-\u04ff]/g, (c) => CYR[c] ?? "")
    .replace(/[ßæœøđðłþı]/g, (c) => LATIN_EXTRA[c] ?? "")
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/['’`]/g, "");
  let words = folded.replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);
  if (opts.stopWords) {
    const kept = words.filter((w) => !STOP_WORDS.has(w));
    if (kept.length) words = kept;
  }
  let slug = words.join("-");
  const max = opts.maxLength ?? 0;
  if (max > 0 && slug.length > max) {
    slug = slug.slice(0, max);
    const cut = slug.lastIndexOf("-");
    if (cut > max * 0.5) slug = slug.slice(0, cut);
    slug = slug.replace(/-+$/, "");
  }
  return slug;
}

/* -------------------------------------------------------------------- URLs */

/** Parse a user-typed URL, adding https:// when the scheme is missing. */
export function parseUrl(input: string): URL | null {
  const t = (input || "").trim();
  if (!t) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(t) ? t : `https://${t}`);
    return /^https?:$/.test(u.protocol) && u.hostname.includes(".") ? u : null;
  } catch { return null; }
}

/* --------------------------------------------------------------------- UTM */

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, "_");

export function buildUtm(v: { url: string; source?: string; medium?: string; campaign?: string; term?: string; content?: string; id?: string; normalize?: boolean }) {
  const warnings: string[] = [];
  const u = parseUrl(v.url);
  if (!u) return { url: "", warnings: v.url?.trim() ? ["Enter a full page URL such as https://example.com/landing."] : [] };
  const fix = (s?: string) => (s ?? "").trim() && (v.normalize ? norm(s as string) : (s as string).trim());
  const pairs: [string, string | undefined][] = [
    ["utm_source", fix(v.source) || undefined], ["utm_medium", fix(v.medium) || undefined], ["utm_campaign", fix(v.campaign) || undefined],
    ["utm_id", fix(v.id) || undefined], ["utm_term", fix(v.term) || undefined], ["utm_content", fix(v.content) || undefined],
  ];
  const set = pairs.filter(([, val]) => val);
  if (!set.length) return { url: "", warnings: [] };
  for (const [k, val] of set) u.searchParams.set(k, val as string);
  if (!v.source?.trim()) warnings.push("Add utm_source so reports show where the traffic came from.");
  if (!v.medium?.trim()) warnings.push("Add utm_medium (for example email, cpc, social). Google recommends source, medium and campaign together.");
  else if (!v.campaign?.trim()) warnings.push("Add utm_campaign so you can group traffic by campaign.");
  if (u.searchParams.has("gclid")) warnings.push("This URL has a gclid. Google Ads auto-tagging already tracks it, and manual UTMs can override that data.");
  return { url: u.toString(), warnings };
}

/* ----------------------------------------------------------------- YouTube */

export function parseYouTubeId(input: string): string | null {
  const t = (input || "").trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(t)) return t;
  const m = t.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/|\/v\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

/** "1:30" -> 90, "1h2m3s" -> 3723, "90s"/"90" -> 90. Returns null for invalid input. */
export function parseTimestamp(input: string): number | null {
  const t = (input || "").trim().toLowerCase();
  if (!t) return 0;
  if (/^\d+$/.test(t)) return Number(t);
  if (/^\d+(:\d{1,2}){1,2}$/.test(t)) return t.split(":").map(Number).reduce((a, n) => a * 60 + n, 0);
  const m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if (m && (m[1] || m[2] || m[3])) return (Number(m[1] || 0) * 3600) + (Number(m[2] || 0) * 60) + Number(m[3] || 0);
  return null;
}

export function buildYouTube(v: { kind: string; video?: string; time?: string; channel?: string; autoplay?: boolean }) {
  if (v.kind === "subscribe") {
    const c = (v.channel || "").trim().replace(/^https?:\/\/(www\.)?youtube\.com\//, "").replace(/^channel\//, "").replace(/\/.*$/, "");
    if (!c) return { url: "", note: null };
    if (/^UC[\w-]{22}$/.test(c)) return { url: `https://www.youtube.com/channel/${c}?sub_confirmation=1`, note: null };
    if (/^@?[\w.-]{3,}$/.test(c)) return { url: `https://www.youtube.com/${c.startsWith("@") ? c : `@${c}`}?sub_confirmation=1`, note: null };
    return { url: "", note: "Enter a channel ID starting with UC (24 characters) or an @handle." };
  }
  const id = parseYouTubeId(v.video || "");
  if (!(v.video || "").trim()) return { url: "", note: null };
  if (!id) return { url: "", note: "Could not find an 11-character video ID. Paste a watch, youtu.be, shorts or embed URL." };
  const secs = parseTimestamp(v.time || "");
  if (secs === null) return { url: "", note: "Use seconds (90), minutes:seconds (1:30) or 1m30s for the start time." };
  switch (v.kind) {
    case "short": {
      const q = [secs ? `t=${secs}` : "", v.autoplay ? "autoplay=1" : ""].filter(Boolean).join("&");
      return { url: `https://youtu.be/${id}${q ? `?${q}` : ""}`, note: null };
    }
    case "embed":
    case "nocookie": {
      const host = v.kind === "nocookie" ? "www.youtube-nocookie.com" : "www.youtube.com";
      const q = [secs ? `start=${secs}` : "", v.autoplay ? "autoplay=1&mute=1" : ""].filter(Boolean).join("&");
      return { url: `https://${host}/embed/${id}${q ? `?${q}` : ""}`, note: v.autoplay ? "Browsers only allow autoplay in embeds when muted, so mute=1 is added." : null };
    }
    default: {
      const q = [secs ? `t=${secs}s` : "", v.autoplay ? "autoplay=1" : ""].filter(Boolean).join("&");
      return { url: `https://www.youtube.com/watch?v=${id}${q ? `&${q}` : ""}`, note: null };
    }
  }
}

/* ------------------------------------------------------------ Google Drive */

export type DriveKind = "file" | "document" | "spreadsheet" | "presentation" | "folder";

export function parseDrive(input: string): { id: string; kind: DriveKind } | null {
  const t = (input || "").trim();
  const m = t.match(/(?:drive|docs)\.google\.com\/(?:[a-z]\/[^/]+\/)?(?:(file|document|spreadsheets|presentation)\/d|drive\/folders|folders)\/([\w-]{10,})/);
  if (m) {
    const kind = m[1] === "spreadsheets" ? "spreadsheet" : (m[1] as DriveKind | undefined) ?? "folder";
    return { id: m[2], kind };
  }
  const q = t.match(/[?&]id=([\w-]{10,})/);
  if (q && /google\.com/.test(t)) return { id: q[1], kind: "file" };
  return null;
}

export function buildDriveLink(input: string, mode: "download" | "preview", officeFormat: boolean) {
  const p = parseDrive(input);
  if (!input.trim()) return { url: "", note: null };
  if (!p) return { url: "", note: "Paste a Google Drive, Docs, Sheets or Slides share link (it contains /d/FILE_ID or ?id=FILE_ID)." };
  if (p.kind === "folder") return { url: "", note: "Folders cannot be turned into a direct download link. Share the files individually or download the folder as a zip from Drive." };
  if (p.kind === "file") {
    return mode === "preview"
      ? { url: `https://drive.google.com/file/d/${p.id}/preview`, note: null }
      : { url: `https://drive.google.com/uc?export=download&id=${p.id}`, note: "The file must be shared as Anyone with the link. Files over about 100 MB show a virus-scan confirmation page." };
  }
  const base = p.kind === "document" ? "document" : p.kind === "spreadsheet" ? "spreadsheets" : "presentation";
  if (mode === "preview") return { url: `https://docs.google.com/${base}/d/${p.id}/preview`, note: null };
  const fmt = officeFormat ? (p.kind === "document" ? "docx" : p.kind === "spreadsheet" ? "xlsx" : "pptx") : "pdf";
  const url = p.kind === "presentation" ? `https://docs.google.com/presentation/d/${p.id}/export/${fmt}` : `https://docs.google.com/${base}/d/${p.id}/export?format=${fmt}`;
  return { url, note: "Native Google files export through the export URL, not uc?export=download. Sharing must allow Anyone with the link." };
}

/* -------------------------------------------------------------- Google Maps */

export function parseCoords(s: string): { lat: number; lng: number } | null {
  const m = (s || "").trim().match(/^(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (!m) return null;
  const lat = Number(m[1]), lng = Number(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}

export function buildMapsLink(v: { kind: string; q?: string; origin?: string; mode?: string; placeId?: string }): { url: string; note: string | null } {
  const q = (v.q || "").trim();
  if (!q) return { url: "", note: null };
  const place = parseCoords(q) ? q.replace(/\s+/g, "") : q;
  switch (v.kind) {
    case "directions": {
      const p = new URLSearchParams({ api: "1", destination: place });
      if ((v.origin || "").trim()) p.set("origin", (v.origin as string).trim());
      if (v.mode) p.set("travelmode", v.mode);
      return { url: `https://www.google.com/maps/dir/?${p.toString().replace(/\+/g, "%20")}`, note: null };
    }
    case "placeid": {
      const id = (v.placeId || "").trim();
      if (!id) return { url: "", note: "Add the Place ID. Find it with Google's Place ID Finder." };
      return { url: `https://www.google.com/maps/search/?api=1&query=${enc(q)}&query_place_id=${enc(id)}`, note: null };
    }
    case "embed":
      return {
        url: `<iframe src="https://www.google.com/maps?q=${enc(place)}&output=embed" width="100%" height="380" style="border:0" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map of ${q.replace(/["<>&]/g, "")}"></iframe>`,
        note: "This keyless embed form is widely used but not part of Google's documented API. For guaranteed support use the Maps Embed API with a key.",
      };
    default:
      return { url: `https://www.google.com/maps/search/?api=1&query=${enc(place)}`, note: null };
  }
}

/* --------------------------------------------------------------- Affiliate */

/** Reduce an Amazon product URL to https://host/dp/ASIN (drops ref=, pf_rd_*, qid, sr, keywords…). */
export function cleanAmazonUrl(u: URL): URL | null {
  if (!/(^|\.)amazon\.[a-z.]+$/.test(u.hostname)) return null;
  const m = u.pathname.match(/\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})/i);
  if (!m) return null;
  return new URL(`${u.protocol}//${u.hostname}/dp/${m[1].toUpperCase()}`);
}

export function buildAffiliate(v: { url: string; param?: string; tag?: string; subParam?: string; sub?: string; cleanAmazon?: boolean }) {
  const u = parseUrl(v.url);
  if (!u) return { url: "", note: v.url?.trim() ? "Enter a full product URL such as https://www.amazon.com/dp/B08N5WRWNW." : null };
  if (!(v.tag || "").trim()) return { url: "", note: null };
  let target = u;
  let note: string | null = null;
  if (v.cleanAmazon) {
    const cleaned = cleanAmazonUrl(u);
    if (cleaned) target = cleaned;
    else if (/amazon\./.test(u.hostname)) note = "Could not find a 10-character ASIN in this Amazon URL, so it was left unchanged.";
  }
  target.searchParams.set((v.param || "tag").trim() || "tag", (v.tag as string).trim());
  if ((v.sub || "").trim()) target.searchParams.set((v.subParam || "ascsubtag").trim() || "ascsubtag", (v.sub as string).trim());
  return { url: target.toString(), note };
}

/* -------------------------------------------------------------------- HTML */

export const escHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function buildHtmlLink(v: { url: string; text?: string; format: string; blank?: boolean; nofollow?: boolean; sponsored?: boolean }) {
  const text = (v.text || "").trim();
  if (v.format === "anchor") {
    if (!text) return "";
    const slug = slugify(text);
    if (!slug) return "";
    const base = (v.url || "").trim().replace(/#.*$/, "");
    return `${base}#${slug}\n<h2 id="${slug}">${escHtml(text)}</h2>`;
  }
  const url = (v.url || "").trim();
  if (!url) return "";
  const label = text || url;
  switch (v.format) {
    case "markdown": return `[${label.replace(/([[\]])/g, "\\$1")}](${url.replace(/\)/g, "%29").replace(/ /g, "%20")})`;
    case "bbcode": return `[url=${url}]${label}[/url]`;
    case "plain": return `${label} — ${url}`;
    default: {
      const rel = [v.blank ? "noopener" : "", v.nofollow ? "nofollow" : "", v.sponsored ? "sponsored" : ""].filter(Boolean).join(" ");
      return `<a href="${escHtml(url)}"${v.blank ? ' target="_blank"' : ""}${rel ? ` rel="${rel}"` : ""}>${escHtml(label)}</a>`;
    }
  }
}

/* ------------------------------------------------------------------ Magnet */

export function buildMagnet(v: { hash: string; name?: string; trackers?: string; webSeed?: string }) {
  const raw = (v.hash || "").trim();
  if (!raw) return { url: "", note: null };
  const h = raw.replace(/^magnet:\?xt=urn:btih:/i, "").split("&")[0];
  if (!/^([0-9a-fA-F]{40}|[A-Za-z2-7]{32})$/.test(h)) {
    return { url: "", note: `An info hash is 40 hex characters (SHA-1) or 32 base32 characters. You entered ${h.length}.` };
  }
  const trackers = (v.trackers || "").split(/\r?\n/).map((t) => t.trim()).filter(Boolean);
  const bad = trackers.find((t) => !/^(udp|http|https|wss?):\/\//i.test(t));
  if (bad) return { url: "", note: `Tracker "${bad}" must start with udp://, http://, https:// or wss://.` };
  const parts = [`xt=urn:btih:${h}`];
  if ((v.name || "").trim()) parts.push(`dn=${enc((v.name as string).trim())}`);
  for (const t of trackers) parts.push(`tr=${enc(t)}`);
  if ((v.webSeed || "").trim()) parts.push(`ws=${enc((v.webSeed as string).trim())}`);
  return { url: `magnet:?${parts.join("&")}`, note: trackers.length ? null : "No tracker added. Clients will rely on DHT, which works but can be slow to start." };
}

/* ----------------------------------------------------------------- Mailto */

export function buildMailto(v: { to: string; subject?: string; body?: string; cc?: string; bcc?: string; client?: string; html?: boolean; label?: string }) {
  const clean = (s?: string) => (s || "").replace(/\s+/g, "").replace(/;/g, ",");
  const to = clean(v.to);
  if (!to) return { url: "", note: null };
  const bad = [to, clean(v.cc), clean(v.bcc)].flatMap((l) => l.split(",").filter(Boolean)).find((a) => !/^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(a));
  if (bad) return { url: "", note: `"${bad}" does not look like an email address.` };
  let link: string;
  if (v.client === "gmail") {
    const g = new URLSearchParams({ view: "cm", fs: "1", to });
    if (v.subject) g.set("su", v.subject);
    if (v.body) g.set("body", v.body);
    if (clean(v.cc)) g.set("cc", clean(v.cc));
    if (clean(v.bcc)) g.set("bcc", clean(v.bcc));
    link = `https://mail.google.com/mail/?${g.toString().replace(/\+/g, "%20")}`;
  } else {
    const q: string[] = [];
    if (v.subject) q.push(`subject=${enc(v.subject)}`);
    if (v.body) q.push(`body=${enc(v.body)}`);
    if (clean(v.cc)) q.push(`cc=${enc(clean(v.cc))}`);
    if (clean(v.bcc)) q.push(`bcc=${enc(clean(v.bcc))}`);
    link = `mailto:${to}${q.length ? `?${q.join("&")}` : ""}`;
  }
  const long = link.length > 1800 ? "This link is long. Some email clients and browsers cut off very long mailto links; shorten the body." : null;
  return { url: v.html ? `<a href="${escHtml(link)}">${escHtml(v.label || to)}</a>` : link, note: long };
}

/* --------------------------------------------------------------- Calendar */

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
export const compactUtc = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsEsc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

export function buildCalendar(v: { title: string; start: string; end: string; allDay?: boolean; location?: string; details?: string; cal: string }, now = new Date()) {
  const title = (v.title || "").trim();
  if (!title || !v.start) return { url: "", note: null };
  const toDate = (s: string) => { const d = new Date(v.allDay ? `${s.slice(0, 10)}T00:00:00Z` : s); return isNaN(d.getTime()) ? null : d; };
  const s = toDate(v.start);
  let e = v.end ? toDate(v.end) : null;
  if (!s) return { url: "", note: "Enter a valid start date." };
  if (v.allDay) {
    // End date is inclusive in the UI; calendars want the day after.
    const last = e ?? s;
    e = new Date(last.getTime() + 86400000);
  }
  if (!e) return { url: "", note: "Enter an end time." };
  if (e <= s) return { url: "", note: "The end must be after the start." };
  const loc = (v.location || "").trim(), det = (v.details || "").trim();
  const sC = v.allDay ? ymd(s) : compactUtc(s), eC = v.allDay ? ymd(e) : compactUtc(e);
  switch (v.cal) {
    case "outlook": {
      const f = (d: Date) => (v.allDay ? d.toISOString().slice(0, 10) : d.toISOString());
      return { url: `https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&subject=${enc(title)}&startdt=${enc(f(s))}&enddt=${enc(f(e))}${v.allDay ? "&allday=true" : ""}${loc ? `&location=${enc(loc)}` : ""}${det ? `&body=${enc(det)}` : ""}`, note: null };
    }
    case "yahoo":
      return { url: `https://calendar.yahoo.com/?v=60&title=${enc(title)}&st=${sC}&et=${eC}${v.allDay ? "&dur=allday" : ""}${loc ? `&in_loc=${enc(loc)}` : ""}${det ? `&desc=${enc(det)}` : ""}`, note: null };
    case "ics": {
      const dt = (k: string, c: string) => (v.allDay ? `${k};VALUE=DATE:${c}` : `${k}:${c}`);
      const uid = `${sC}-${Math.abs([...title].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7))}@shortlink.businestools.online`;
      const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Businestools Links//EN", "BEGIN:VEVENT", `UID:${uid}`, `DTSTAMP:${compactUtc(now)}`,
        dt("DTSTART", sC), dt("DTEND", eC), `SUMMARY:${icsEsc(title)}`, ...(loc ? [`LOCATION:${icsEsc(loc)}`] : []), ...(det ? [`DESCRIPTION:${icsEsc(det)}`] : []), "END:VEVENT", "END:VCALENDAR"];
      return { url: lines.join("\r\n"), note: null };
    }
    default:
      return { url: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${enc(title)}&dates=${sC}/${eC}${loc ? `&location=${enc(loc)}` : ""}${det ? `&details=${enc(det)}` : ""}`, note: null };
  }
}

/* ------------------------------------------------------------------ Wi-Fi */

export function buildWifiQr(v: { ssid: string; password?: string; security: string; hidden?: boolean }) {
  if (!(v.ssid || "").trim()) return "";
  const esc = (s: string) => s.replace(/([\;,:"])/g, "\\$1");
  const sec = v.security === "nopass" ? "nopass" : v.security;
  return `WIFI:T:${sec};S:${esc(v.ssid)};${sec === "nopass" ? "" : `P:${esc(v.password || "")};`}${v.hidden ? "H:true;" : ""};`;
}

/* ---------------------------------------------------------- Email signature */

export function safeHttpUrl(s?: string): string {
  const u = parseUrl(s || "");
  return u ? u.toString() : "";
}

export function buildSignature(v: { name: string; title?: string; email?: string; phone?: string; site?: string; linkedin?: string; logo?: string; bookingUrl?: string; bookingText?: string }) {
  const name = (v.name || "").trim();
  if (!name) return "";
  const e = escHtml;
  const lines: string[] = [`<strong style="font-size:16px;color:#111">${e(name)}</strong>`];
  if ((v.title || "").trim()) lines.push(`<span style="color:#555">${e(v.title as string)}</span>`);
  const a = (href: string, label: string) => `<a href="${e(href)}" style="color:#0b63ce;text-decoration:none">${e(label)}</a>`;
  const links: string[] = [];
  const mail = (v.email || "").trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) links.push(a(`mailto:${mail}`, mail));
  const tel = (v.phone || "").replace(/[^+0-9]/g, "");
  if (tel.length >= 6) links.push(a(`tel:${tel}`, (v.phone as string).trim()));
  const site = safeHttpUrl(v.site);
  if (site) links.push(a(site, site.replace(/^https?:\/\//, "").replace(/\/$/, "")));
  const li = safeHttpUrl(v.linkedin);
  if (li) links.push(a(li, "LinkedIn"));
  if (links.length) lines.push(links.join(" &nbsp;|&nbsp; "));
  const book = safeHttpUrl(v.bookingUrl);
  if (book) lines.push(a(book, (v.bookingText || "").trim() || "Book a meeting"));
  const logo = safeHttpUrl(v.logo);
  const text = `<td style="font:14px/1.5 Arial,Helvetica,sans-serif;color:#222;vertical-align:top">${lines.join("<br>")}</td>`;
  const img = logo ? `<td style="padding-right:14px;vertical-align:top"><img src="${e(logo)}" alt="${e(name)}" width="80" style="display:block;border:0;max-width:80px;height:auto"></td>` : "";
  return `<table cellpadding="0" cellspacing="0" border="0" role="presentation"><tr>${img}${text}</tr></table>`;
}

/* ------------------------------------------------------------------ Iframe */

export function buildIframe(v: { url: string; title?: string; width?: string; height?: string; fullscreen?: boolean; responsive?: boolean; nocookie?: boolean; start?: string }) {
  const raw = (v.url || "").trim();
  if (!raw) return { url: "", note: null };
  let src = "";
  let note: string | null = null;
  const yt = /youtu\.?be|youtube/.test(raw) ? parseYouTubeId(raw) : null;
  if (yt) {
    const secs = parseTimestamp(v.start || "");
    src = `https://${v.nocookie ? "www.youtube-nocookie.com" : "www.youtube.com"}/embed/${yt}${secs ? `?start=${secs}` : ""}`;
  } else {
    const u = parseUrl(raw);
    if (!u) return { url: "", note: "Enter a full URL, for example https://example.com/page." };
    if (u.protocol !== "https:") note = "Pages served over https cannot embed http content. Use an https URL.";
    src = u.toString();
  }
  const title = escHtml((v.title || "").trim() || "Embedded content");
  const h = (v.height || "").replace(/\D/g, "") || "420";
  const w = (v.width || "").trim() || "100%";
  const wAttr = /^\d+(px|%)?$/.test(w) ? w.replace(/px$/, "") : "100%";
  const fs = v.fullscreen ? ' allow="fullscreen" allowfullscreen' : "";
  if (v.responsive) {
    const ratio = "16 / 9";
    return {
      url: `<div style="position:relative;width:100%;aspect-ratio:${ratio}"><iframe src="${escHtml(src)}" title="${title}" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;border:0"${fs}></iframe></div>`,
      note,
    };
  }
  return { url: `<iframe src="${escHtml(src)}" width="${wAttr}" height="${h}" title="${title}" loading="lazy" style="border:0"${fs}></iframe>`, note };
}

/* ----------------------------------------------------------------- Colour */

function luminance(hex: string) {
  const m = hex.replace("#", "").match(/.{2}/g);
  if (!m || m.length !== 3) return 0;
  const [r, g, b] = m.map((x) => { const c = parseInt(x, 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** WCAG contrast ratio, but 0 when the "dark" colour is lighter than the "light" colour (inverted codes often fail to scan). */
export function contrastRatio(fg: string, bg: string): number {
  const a = luminance(fg), b = luminance(bg);
  if (a > b) return 0;
  return (b + 0.05) / (a + 0.05);
}
