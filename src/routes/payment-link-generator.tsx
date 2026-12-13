import { createFileRoute } from "@tanstack/react-router";
import { ToolForm } from "@/components/tool-ui";
import { ToolPage, toolHead, type ToolPageConfig } from "@/components/tool-page";

const c: ToolPageConfig = {
  path: "/payment-link-generator",
  name: "Payment Link Generator",
  title: "Payment Link Generator — PayPal.Me, Venmo, Cash App, UPI",
  description: "Create PayPal.Me, Venmo, Cash App and UPI payment request links with a preset amount and note. Share by text, email or QR code. Free, no signup.",
  h1: "Payment Link Generator",
  intro: "Generate a payment request link for PayPal.Me, Venmo, Cash App or UPI. The amount and note are filled in so the payer only has to confirm.",
  steps: ["Select the payment app.", "Enter your username, $cashtag or UPI ID.", "Add an optional amount and note, then copy the link or turn it into a QR code."],
  aeo: {
    question: "How do I create a PayPal.Me or Cash App payment link?",
    answer: "PayPal.Me links look like paypal.me/USERNAME/25USD and Cash App links like cash.app/$CASHTAG/25. Add the amount after the username to prefill it. Venmo and UPI use query parameters for amount and note.",
  },
  example: {
    intro: "A $25 payment request for \"Invoice 1042\":",
    rows: [
      { input: "PayPal.Me — acmestudio, 25, USD", output: "https://paypal.me/acmestudio/25USD" },
      { input: "Cash App — $acmestudio, 25", output: "https://cash.app/$acmestudio/25" },
      { input: "Venmo — acmestudio, 25, note", output: "venmo://paycharge?txn=pay&recipients=acmestudio&amount=25&note=Invoice%201042" },
      { input: "UPI — acme@okhdfcbank, 499 INR", output: "upi://pay?pa=acme@okhdfcbank&pn=Acme&am=499&cu=INR&tn=Invoice%201042" },
    ],
    note: "UPI and Venmo deep links open the installed app. They do not open on desktop.",
  },
  pitfalls: [
    { problem: "Sharing a Venmo or UPI deep link on desktop", fix: "These links need the mobile app. For web pages, use the Venmo profile link or show a QR code." },
    { problem: "Forgetting the currency on PayPal.Me", fix: "Add a currency code such as USD or EUR after the amount, otherwise PayPal uses the payer's default." },
    { problem: "Typing the wrong UPI ID", fix: "UPI links send money to exactly the ID you enter. Test with a small amount first." },
  ],
  faqs: [
    { q: "Is this safe to use?", a: "The tool only builds a link in your browser. Money moves through PayPal, Venmo, Cash App or your UPI app, never through this site." },
    { q: "Can I prefill the amount?", a: "Yes for PayPal.Me, Cash App, Venmo and UPI. Leave it blank if you want the payer to choose." },
    { q: "Where did the old Cash App, Venmo, PayPal.Me and UPI pages go?", a: "They are merged into this page, since all four produce the same kind of link." },
  ],
};

export const Route = createFileRoute("/payment-link-generator")({
  head: () => toolHead(c),
  component: Page,
});

function Page() {
  const e = encodeURIComponent;
  return (
    <ToolPage c={c}>
      <ToolForm
        fields={[
          { name: "app", label: "Payment app", type: "select", default: "paypal", options: [
            { value: "paypal", label: "PayPal.Me" }, { value: "cashapp", label: "Cash App" },
            { value: "venmo", label: "Venmo (app link)" }, { value: "venmoweb", label: "Venmo (profile page)" }, { value: "upi", label: "UPI (India)" },
          ] },
          { name: "user", label: "Username, $cashtag or UPI ID", type: "text", placeholder: "acmestudio" },
          { name: "amount", label: "Amount (optional)", type: "number", placeholder: "25" },
          { name: "cur", label: "Currency (PayPal.Me only)", type: "select", default: "USD", options: ["USD", "EUR", "GBP", "CAD", "AUD"].map((x) => ({ value: x, label: x })) },
          { name: "note", label: "Note (optional)", type: "text", placeholder: "Invoice 1042" },
          { name: "pn", label: "Payee name (UPI only)", type: "text", placeholder: "Acme Studio" },
        ]}
        build={(v) => {
          const u = String(v.user || "").trim().replace(/^[$@]/, "").replace(/^https?:\/\/[^/]+\/(u\/)?/, "");
          if (!u) return "";
          const amt = v.amount ? String(v.amount) : "";
          switch (v.app) {
            case "cashapp": return `https://cash.app/$${u}${amt ? `/${amt}` : ""}`;
            case "venmo": return `venmo://paycharge?txn=pay&recipients=${e(u)}${amt ? `&amount=${amt}` : ""}${v.note ? `&note=${e(String(v.note))}` : ""}`;
            case "venmoweb": return `https://venmo.com/u/${e(u)}`;
            case "upi": {
              const q = [`pa=${u}`, v.pn ? `pn=${e(String(v.pn))}` : "", amt ? `am=${amt}` : "", "cu=INR", v.note ? `tn=${e(String(v.note))}` : ""].filter(Boolean);
              return `upi://pay?${q.join("&")}`;
            }
            default: return `https://paypal.me/${e(u)}${amt ? `/${amt}${v.cur}` : ""}`;
          }
        }}
      />
    </ToolPage>
  );
}
