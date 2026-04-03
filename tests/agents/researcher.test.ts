import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const AGENT_PATH = "plugins/forge/agents/forge-researcher.md";

describe("forge-researcher agent definition", () => {
  const content = readFileSync(AGENT_PATH, "utf8");

  const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
  const frontmatter = frontmatterMatch?.[1] ?? "";

  describe("frontmatter", () => {
    test("has YAML frontmatter", () => {
      expect(frontmatterMatch).not.toBeNull();
    });

    test("contains required name", () => {
      expect(frontmatter).toMatch(/^name:\s*forge-researcher$/m);
    });

    test("contains required description", () => {
      expect(frontmatter).toMatch(
        /^description:\s*Gathers context, reads documentation, analyzes codebase for Forge phases$/m,
      );
    });

    test("contains tools field", () => {
      expect(frontmatter).toMatch(/^tools:\s*\[[^\]]+\]$/m);
    });

    test("contains skills field with init and validate", () => {
      expect(frontmatter).toMatch(/^skills:\s*\[forge-init,\s*forge-validate\]$/m);
    });
  });

  describe("tool safety", () => {
    test("includes read-oriented tools", () => {
      expect(frontmatter).toMatch(/tools:\s*\[[^\]]*Read[^\]]*\]/);
      expect(frontmatter).toMatch(/tools:\s*\[[^\]]*Grep[^\]]*\]/);
    });

    test("does not include write or edit tools", () => {
      expect(frontmatter).not.toMatch(/\bWrite\b/);
      expect(frontmatter).not.toMatch(/\bEdit\b/);
    });

    test("does not include destructive shell tool entries", () => {
      expect(frontmatter).not.toMatch(/\bDelete\b/);
      expect(frontmatter).not.toMatch(/\bRemove\b/);
    });
  });

  describe("instructions content", () => {
    test("mentions orchestrator invocation context", () => {
      expect(content).toMatch(/orchestrator/i);
      expect(content).toMatch(/init/i);
      expect(content).toMatch(/validate/i);
    });

    test("describes structured findings output with file paths and relevance", () => {
      expect(content).toMatch(/structured findings/i);
      expect(content).toMatch(/file paths?/i);
      expect(content).toMatch(/relevance score/i);
    });
  });
});
