import { createFileRoute } from "@tanstack/react-router";
import { ToolForm } from "@/components/tool-ui";
import { ToolPage, toolHead, type ToolPageConfig } from "@/components/tool-page";

const c: ToolPageConfig = {
  path: "/direct-download-link-generator",
  name: "Direct Download Link Generator",
  title: "Direct Download Link Generator — Dropbox, OneDrive & Files",
  description: "Convert Dropbox and OneDrive share links to direct download links, or wrap any file URL in download, image, audio, video and PDF embed code. Free.",
  h1: "Direct Download Link Generator",
  intro: "Turn a Dropbox or OneDrive share link into a link that downloads or embeds the file itself, or generate HTML for a download button, image, audio player, video player or PDF viewer.",
  steps: ["Choose what you want: a converted direct link or HTML embed code.", "Paste the share link or the file URL.", "Copy the result. Test it in a private window to confirm it works without signing in."],
  aeo: {
    question: "How do I turn a Dropbox share link into a direct download link?",
    answer: "Change dl=0 to dl=1 at the end of the Dropbox URL to force a download, or to raw=1 to serve the file itself for embedding. If the link has no dl parameter, add ?dl=1.",
  },
  sections: [
    {
      h2: "What this tool can and cannot do",
      body: (
        <>
          <p>This tool never hosts files. It rewrites links to files you already host, so the file must be shared as "anyone with the link" on the original service.</p>
          <p>Dropbox and OneDrive personal links can be converted reliably. Mega encrypts files in the browser, so it cannot produce a plain direct link. For Google Drive use the dedicated Google Drive direct link tool.</p>
        </>
      ),
    },
  ],
  example: {
    intro: "Typical conversions:",
    rows: [
      { input: "https://www.dropbox.com/s/abc123/report.pdf?dl=0", output: "https://www.dropbox.com/s/abc123/report.pdf?dl=1" },
      { input: "Same link, embed mode", output: "https://www.dropbox.com/s/abc123/report.pdf?raw=1" },
      { input: "https://1drv.ms/b/s!AbCd (OneDrive personal)", output: "https://api.onedrive.com/v1.0/shares/u!<encoded-link>/root/content" },
    ],
  },
  pitfalls: [
    { problem: "Converting a link that is still private", fix: "A direct link only works if the original share link opens without signing in. Check it in a private window." },
    { problem: "Relying on the download attribute for other websites' files", fix: "Browsers ignore download on cross-origin links, so the file may open instead of saving. Host the file on your own domain or use the dl=1 style links." },
    { problem: "Hotlinking a file that is large or heavily shared", fix: "Dropbox and OneDrive throttle direct traffic. Use proper hosting for files many people will fetch." },
  ],
  faqs: [
    { q: "Can this create a link for a file on my computer?", a: "No. A shareable link needs the file to be hosted somewhere. Upload it to Dropbox, OneDrive, Drive or your own site first, then convert the link here." },
    { q: "What happened to the image, audio, video and PDF link generators?", a: "They are merged here as the embed code options. A tool cannot produce a shareable link for a local file, but it can produce the correct HTML for a hosted one." },
    { q: "Does a OneDrive for work or school link convert?", a: "Often not. The API trick works for personal OneDrive links; business links usually need a download.aspx URL from SharePoint." },
  ],
};

export const Route = createFileRoute("/direct-download-link-generator")({
  head: () => toolHead(c),
  component: Page,
});

const esc = (s: string) => s.replace(/"/g, "&quot;");

function Page() {
  return (
    <ToolPage c={c}>
      <ToolForm
        fields={[
          { name: "mode", label: "What do you want?", type: "select", default: "dropbox", options: [
            { value: "dropbox", label: "Dropbox share link → direct download (dl=1)" },
            { value: "dropbox-raw", label: "Dropbox share link → embeddable raw link (raw=1)" },
            { value: "onedrive", label: "OneDrive personal link → direct download" },
            { value: "download", label: "HTML download button for a file URL" },
            { value: "image", label: "HTML image tag" },
            { value: "audio", label: "HTML audio player" },
            { value: "video", label: "HTML video player" },
            { value: "pdf", label: "HTML PDF viewer (iframe)" },
          ] },
          { name: "u", label: "Share link or file URL", type: "url", placeholder: "https://www.dropbox.com/s/abc123/report.pdf?dl=0" },
          { name: "label", label: "Button text or alt text / title (for HTML modes)", type: "text", default: "Download" },
        ]}
        build={(v) => {
          const u = String(v.u || "").trim();
          if (!u) return "";
          const label = esc(String(v.label || "File"));
          switch (v.mode) {
            case "dropbox":
            case "dropbox-raw": {
              try {
                const url = new URL(u);
                if (!/dropbox\.com$/.test(url.hostname)) return "";
                url.searchParams.delete("dl"); url.searchParams.delete("raw");
                url.searchParams.set(v.mode === "dropbox" ? "dl" : "raw", "1");
                return url.toString();
              } catch { return ""; }
            }
            case "onedrive": {
              if (!/^https:\/\/(1drv\.ms|onedrive\.live\.com)\//.test(u)) return "";
              const b64 = btoa(u).replace(/=+$/, "").replace(/\//g, "_").replace(/\+/g, "-");
              return `https://api.onedrive.com/v1.0/shares/u!${b64}/root/content`;
            }
            case "image": return `<img src="${esc(u)}" alt="${label}" loading="lazy" style="max-width:100%;height:auto">`;
            case "audio": return `<audio controls preload="none" src="${esc(u)}"></audio>`;
            case "video": return `<video controls preload="metadata" src="${esc(u)}" style="max-width:100%"></video>`;
            case "pdf": return `<iframe src="${esc(u)}#view=FitH" title="${label}" width="100%" height="600" loading="lazy"></iframe>`;
            default: return `<a href="${esc(u)}" download>${label}</a>`;
          }
        }}
        multiline
      />
    </ToolPage>
  );
}
