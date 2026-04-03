import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const SKILL_PATH = resolve(
  import.meta.dir,
  "../../plugins/forge/skills/forge-code/SKILL.md",
);

const content = (() => {
  try {
    return readFileSync(SKILL_PATH, "utf8");
  } catch {
    return "";
  }
})();

describe("forge-code SKILL.md", () => {
  test("file exists and is readable", () => {
    expect(content.length).toBeGreaterThan(0);
  });

  describe("YAML frontmatter", () => {
    test("has valid frontmatter delimiters", () => {
      expect(content.startsWith("---\n")).toBe(true);
      // Second delimiter closes frontmatter
      const secondDelimiter = content.indexOf("---", 4);
      expect(secondDelimiter).toBeGreaterThan(4);
    });

    test("has name field set to forge-code", () => {
      expect(content).toMatch(/^---\n[\s\S]*?name:\s*forge-code[\s\S]*?---/);
    });

    test("has description field", () => {
      expect(content).toMatch(/^---\n[\s\S]*?description:\s*.+[\s\S]*?---/);
    });

    test("has tools field", () => {
      expect(content).toMatch(/^---\n[\s\S]*?tools:\s*\[.+\][\s\S]*?---/);
    });
  });

  describe("entry gate", () => {
    test("documents design.complete as entry gate", () => {
      expect(content).toMatch(/design\.complete/);
    });
  });

  describe("exit gates", () => {
    test("documents tests-pass exit gate", () => {
      expect(content).toMatch(/tests-pass/);
    });

    test("documents lint-clean exit gate", () => {
      expect(content).toMatch(/lint-clean/);
    });

    test("documents code-matches-design exit gate", () => {
      expect(content).toMatch(/code-matches-design/);
    });
  });

  describe("HALT conditions", () => {
    test("documents HALT condition", () => {
      expect(content).toMatch(/HALT/i);
    });

    test("specifies consecutive failure circuit breaker", () => {
      expect(content).toMatch(/consecutive.*fail/i);
    });
  });

  describe("TDD workflow", () => {
    test("references RED phase", () => {
      expect(content).toMatch(/RED/);
    });

    test("references GREEN phase", () => {
      expect(content).toMatch(/GREEN/);
    });

    test("references REFACTOR phase", () => {
      expect(content).toMatch(/REFACTOR/);
    });
  });

  describe("diminishing returns detection", () => {
    test("documents diminishing returns or stuck detection", () => {
      const hasDiminishing = /diminishing/i.test(content);
      const hasStuck = /stuck/i.test(content);
      const hasConsecutiveFail = /consecutive.*fail/i.test(content);
      expect(hasDiminishing || hasStuck || hasConsecutiveFail).toBe(true);
    });
  });

  describe("scope adherence", () => {
    test("references design for scope discipline", () => {
      // Must reference 'design' in context of what to build / scope
      expect(content).toMatch(/design/i);
    });

    test("warns against creating files not in design", () => {
      expect(content).toMatch(/not\s+in\s+(the\s+)?design/i);
    });
  });
});
