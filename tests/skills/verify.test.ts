import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const SKILL_PATH = resolve(
  import.meta.dir,
  "../../plugins/forge/skills/forge-verify/SKILL.md",
);

describe("forge-verify SKILL.md", () => {
  let content: string;

  test("file exists and can be read", () => {
    content = readFileSync(SKILL_PATH, "utf8");
    expect(content.length).toBeGreaterThan(0);
  });

  test("has YAML frontmatter with name and description", () => {
    content = readFileSync(SKILL_PATH, "utf8");
    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
    expect(frontmatterMatch).not.toBeNull();

    const frontmatter = frontmatterMatch![1];
    expect(frontmatter).toContain("name: forge-verify");
    expect(frontmatter).toMatch(/description:\s*.+/);
  });

  test("documents entry gate: code.complete", () => {
    content = readFileSync(SKILL_PATH, "utf8");
    expect(content).toContain("code.complete");
  });

  test("documents exit gates: qa-evidence-captured and no-regressions", () => {
    content = readFileSync(SKILL_PATH, "utf8");
    expect(content).toContain("qa-evidence-captured");
    expect(content).toContain("no-regressions");
  });

  test("documents HALT condition", () => {
    content = readFileSync(SKILL_PATH, "utf8");
    const lower = content.toLowerCase();
    expect(lower).toContain("halt");
  });

  test("includes evidence capture instructions (multiple occurrences)", () => {
    content = readFileSync(SKILL_PATH, "utf8");
    const lower = content.toLowerCase();
    const evidenceCount = (lower.match(/evidence/g) || []).length;
    expect(evidenceCount).toBeGreaterThanOrEqual(3);
  });

  test("references evidence types: screenshot, output, or log", () => {
    content = readFileSync(SKILL_PATH, "utf8");
    const lower = content.toLowerCase();
    const hasScreenshot = lower.includes("screenshot");
    const hasOutput = lower.includes("output");
    const hasLog = lower.includes("log");
    expect(hasScreenshot || hasOutput || hasLog).toBe(true);
  });

  test("includes regression language", () => {
    content = readFileSync(SKILL_PATH, "utf8");
    const lower = content.toLowerCase();
    expect(lower).toContain("regression");
  });
});
