import { createFileRoute } from "@tanstack/react-router";

import { ToolLayout } from "@/components/ToolLayout";
import {
  ToolHero, ToolCard, Field, inputCls, OutputBlock, HowToUse, FaqSection,
  WorkedExample, Pitfalls, Breadcrumbs, buildHead, AeoBlock, ToolForm,
} from "@/components/tool-ui";
import { SEO } from "@/lib/seo-keywords";

const KW = SEO["/magnet-link-generator"]?.keywords ?? [];

const FAQS = [{"q": "What is an info hash?", "a": "A SHA-1 (40 hex chars) or base32 (32 chars) fingerprint of the torrent's metadata. It uniquely identifies the swarm."}, {"q": "Are trackers required?", "a": "No — DHT and PEX can discover peers — but trackers speed up initial connection."}, {"q": "Can I add a web seed?", "a": "Yes, append `&ws=https://your-mirror/file` to fall back to HTTP if peers are scarce."}, {"q": "Is sharing a magnet legal?", "a": "Magnet URIs are just identifiers. Legality depends on the content, not the link format."}, {"q": "Why isn't my client connecting?", "a": "Check that the hash is correct and add at least one healthy public tracker."}];
const STEPS = ["Paste the 40-character info hash from your torrent.", "Add a display name to help your peers identify the content.", "Paste public trackers, one per line.", "Copy the assembled magnet URI."];
const TITLE = "Magnet Link Generator — Build a Magnet URI from a Hash";
const DESC = "Build a magnet URI from a BitTorrent info hash with display name and trackers, with the hash checked for the right length. Free, in your browser.";

export const Route = createFileRoute("/magnet-link-generator")({
  head: () => buildHead({
    title: TITLE, description: DESC, path: "/magnet-link-generator",
    name: "Magnet Link Generator", faqs: FAQS,
    breadcrumbs: [{ name: "Link Generator", item: "/" }, { name: "Magnet Link Generator", item: "/magnet-link-generator" }],
  }),
  component: Page,
});

function Page() {
  return (
    <ToolLayout>
      <Breadcrumbs trail={[{ label: "Link Generator", to: "/" }, { label: "Magnet Link Generator" }]} />
      <ToolHero h1={"BitTorrent Magnet Link Generator"} intro={"Assemble a magnet URI from a BitTorrent info hash, display name and tracker list. No torrent file required."} keywords={KW} />

      <ToolForm
        fields={[{"name": "hash", "label": "Info hash (40-char SHA-1 or 32-char base32)", "type": "text", "placeholder": "e.g. c12fe1c06bba254a9dc9f519b335aa7c1367a88a"}, {"name": "dn", "label": "Display name", "type": "text", "placeholder": "my-release-name"}, {"name": "tr", "label": "Trackers (one per line)", "type": "textarea", "placeholder": "udp://tracker.opentrackr.org:1337/announce"}]}
        build={(v) => { const hh=String(v.hash||'').trim().replace(/^magnet:\?xt=urn:btih:/i,'').split('&')[0]; if(!/^([0-9a-fA-F]{40}|[A-Za-z2-7]{32})$/.test(hh)) return ''; const trs=(v.tr||'').split(/\r?\n/).filter(Boolean).map((t: string)=>'&tr='+encodeURIComponent(t.trim())).join(''); const dn=v.dn?'&dn='+encodeURIComponent(v.dn):''; return `magnet:?xt=urn:btih:${hh}${dn}${trs}`; }}
        
      />

      <HowToUse heading={"How to use the magnet link generator"} steps={STEPS} />

      <AeoBlock
        question={"What is a magnet link?"}
        answer={"A magnet link is a URI starting with `magnet:?xt=urn:btih:` followed by a BitTorrent info hash, optional display name (`dn=`) and tracker addresses (`tr=`). Clients use it instead of downloading a .torrent file."}
        keywords={KW}
      />


      <WorkedExample intro={"A magnet URI assembled from an info hash for a file you are distributing yourself."} rows={[{"input": "Info hash 40 hex characters", "output": "magnet:?xt=urn:btih:<hash>"}, {"input": "Plus display name", "output": "&dn=ubuntu-24.04-desktop-amd64.iso"}, {"input": "Plus tracker", "output": "&tr=udp%3A%2F%2Ftracker.example.org%3A6969"}]} note={"Without at least one tracker or DHT enabled in the client, a magnet link finds no peers and appears to hang."} />

      <Pitfalls items={[{"problem": "Sharing copyrighted material", "fix": "Only distribute files you own or that carry a licence permitting it. This tool is for your own releases and open-source images."}, {"problem": "Hash in the wrong format", "fix": "btih accepts 40-character hex or 32-character base32. Mixed or truncated hashes fail silently."}, {"problem": "No display name", "fix": "The download shows as the raw hash in the client, which looks like malware to most people."}, {"problem": "Dead trackers", "fix": "Include two or three current public trackers; a single stale one leaves the torrent stuck at 0%."}]} />

      <FaqSection items={FAQS} keywords={KW} heading={"FAQ"} />


    </ToolLayout>
  );
}
