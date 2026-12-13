import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ToolCard, Field, inputCls, OutputBlock } from "@/components/tool-ui";
import { ToolPage, toolHead, type ToolPageConfig } from "@/components/tool-page";

const c: ToolPageConfig = {
  path: "/short-link-generator",
  name: "Short Link Generator",
  title: "Short Link Generator — Free URL Shortener with Alias",
  description: "Shorten any long URL into a short is.gd link with an optional custom alias. Free, no signup, no account. Use it for SMS, bios and printed material.",
  h1: "Short Link Generator",
  intro: "Paste a long URL and get a short link from the free is.gd service. You can choose your own alias. The link is created when you press the button, so nothing is stored by this site.",
  steps: ["Paste the long URL, including https://.", "Optionally type a custom alias of 5 to 30 letters, numbers or underscores.", "Press Shorten, then copy the short link and test it."],
  aeo: {
    question: "How does a URL shortener work?",
    answer: "A shortener stores your long URL under a short code. When someone opens the short link, the service replies with a redirect to the original address. Click tracking and link editing depend on the provider.",
  },
  sections: [
    {
      h2: "Who sees your link",
      body: <p>When you press Shorten, your URL is sent from your browser to is.gd, which creates the short link. This site does not receive or store it. is.gd's own terms apply, including its right to remove links used for abuse. Do not shorten URLs that contain private tokens or passwords.</p>,
    },
  ],
  pitfalls: [
    { problem: "Shortening a link with a private token in it", fix: "Anyone who guesses or finds the short link can follow it. Never shorten password-reset or private share links." },
    { problem: "Shortening an already shortened link", fix: "Chained redirects are slower, and some email filters treat them as suspicious." },
    { problem: "Relying on a free shortener for printed material", fix: "If the provider ever closes, every printed link breaks. For long-lived print, use a domain you control." },
    { problem: "Skipping UTM tags", fix: "Tag the URL with the UTM link generator first, then shorten it, so you can still see the campaign in analytics." },
  ],
  faqs: [
    { q: "Are is.gd short links permanent?", a: "is.gd states that links do not expire, but they depend on the provider continuing to run the service." },
    { q: "Does it track clicks?", a: "This tool does not. is.gd offers a statistics page for links, but for full analytics use a dedicated service." },
    { q: "Why was my alias rejected?", a: "Aliases must be 5 to 30 characters of letters, numbers or underscores, and must not already be taken." },
  ],
};

export const Route = createFileRoute("/short-link-generator")({
  head: () => toolHead(c),
  component: Page,
});

function Page() {
  const [u, setU] = useState("");
  const [alias, setAlias] = useState("");
  const [out, setOut] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function shorten() {
    const url = u.trim();
    if (!/^https?:\/\//i.test(url)) { setErr("Enter a full URL starting with http:// or https://."); setOut(""); return; }
    setBusy(true); setErr(""); setOut("");
    try {
      const q = new URLSearchParams({ format: "json", url });
      if (alias.trim()) q.set("shorturl", alias.trim());
      const r = await fetch(`https://is.gd/create.php?${q.toString()}`);
      const j = await r.json();
      if (j.shorturl) setOut(j.shorturl); else setErr(j.errormessage || "The service could not shorten this URL.");
    } catch {
      setErr("Could not reach is.gd. Check your connection or try again in a moment.");
    }
    setBusy(false);
  }

  return (
    <ToolPage c={c}>
      <ToolCard>
        <Field label="Long URL">
          <input type="url" className={inputCls} placeholder="https://example.com/very/long/path?with=params" value={u} onChange={(e) => setU(e.target.value)} />
        </Field>
        <Field label="Custom alias (optional)" hint="5 to 30 letters, numbers or underscores.">
          <input className={inputCls} placeholder="spring_sale" value={alias} onChange={(e) => setAlias(e.target.value)} />
        </Field>
        <button type="button" onClick={shorten} disabled={busy || !u.trim()} className="px-4 py-2 rounded-lg bg-gradient-sunset text-white text-sm font-semibold shadow-warm disabled:opacity-40">
          {busy ? "Shortening…" : "Shorten URL"}
        </button>
        {err && <p className="text-sm text-destructive" role="alert">{err}</p>}
        <div>
          <span className="block text-sm font-semibold mb-1.5">Short link</span>
          <OutputBlock value={out} />
        </div>
      </ToolCard>
    </ToolPage>
  );
}
