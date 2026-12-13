import { createFileRoute } from "@tanstack/react-router";

import { ToolLayout } from "@/components/ToolLayout";
import { buildDriveLink } from "@/lib/link-builders";
import {
  ToolHero, ToolCard, Field, inputCls, OutputBlock, HowToUse, FaqSection,
  WorkedExample, Pitfalls, Breadcrumbs, buildHead, AeoBlock, ToolForm,
} from "@/components/tool-ui";

const FAQS = [{"q": "Why doesn't the regular Google Drive link download directly?", "a": "Drive defaults to a preview page so it can scan files for malware. The direct URL bypasses that step for files you own and trust."}, {"q": "Does the file have to be public?", "a": "Yes — set sharing to ‘Anyone with the link’ in Drive, otherwise recipients hit a login wall."}, {"q": "Will huge files work?", "a": "Files over ~100 MB show a ‘can't scan for viruses’ confirm screen. That's a Google limit, not this tool."}, {"q": "Is it safe to share direct Drive links publicly?", "a": "Anyone with the URL can download. Only share files you intend to be public."}, {"q": "Can I use this for Google Docs or Sheets?", "a": "Yes. Paste a Docs, Sheets or Slides link and the tool builds the export URL, as a PDF or as a Word, Excel or PowerPoint file."}];
const STEPS = ["Open the file in Google Drive and click Share → ‘Anyone with the link’.", "Copy the share URL from the browser address bar.", "Paste it above to get the direct download link.", "Send the new link by email, SMS or QR code."];
const TITLE = "Google Drive Direct Link Generator — Download Link";
const DESC = "Convert a Google Drive share link into a direct download link using the file ID. Works for files shared with anyone with the link. Free tool.";

export const Route = createFileRoute("/google-drive-direct-link-generator")({
  head: () => buildHead({
    title: TITLE, description: DESC, path: "/google-drive-direct-link-generator",
    name: "Google Drive Direct Link Generator", faqs: FAQS,
    breadcrumbs: [{ name: "Link Generator", item: "/" }, { name: "Google Drive Direct Link Generator", item: "/google-drive-direct-link-generator" }],
  }),
  component: Page,
});

function Page() {
  return (
    <ToolLayout>
      <Breadcrumbs trail={[{ label: "Link Generator", to: "/" }, { label: "Google Drive Direct Link Generator" }]} />
      <ToolHero h1={"Google Drive Direct Download Link Generator"} intro={"Convert any Google Drive share URL into a one-click direct download link. Paste the share URL and copy the direct link instantly."} />

      <ToolForm
        fields={[
          { name: "u", label: "Google Drive, Docs, Sheets or Slides share link", type: "text", placeholder: "https://drive.google.com/file/d/FILE_ID/view?usp=sharing" },
          { name: "mode", label: "Output", type: "select", default: "download", options: [{ value: "download", label: "Direct download link" }, { value: "preview", label: "Embeddable preview link (for iframes)" }] },
          { name: "office", label: "Export Docs, Sheets and Slides as Office files (otherwise PDF)", type: "checkbox" },
        ]}
        build={(v) => buildDriveLink(String(v.u || ""), v.mode, !!v.office).url}
        notes={(v) => buildDriveLink(String(v.u || ""), v.mode, !!v.office).note}
      />

      <HowToUse heading={"How to use the google drive direct link generator"} steps={STEPS} />

      <AeoBlock
        question={"How do I make a Google Drive direct download link?"}
        answer={"Replace the share URL `https://drive.google.com/file/d/FILE_ID/view` with `https://drive.google.com/uc?export=download&id=FILE_ID`. This tool extracts the file ID and builds the direct link automatically."}
       
      />


      <WorkedExample intro={"Turning a Drive share link into one that starts the download instead of opening a preview."} rows={[{"input": "https://drive.google.com/file/d/1AbC.../view?usp=sharing", "output": "https://drive.google.com/uc?export=download&id=1AbC..."}, {"input": "An open?id= style link", "output": "Same result: the file ID is what matters, not the link format. Folder links show a message because folders cannot be downloaded directly."}, {"input": "A Google Doc link", "output": "https://docs.google.com/document/d/DOC_ID/export?format=pdf"}]} note={"Files above roughly 100 MB show a virus-scan interstitial before downloading; that is Google's behaviour and cannot be bypassed by the link format."} />

      <Pitfalls items={[{"problem": "Sharing set to \"restricted\"", "fix": "The direct link will hit a sign-in wall. Set access to anyone with the link before sharing."}, {"problem": "Using Drive as a CDN for a website", "fix": "Drive applies per-file quotas and will start returning errors on a popular download. Use real hosting for assets."}, {"problem": "Linking Docs, Sheets or Slides", "fix": "Native Google files need an /export?format=pdf style URL instead; uc?export=download is for uploaded files."}, {"problem": "Moving the file afterwards", "fix": "Moving is fine \u2014 the ID is stable \u2014 but re-uploading creates a new ID and breaks every published link."}]} />

      <FaqSection items={FAQS} heading={"FAQ"} />


    </ToolLayout>
  );
}
