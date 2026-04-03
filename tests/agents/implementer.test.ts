import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const AGENT_PATH = "plugins/forge/agents/forge-implementer.md";

describe("forge-implementer agent definition", () => {
  const content = readFileSync(AGENT_PATH, "utf8");

  describe("file structure", () => {
    test("file exists and is readable", () => {
      expect(content.length).toBeGreaterThan(0);
    });

    test("has YAML frontmatter between --- markers", () => {
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
    });

    test("frontmatter contains required name", () => {
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
      const frontmatter = frontmatterMatch![1];
      expect(frontmatter).toMatch(/^name:\s*forge-implementer$/m);
    });

    test("frontmatter contains required description", () => {
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
      const frontmatter = frontmatterMatch![1];
      expect(frontmatter).toMatch(
        /^description:\s*Implements code changes following the design specification$/m,
      );
    });

    test("frontmatter contains tools and skills", () => {
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
      const frontmatter = frontmatterMatch![1];
      expect(frontmatter).toMatch(/^tools:\s*\[[^\]]+\]$/m);
      expect(frontmatter).toMatch(/^skills:\s*\[[^\]]+\]$/m);
    });
  });

  describe("write access", () => {
    test("tools include Write and Edit", () => {
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
      const frontmatter = frontmatterMatch![1];
      const toolsLine = frontmatter.match(/^tools:\s*\[([^\]]+)\]$/m);
      expect(toolsLine).not.toBeNull();
      const toolsRaw = toolsLine![1];
      expect(toolsRaw).toMatch(/\bWrite\b/);
      expect(toolsRaw).toMatch(/\bEdit\b/);
      expect(toolsRaw).toMatch(/\bBash\b/);
    });
  });

  describe("instruction content", () => {
    test("documents TDD workflow terminology", () => {
      expect(content).toMatch(/RED|GREEN|REFACTOR|TDD|test.*first/i);
    });

    test("references design as source of truth", () => {
      expect(content).toMatch(/design/i);
    });

    test("documents scope discipline and no deviation", () => {
      expect(content).toMatch(/scope|design.*only|MUST NOT deviate/i);
    });

    test("documents output and error-recovery expectations", () => {
      expect(content).toMatch(/modified files/i);
      expect(content).toMatch(/test results/i);
      expect(content).toMatch(/up to 3 times|3 attempts|three attempts/i);
      expect(content).toMatch(/escalat/i);
    });

    test("is substantive, not a stub", () => {
      const lineCount = content.split(/\r?\n/).length;
      expect(lineCount).toBeGreaterThan(40);
    });
  });
});
