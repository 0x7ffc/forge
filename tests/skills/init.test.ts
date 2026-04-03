import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const SKILL_PATH = "plugins/forge/skills/forge-init/SKILL.md";

describe("forge-init SKILL.md", () => {
  const content = readFileSync(SKILL_PATH, "utf8");

  describe("file structure", () => {
    test("file exists and is readable", () => {
      expect(content.length).toBeGreaterThan(0);
    });

    test("has YAML frontmatter between --- markers", () => {
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
    });

    test("frontmatter contains name field set to forge-init", () => {
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
      const frontmatter = frontmatterMatch![1];
      expect(frontmatter).toMatch(/^name:\s*forge-init$/m);
    });

    test("frontmatter contains description field", () => {
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
      const frontmatter = frontmatterMatch![1];
      expect(frontmatter).toMatch(/^description:\s*.+/m);
    });

    test("frontmatter contains tools field", () => {
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
      const frontmatter = frontmatterMatch![1];
      expect(frontmatter).toMatch(/^tools:\s*.+/m);
    });
  });

  describe("gate conditions", () => {
    test("documents entry gate as empty (first phase)", () => {
      expect(content).toMatch(/entry\s*gate/i);
      expect(content).toMatch(/no\s*(entry\s*)?prerequisites|none|first\s*phase|\[\s*\]/i);
    });

    test("documents exit gate condition: workitem-loaded", () => {
      expect(content).toMatch(/workitem-loaded/);
    });

    test("documents exit gate condition: codebase-mapped", () => {
      expect(content).toMatch(/codebase-mapped/);
    });

    test("documents exit gate condition: readiness-assessed", () => {
      expect(content).toMatch(/readiness-assessed/);
    });
  });

  describe("HALT condition", () => {
    test("documents HALT conditions", () => {
      expect(content).toMatch(/HALT/);
    });
  });

  describe("required content sections", () => {
    test("describes reading work item from configured provider", () => {
      expect(content).toMatch(/configured\s*provider/i);
    });

    test("describes creating forge.yaml state from template", () => {
      expect(content).toMatch(/forge\.yaml/);
      expect(content).toMatch(/template/i);
    });

    test("describes codebase mapping", () => {
      expect(content).toMatch(/codebase/i);
      expect(content).toMatch(/map/i);
    });

    test("describes complexity assessment levels", () => {
      expect(content).toMatch(/TRIVIAL/);
      expect(content).toMatch(/MEDIUM/);
      expect(content).toMatch(/COMPLEX/);
    });

    test("describes context-map artifact", () => {
      expect(content).toMatch(/context-map/);
    });

    test("describes readiness-assessment artifact", () => {
      expect(content).toMatch(/readiness-assessment/);
    });

    test("describes forge-log.jsonl entry", () => {
      expect(content).toMatch(/forge-log\.jsonl/);
    });
  });
});
