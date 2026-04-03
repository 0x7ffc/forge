import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const AGENT_PATH = "plugins/forge/agents/forge-reviewer.md";

describe("forge-reviewer agent definition", () => {
  const content = readFileSync(AGENT_PATH, "utf8");

  const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
  const frontmatter = frontmatterMatch?.[1] ?? "";

  describe("frontmatter", () => {
    test("has YAML frontmatter", () => {
      expect(frontmatterMatch).not.toBeNull();
    });

    test("contains required name", () => {
      expect(frontmatter).toMatch(/^name:\s*forge-reviewer$/m);
    });

    test("contains required description", () => {
      expect(frontmatter).toMatch(
        /^description:\s*Reviews implementation against design, runs QA, captures evidence$/m,
      );
    });

    test("contains required tools", () => {
      expect(frontmatter).toMatch(/^tools:\s*\[Read,\s*Bash,\s*Grep,\s*Glob\]$/m);
    });

    test("contains required skills", () => {
      expect(frontmatter).toMatch(/^skills:\s*\[forge-verify\]$/m);
    });
  });

  describe("tool safety", () => {
    test("does not include Write or Edit", () => {
      expect(frontmatter).not.toMatch(/\bWrite\b/);
      expect(frontmatter).not.toMatch(/\bEdit\b/);
    });

    test("does include Read and Bash", () => {
      expect(frontmatter).toMatch(/\bRead\b/);
      expect(frontmatter).toMatch(/\bBash\b/);
    });
  });

  describe("instructions content", () => {
    test("documents evidence capture", () => {
      expect(content).toMatch(/evidence/i);
      expect(content).toMatch(/\.forge\/artifacts\/verify\//);
    });

    test("documents design cross-reference", () => {
      expect(content).toMatch(/design/i);
      expect(content).toMatch(/cross-reference|compare|match/i);
    });

    test("documents regression checking", () => {
      expect(content).toMatch(/regression/i);
    });

    test("is substantive, not a stub", () => {
      const lineCount = content.split(/\r?\n/).length;
      expect(lineCount).toBeGreaterThan(40);
    });
  });
});
