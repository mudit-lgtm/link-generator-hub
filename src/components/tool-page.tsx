import type { ReactNode } from "react";
import { ToolLayout } from "@/components/ToolLayout";
import {
  ToolHero, FaqSection, HowToUse, WorkedExample, Pitfalls, AeoBlock, Breadcrumbs, buildHead,
} from "@/components/tool-ui";

export type ToolPageConfig = {
  path: string;
  name: string;            // schema name + breadcrumb label
  title: string;           // <title>, 30-65 chars
  description: string;     // meta description, 110-160 chars
  h1: string;
  intro: string;
  steps: string[];
  aeo?: { question: string; answer: string };
  example?: { intro: string; rows: { input: string; output: string }[]; note?: string };
  pitfalls: { problem: string; fix: string }[];
  faqs: { q: string; a: string }[];
  /** Extra explanatory sections shown after the tool (unique, tool-specific copy). */
  sections?: { h2: string; body: ReactNode }[];
};

export function toolHead(c: ToolPageConfig) {
  return buildHead({
    title: c.title, description: c.description, path: c.path, name: c.name, faqs: c.faqs,
    breadcrumbs: [{ name: "Link Generator", item: "/" }, { name: c.name, item: c.path }],
  });
}

export function ToolPage({ c, children }: { c: ToolPageConfig; children: ReactNode }) {
  return (
    <ToolLayout>
      <Breadcrumbs trail={[{ label: "Link Generator", to: "/" }, { label: c.name }]} />
      <ToolHero h1={c.h1} intro={c.intro} />
      {children}
      <HowToUse heading={`How to use the ${c.name.toLowerCase()}`} steps={c.steps} />
      {c.aeo && <AeoBlock question={c.aeo.question} answer={c.aeo.answer} />}
      {c.sections?.map((s) => (
        <section key={s.h2} className="mt-10">
          <h2 className="text-xl md:text-2xl font-bold mb-3">{s.h2}</h2>
          <div className="text-sm md:text-base text-foreground/80 leading-relaxed space-y-3">{s.body}</div>
        </section>
      ))}
      {c.example && <WorkedExample intro={c.example.intro} rows={c.example.rows} note={c.example.note} />}
      <Pitfalls items={c.pitfalls} />
      <FaqSection items={c.faqs} heading="FAQ" />
    </ToolLayout>
  );
}
