import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const SKILL_PATH = new URL(
  "../../plugins/forge/skills/forge-submit/SKILL.md",
  import.meta.url,
);

describe("forge-submit SKILL.md", () => {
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

    test("frontmatter contains name: forge-submit", () => {
      content = readFileSync(SKILL_PATH, "utf8");
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
      const frontmatter = frontmatterMatch![1];
      expect(frontmatter).toMatch(/^name:\s*forge-submit$/m);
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
    test("documents verify.complete as entry gate", () => {
      content = readFileSync(SKILL_PATH, "utf8");
      expect(content).toContain("verify.complete");
    });
  });

  describe("exit gates", () => {
    test("documents pr-created exit condition", () => {
      content = readFileSync(SKILL_PATH, "utf8");
      expect(content).toContain("pr-created");
    });

    test("documents review-addressed exit condition", () => {
      content = readFileSync(SKILL_PATH, "utf8");
      expect(content).toContain("review-addressed");
    });
  });

  describe("HALT condition", () => {
    test("contains HALT condition", () => {
      content = readFileSync(SKILL_PATH, "utf8");
      expect(content).toMatch(/HALT/);
    });
  });

  describe("review and feedback", () => {
    test("review language appears multiple times", () => {
      content = readFileSync(SKILL_PATH, "utf8");
      const reviewMatches = content.match(/review/gi);
      expect(reviewMatches).not.toBeNull();
      expect(reviewMatches!.length).toBeGreaterThanOrEqual(2);
    });

    test("documents feedback loop back to code phase", () => {
      content = readFileSync(SKILL_PATH, "utf8");
      expect(content).toMatch(/feedback|re-enter|loop/i);
    });
  });

  describe("evidence attachment", () => {
    test("documents evidence attachment or linking", () => {
      content = readFileSync(SKILL_PATH, "utf8");
      expect(content).toMatch(/evidence/i);
    });
  });
});
