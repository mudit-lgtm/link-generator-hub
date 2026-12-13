import { describe, it, expect } from "vitest";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { ALL_PATHS } from "../src/lib/seo-keywords";
import { TOOLS, RELATED, toolByPath } from "../src/lib/tools";

const routeSrc = (path: string) => readFileSync(`src/routes/${path === "/" ? "index" : path.slice(1)}.tsx`, "utf8");
const redirects = [...readFileSync("netlify.toml", "utf8").matchAll(/from = "([^"]+)"\n\s+to = "([^"]+)"/g)].map((m) => ({ from: m[1], to: m[2] }));

describe("page registry", () => {
  it("every registered path has a route file", () => {
    for (const p of ALL_PATHS) expect(existsSync(`src/routes/${p === "/" ? "index" : p.slice(1)}.tsx`), p).toBe(true);
  });

  it("every *-generator route file is registered (no orphan pages)", () => {
    const files = readdirSync("src/routes").filter((f) => /-generator\.tsx$/.test(f)).map((f) => "/" + f.replace(".tsx", ""));
    for (const f of files) expect(ALL_PATHS, f).toContain(f);
  });

  it("titles are 30-65 chars and descriptions 110-160 chars", () => {
    for (const p of ALL_PATHS) {
      const s = routeSrc(p);
      const title = s.match(/const TITLE =\s*"([^"]+)"/)?.[1] ?? s.match(/title: "([^"]+)"/)?.[1];
      const desc = s.match(/const DESC =\s*"([^"]+)"/)?.[1] ?? s.match(/description: "([^"]+)"/)?.[1];
      expect(title, `${p} title`).toBeTruthy();
      expect(title!.length, `${p} title length`).toBeGreaterThanOrEqual(30);
      expect(title!.length, `${p} title length`).toBeLessThanOrEqual(65);
      expect(desc!.length, `${p} desc length`).toBeGreaterThanOrEqual(110);
      expect(desc!.length, `${p} desc length`).toBeLessThanOrEqual(160);
    }
  });

  it("titles are unique", () => {
    const titles = ALL_PATHS.map((p) => routeSrc(p).match(/(?:const TITLE =\s*|title: )"([^"]+)"/)?.[1]);
    expect(new Set(titles).size).toBe(titles.length);
  });
});

describe("interlinking", () => {
  it("related-tool targets exist and are not self links", () => {
    for (const [from, tos] of Object.entries(RELATED)) {
      expect(toolByPath(from), from).toBeTruthy();
      for (const t of tos) { expect(toolByPath(t), `${from} -> ${t}`).toBeTruthy(); expect(t).not.toBe(from); }
    }
  });

  it("every tool is linked from at least 2 other tools' related lists", () => {
    for (const t of TOOLS) {
      const n = Object.entries(RELATED).filter(([from, tos]) => from !== t.to && tos.includes(t.to)).length;
      expect(n, t.to).toBeGreaterThanOrEqual(2);
    }
  });

  it("redirect targets are live pages and no redirect source is still a page", () => {
    for (const r of redirects) {
      if (r.from === "/qa") continue;
      expect(ALL_PATHS, `${r.from} -> ${r.to}`).toContain(r.to);
      expect(ALL_PATHS).not.toContain(r.from);
    }
  });

  it("no source file links to a redirected (retired) path", () => {
    const retired = redirects.map((r) => r.from);
    const files = readdirSync("src/routes").filter((f) => f.endsWith(".tsx")).map((f) => `src/routes/${f}`).concat(["src/components/ToolLayout.tsx", "src/lib/tools.ts"]);
    for (const f of files) {
      const s = readFileSync(f, "utf8");
      for (const r of retired) expect(s.includes(`"${r}"`), `${f} links ${r}`).toBe(false);
    }
  });
});
