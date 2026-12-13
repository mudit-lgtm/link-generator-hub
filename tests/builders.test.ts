import { describe, it, expect } from "vitest";
import {
  buildWhatsAppLink, slugify, buildUtm, parseYouTubeId, parseTimestamp, buildYouTube, parseDrive, buildDriveLink, parseCoords, buildMapsLink,
  buildAffiliate, buildHtmlLink, buildMagnet, buildMailto, buildCalendar, buildWifiQr, buildSignature, buildIframe, contrastRatio,
} from "../src/lib/link-builders";

describe("WhatsApp", () => {
  it("builds from formatted numbers", () => expect(buildWhatsAppLink("+1 (555) 123-4567")).toBe("https://wa.me/15551234567"));
  it("drops the (0) trunk zero", () => expect(buildWhatsAppLink("+44 (0)7700 900123")).toBe("https://wa.me/447700900123"));
  it("handles 00 prefix", () => expect(buildWhatsAppLink("0044 7700 900123")).toBe("https://wa.me/447700900123"));
  it("uses a default country code for local numbers", () => {
    expect(buildWhatsAppLink("07700 900123", "", "44")).toBe("https://wa.me/447700900123");
    expect(buildWhatsAppLink("5551234567", "", "1")).toBe("https://wa.me/15551234567");
    expect(buildWhatsAppLink("447700900123", "", "44")).toBe("https://wa.me/447700900123");
  });
  it("encodes the message", () => expect(buildWhatsAppLink("15551234567", "Hi & bye\nok")).toBe("https://wa.me/15551234567?text=Hi%20%26%20bye%0Aok"));
  it("rejects too short or too long numbers", () => { expect(buildWhatsAppLink("12345")).toBe(""); expect(buildWhatsAppLink("1234567890123456")).toBe(""); });
});

describe("slugify", () => {
  it("matches the documented examples", () => {
    expect(slugify("How We Cut Load Time by 60%")).toBe("how-we-cut-load-time-by-60");
    expect(slugify("Café & Bar: 2026 Guide")).toBe("cafe-bar-2026-guide");
    expect(slugify("  Multiple   spaces ")).toBe("multiple-spaces");
  });
  it("transliterates", () => { expect(slugify("Straße Æther")).toBe("strasse-aether"); expect(slugify("Привет мир")).toBe("privet-mir"); });
  it("removes stop words only when asked, never leaving empty", () => {
    expect(slugify("The Art of the Deal", { stopWords: true })).toBe("art-deal");
    expect(slugify("The Art of the Deal")).toBe("the-art-of-the-deal");
    expect(slugify("The of", { stopWords: true })).toBe("the-of");
  });
  it("truncates on word boundaries", () => expect(slugify("alpha beta gamma delta", { maxLength: 12 })).toBe("alpha-beta"));
  it("drops apostrophes inside words", () => expect(slugify("Don't Stop")).toBe("dont-stop"));
});

describe("UTM", () => {
  it("adds parameters, normalising case and spaces", () => {
    const r = buildUtm({ url: "https://example.com/a?x=1#top", source: "News Letter", medium: "Email", campaign: "Spring Sale", normalize: true });
    expect(r.url).toBe("https://example.com/a?x=1&utm_source=news_letter&utm_medium=email&utm_campaign=spring_sale#top");
    expect(r.warnings).toEqual([]);
  });
  it("replaces existing utm values instead of duplicating", () =>
    expect(buildUtm({ url: "https://e.com/?utm_source=old", source: "new", medium: "m", campaign: "c" }).url).toBe("https://e.com/?utm_source=new&utm_medium=m&utm_campaign=c"));
  it("warns about missing medium and gclid", () => {
    expect(buildUtm({ url: "https://e.com", source: "x" }).warnings[0]).toMatch(/utm_medium/);
    expect(buildUtm({ url: "https://e.com/?gclid=1", source: "x", medium: "y", campaign: "z" }).warnings[0]).toMatch(/gclid/);
  });
  it("accepts a URL without scheme and rejects junk", () => {
    expect(buildUtm({ url: "example.com/p", source: "a" }).url).toBe("https://example.com/p?utm_source=a");
    expect(buildUtm({ url: "not a url", source: "a" }).url).toBe("");
  });
});

describe("YouTube", () => {
  it("extracts ids from every URL form", () => {
    for (const u of ["https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL1", "https://youtu.be/dQw4w9WgXcQ?t=5", "https://www.youtube.com/embed/dQw4w9WgXcQ", "https://youtube.com/shorts/dQw4w9WgXcQ", "dQw4w9WgXcQ"])
      expect(parseYouTubeId(u)).toBe("dQw4w9WgXcQ");
  });
  it("parses timestamps", () => {
    expect(parseTimestamp("1:30")).toBe(90); expect(parseTimestamp("1h2m3s")).toBe(3723); expect(parseTimestamp("90s")).toBe(90); expect(parseTimestamp("")).toBe(0); expect(parseTimestamp("abc")).toBeNull();
  });
  it("builds each link type", () => {
    const v = { video: "https://youtu.be/dQw4w9WgXcQ", time: "1:30" };
    expect(buildYouTube({ kind: "watch", ...v }).url).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=90s");
    expect(buildYouTube({ kind: "short", ...v }).url).toBe("https://youtu.be/dQw4w9WgXcQ?t=90");
    expect(buildYouTube({ kind: "embed", ...v, autoplay: true }).url).toBe("https://www.youtube.com/embed/dQw4w9WgXcQ?start=90&autoplay=1&mute=1");
    expect(buildYouTube({ kind: "nocookie", video: "dQw4w9WgXcQ" }).url).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
  });
  it("builds subscribe links for IDs and handles", () => {
    expect(buildYouTube({ kind: "subscribe", channel: "@YouTube" }).url).toBe("https://www.youtube.com/@YouTube?sub_confirmation=1");
    expect(buildYouTube({ kind: "subscribe", channel: "UCX6OQ3DkcsbYNE6H8uQQuVA" }).url).toBe("https://www.youtube.com/channel/UCX6OQ3DkcsbYNE6H8uQQuVA?sub_confirmation=1");
  });
  it("explains bad input", () => expect(buildYouTube({ kind: "watch", video: "nope" }).note).toMatch(/11-character/));
});

describe("Google Drive", () => {
  const id = "1AbCdEfGhIjKlMnOpQrStUv";
  it("parses the common URL shapes", () => {
    expect(parseDrive(`https://drive.google.com/file/d/${id}/view?usp=sharing`)).toEqual({ id, kind: "file" });
    expect(parseDrive(`https://drive.google.com/open?id=${id}`)).toEqual({ id, kind: "file" });
    expect(parseDrive(`https://docs.google.com/spreadsheets/d/${id}/edit#gid=0`)).toEqual({ id, kind: "spreadsheet" });
    expect(parseDrive(`https://drive.google.com/drive/folders/${id}`)).toEqual({ id, kind: "folder" });
  });
  it("builds download, export and preview links", () => {
    expect(buildDriveLink(`https://drive.google.com/file/d/${id}/view`, "download", false).url).toBe(`https://drive.google.com/uc?export=download&id=${id}`);
    expect(buildDriveLink(`https://docs.google.com/document/d/${id}/edit`, "download", false).url).toBe(`https://docs.google.com/document/d/${id}/export?format=pdf`);
    expect(buildDriveLink(`https://docs.google.com/spreadsheets/d/${id}/edit`, "download", true).url).toBe(`https://docs.google.com/spreadsheets/d/${id}/export?format=xlsx`);
    expect(buildDriveLink(`https://docs.google.com/presentation/d/${id}/edit`, "download", true).url).toBe(`https://docs.google.com/presentation/d/${id}/export/pptx`);
    expect(buildDriveLink(`https://drive.google.com/file/d/${id}/view`, "preview", false).url).toBe(`https://drive.google.com/file/d/${id}/preview`);
  });
  it("refuses folders with a reason", () => { const r = buildDriveLink(`https://drive.google.com/drive/folders/${id}`, "download", false); expect(r.url).toBe(""); expect(r.note).toMatch(/Folders/); });
});

describe("Google Maps", () => {
  it("validates coordinates", () => { expect(parseCoords("37.4220, -122.0841")).toEqual({ lat: 37.422, lng: -122.0841 }); expect(parseCoords("91,0")).toBeNull(); });
  it("search, directions with origin, place id and embed", () => {
    expect(buildMapsLink({ kind: "search", q: "37.4220, -122.0841" }).url).toBe("https://www.google.com/maps/search/?api=1&query=37.4220%2C-122.0841");
    expect(buildMapsLink({ kind: "directions", q: "Pier 39", origin: "Union Square", mode: "walking" }).url).toBe("https://www.google.com/maps/dir/?api=1&destination=Pier%2039&origin=Union%20Square&travelmode=walking");
    expect(buildMapsLink({ kind: "placeid", q: "Googleplex", placeId: "ChIJj61dQgK6j4AR4GeTYWZsKWw" }).url).toBe("https://www.google.com/maps/search/?api=1&query=Googleplex&query_place_id=ChIJj61dQgK6j4AR4GeTYWZsKWw");
    expect(buildMapsLink({ kind: "embed", q: "Pier 39" }).url).toContain("output=embed");
  });
});

describe("Affiliate", () => {
  it("cleans Amazon URLs and adds tag and sub-id", () => {
    const r = buildAffiliate({ url: "https://www.amazon.com/Some-Product-Name/dp/B08N5WRWNW/ref=sr_1_3?keywords=x&qid=1", tag: "acme-20", sub: "news", cleanAmazon: true });
    expect(r.url).toBe("https://www.amazon.com/dp/B08N5WRWNW?tag=acme-20&ascsubtag=news");
  });
  it("replaces an existing referral parameter on other sites", () =>
    expect(buildAffiliate({ url: "https://e.com/p?ref=old&x=1", param: "ref", tag: "alex42", subParam: "subid", sub: "nl" }).url).toBe("https://e.com/p?ref=alex42&x=1&subid=nl"));
});

describe("HTML link", () => {
  it("escapes ampersands and quotes", () =>
    expect(buildHtmlLink({ url: "https://e.com/?a=1&b=2", text: "A <b> link", format: "html", blank: true, sponsored: true, nofollow: true }))
      .toBe('<a href="https://e.com/?a=1&amp;b=2" target="_blank" rel="noopener nofollow sponsored">A &lt;b&gt; link</a>'));
  it("markdown, bbcode, anchor", () => {
    expect(buildHtmlLink({ url: "https://e.com", text: "E", format: "markdown" })).toBe("[E](https://e.com)");
    expect(buildHtmlLink({ url: "https://e.com", text: "E", format: "bbcode" })).toBe("[url=https://e.com]E[/url]");
    expect(buildHtmlLink({ url: "https://e.com/g#old", text: "How pricing works", format: "anchor" })).toBe('https://e.com/g#how-pricing-works\n<h2 id="how-pricing-works">How pricing works</h2>');
  });
});

describe("Magnet", () => {
  const h = "c12fe1c06bba254a9dc9f519b335aa7c1367a88a";
  it("assembles dn, tr and ws", () =>
    expect(buildMagnet({ hash: h, name: "My File", trackers: "udp://t.example.org:6969/announce", webSeed: "https://e.com/f.iso" }).url)
      .toBe(`magnet:?xt=urn:btih:${h}&dn=My%20File&tr=udp%3A%2F%2Ft.example.org%3A6969%2Fannounce&ws=https%3A%2F%2Fe.com%2Ff.iso`));
  it("validates hash and trackers", () => {
    expect(buildMagnet({ hash: "abc" }).note).toMatch(/40 hex/);
    expect(buildMagnet({ hash: h, trackers: "tracker.example.org" }).note).toMatch(/must start with/);
  });
});

describe("Mailto / Gmail", () => {
  it("builds mailto with encoded fields and comma recipients", () =>
    expect(buildMailto({ to: "a@x.com, b@x.com", subject: "Refund request", body: "Order:\nReason:", cc: "c@x.com" }).url).toBe("mailto:a@x.com,b@x.com?subject=Refund%20request&body=Order%3A%0AReason%3A&cc=c%40x.com"));
  it("builds a Gmail compose link and HTML", () => {
    expect(buildMailto({ to: "a@x.com", subject: "Hi there", client: "gmail" }).url).toBe("https://mail.google.com/mail/?view=cm&fs=1&to=a%40x.com&su=Hi%20there");
    expect(buildMailto({ to: "a@x.com", html: true, label: "Email us" }).url).toBe('<a href="mailto:a@x.com">Email us</a>');
  });
  it("flags invalid addresses", () => expect(buildMailto({ to: "nope" }).note).toMatch(/does not look like/));
});

describe("Calendar", () => {
  const now = new Date("2026-01-01T00:00:00Z");
  it("google timed event in UTC", () =>
    expect(buildCalendar({ title: "Webinar", start: "2026-06-15T14:00:00Z", end: "2026-06-15T15:00:00Z", cal: "google" }).url)
      .toBe("https://calendar.google.com/calendar/render?action=TEMPLATE&text=Webinar&dates=20260615T140000Z/20260615T150000Z"));
  it("all-day uses date-only values with an exclusive end", () =>
    expect(buildCalendar({ title: "Trip", start: "2026-06-15", end: "2026-06-16", allDay: true, cal: "google" }).url).toContain("dates=20260615/20260617"));
  it("ics output", () => {
    const ics = buildCalendar({ title: "A, B", start: "2026-06-15T14:00:00Z", end: "2026-06-15T15:00:00Z", cal: "ics", location: "Room 1" }, now).url;
    expect(ics).toContain("BEGIN:VCALENDAR"); expect(ics).toContain("DTSTART:20260615T140000Z"); expect(ics).toContain("SUMMARY:A\\, B"); expect(ics).toContain("LOCATION:Room 1");
  });
  it("rejects end before start", () => expect(buildCalendar({ title: "x", start: "2026-06-15T15:00:00Z", end: "2026-06-15T14:00:00Z", cal: "google" }).note).toMatch(/after the start/));
});

describe("Wi-Fi QR, signature, iframe, contrast", () => {
  it("escapes Wi-Fi special characters", () => {
    expect(buildWifiQr({ ssid: "Cafe;Guest", password: "pa:ss", security: "WPA" })).toBe("WIFI:T:WPA;S:Cafe\\;Guest;P:pa\\:ss;;");
    expect(buildWifiQr({ ssid: "Open", security: "nopass" })).toBe("WIFI:T:nopass;S:Open;;");
  });
  it("signature escapes HTML and only links safe URLs", () => {
    const html = buildSignature({ name: "<script>x</script>", email: "a@b.co", site: "javascript:alert(1)", linkedin: "linkedin.com/in/a", logo: "https://acme.com/l.png" });
    expect(html).not.toContain("<script>"); expect(html).not.toContain("javascript:"); expect(html).toContain("mailto:a@b.co"); expect(html).toContain('<img src="https://acme.com/l.png"');
  });
  it("iframe converts YouTube and supports responsive wrapper", () => {
    expect(buildIframe({ url: "https://youtu.be/dQw4w9WgXcQ", start: "1:30", responsive: true, nocookie: true }).url).toContain("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?start=90");
    expect(buildIframe({ url: "https://example.com", width: "100%", height: "300" }).url).toBe('<iframe src="https://example.com/" width="100%" height="300" title="Embedded content" loading="lazy" style="border:0"></iframe>');
  });
  it("contrast", () => { expect(contrastRatio("#000000", "#ffffff")).toBeGreaterThan(20); expect(contrastRatio("#ffffff", "#000000")).toBe(0); });
});
