import { createFileRoute } from "@tanstack/react-router";

import { ToolLayout } from "@/components/ToolLayout";
import { buildYouTube } from "@/lib/link-builders";
import {
  ToolHero, ToolCard, Field, inputCls, OutputBlock, HowToUse, FaqSection,
  WorkedExample, Pitfalls, Breadcrumbs, buildHead, AeoBlock, ToolForm,
} from "@/components/tool-ui";

const FAQS = [{"q": "Where do I find my channel ID?", "a": "In YouTube Studio under Settings → Channel → Advanced settings. It starts with UC and is 24 characters long. You can also just use your @handle."}, {"q": "Does autoplay work on mobile?", "a": "Mobile browsers usually require a user gesture; autoplay may be blocked."}, {"q": "How do I link to a specific moment?", "a": "Enter a start time like 1:30 and the tool converts it to seconds: t=90s on watch links, t=90 on youtu.be links and start=90 on embed URLs."}, {"q": "Will the subscribe modal appear for everyone?", "a": "Only for users signed in to YouTube. Others see the channel page."}, {"q": "Can I shorten youtu.be links further?", "a": "Yes — pass the URL into the short-link generator."}];
const STEPS = ["Paste a video URL or 11-character video ID, or switch to the subscribe type and enter a channel ID or @handle.", "Optionally set a start time or enable autoplay.", "Copy the URL.", "Share in descriptions, emails, embeds or QR codes."];
const TITLE = "YouTube Link Generator — Timestamp, Autoplay, Subscribe";
const DESC = "Create YouTube links that start at a timestamp, autoplay, or prompt viewers to subscribe to your channel. Paste a video URL or ID. Free tool.";

export const Route = createFileRoute("/youtube-link-generator")({
  head: () => buildHead({
    title: TITLE, description: DESC, path: "/youtube-link-generator",
    name: "YouTube Link Generator", faqs: FAQS,
    breadcrumbs: [{ name: "Link Generator", item: "/" }, { name: "YouTube Link Generator", item: "/youtube-link-generator" }],
  }),
  component: Page,
});

function Page() {
  return (
    <ToolLayout>
      <Breadcrumbs trail={[{ label: "Link Generator", to: "/" }, { label: "YouTube Link Generator" }]} />
      <ToolHero h1={"YouTube Link Generator (Subscribe, Timestamp, Autoplay)"} intro={"Build YouTube URLs with auto-subscribe, timestamps and autoplay parameters from a video URL or ID."} />

      <ToolForm
        fields={[
          { name: "kind", label: "Link type", type: "select", default: "watch", options: [
            { value: "watch", label: "Watch link (youtube.com/watch)" }, { value: "short", label: "Short link (youtu.be)" },
            { value: "embed", label: "Embed URL for an iframe" }, { value: "nocookie", label: "Privacy-enhanced embed (youtube-nocookie.com)" },
            { value: "subscribe", label: "Subscribe prompt for a channel" },
          ] },
          { name: "video", label: "Video URL or ID", type: "text", placeholder: "https://youtu.be/dQw4w9WgXcQ" },
          { name: "time", label: "Start time", type: "text", placeholder: "1:30, 90 or 1m30s" },
          { name: "channel", label: "Channel ID (UC…) or @handle", type: "text", placeholder: "@YouTube" },
          { name: "auto", label: "Autoplay", type: "checkbox" },
        ]}
        showIf={{ video: (v) => v.kind !== "subscribe", time: (v) => v.kind !== "subscribe", auto: (v) => v.kind !== "subscribe", channel: (v) => v.kind === "subscribe" }}
        build={(v) => buildYouTube({ kind: v.kind, video: v.video, time: v.time, channel: v.channel, autoplay: v.auto }).url}
        notes={(v) => buildYouTube({ kind: v.kind, video: v.video, time: v.time, channel: v.channel, autoplay: v.auto }).note}
      />

      <HowToUse heading={"How to use the youtube link generator"} steps={STEPS} />

      <AeoBlock
        question={"How do I create a YouTube auto-subscribe link?"}
        answer={"Append `?sub_confirmation=1` to your channel URL, such as `https://www.youtube.com/@yourhandle?sub_confirmation=1` or `https://www.youtube.com/channel/CHANNEL_ID?sub_confirmation=1`. A signed-in viewer sees a prompt to subscribe."}
       
      />


      <WorkedExample intro={"One video, linked three ways: at a timestamp, as an embed, and with a subscribe prompt."} rows={[{"input": "Short link, start 1:30", "output": "https://youtu.be/dQw4w9WgXcQ?t=90"}, {"input": "Embed form", "output": "https://www.youtube.com/embed/dQw4w9WgXcQ?start=90"}, {"input": "Subscribe prompt", "output": "https://www.youtube.com/@YouTube?sub_confirmation=1"}]} note={"The t= parameter takes seconds in a youtu.be link but the embed path wants start=; mixing them is why timestamps often fail."} />

      <Pitfalls items={[{"problem": "Using watch?v= in an iframe", "fix": "It refuses to frame. Only /embed/ works as an embed source."}, {"problem": "Timestamps written as 1:30", "fix": "The parameter takes seconds (90), or the 1m30s form. A colon is ignored."}, {"problem": "Copying a link with a playlist id", "fix": "Viewers get pulled into a whole playlist instead of the one video you meant."}, {"problem": "Autoplay embeds", "fix": "Blocked unless muted, and it hurts page performance scores either way."}]} />

      <FaqSection items={FAQS} heading={"FAQ"} />


    </ToolLayout>
  );
}
