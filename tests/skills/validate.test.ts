import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const SKILL_PATH = new URL(
  "../../plugins/forge/skills/forge-validate/SKILL.md",
  import.meta.url,
);

describe("forge-validate SKILL.md", () => {
  let content: string;

  test("SKILL.md exists and can be read", () => {
    content = readFileSync(SKILL_PATH, "utf8");
    expect(content.length).toBeGreaterThan(0);
  });

  describe("YAML frontmatter", () => {
    test("has valid frontmatter between --- markers", () => {
      content = readFileSync(SKILL_PATH, "utf8");
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
    });

    test("frontmatter contains name: forge-validate", () => {
      content = readFileSync(SKILL_PATH, "utf8");
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
      const frontmatter = frontmatterMatch![1];
      expect(frontmatter).toMatch(/^name:\s*forge-validate$/m);
    });

    test("frontmatter contains description field", () => {
      content = readFileSync(SKILL_PATH, "utf8");
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
      const frontmatter = frontmatterMatch![1];
      expect(frontmatter).toMatch(/^description:\s*.+/m);
    });

    test("frontmatter contains tools field", () => {
      content = readFileSync(SKILL_PATH, "utf8");
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
      const frontmatter = frontmatterMatch![1];
      expect(frontmatter).toMatch(/^tools:\s*.+/m);
    });
  });

  describe("entry gate", () => {
    test("documents init.complete as entry gate", () => {
      content = readFileSync(SKILL_PATH, "utf8");
      expect(content).toContain("init.complete");
    });
  });

  describe("exit gates", () => {
    test("documents requirements-clear exit condition", () => {
      content = readFileSync(SKILL_PATH, "utf8");
      expect(content).toContain("requirements-clear");
    });

    test("documents scope-bounded exit condition", () => {
      content = readFileSync(SKILL_PATH, "utf8");
      expect(content).toContain("scope-bounded");
    });
  });

  describe("HALT condition", () => {
    test("contains HALT condition for ambiguities", () => {
      content = readFileSync(SKILL_PATH, "utf8");
      expect(content).toMatch(/HALT/);
    });
  });
});
