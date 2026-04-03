import { describe, expect, test } from "bun:test";
import { readFileSync, existsSync } from "node:fs";

const SKILL_PATH = "plugins/forge/skills/forge-meta-harness/SKILL.md";
const TRACE_PATH = "src/contracts/trace.ts";
const INDEX_PATH = "src/contracts/index.ts";

describe("forge-meta-harness SKILL.md", () => {
  describe("file structure", () => {
    test("SKILL.md file exists at expected path", () => {
      expect(existsSync(SKILL_PATH)).toBe(true);
    });

    test("has YAML frontmatter between --- markers", () => {
      const content = readFileSync(SKILL_PATH, "utf8");
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
    });

    test("frontmatter name is forge-meta-harness", () => {
      const content = readFileSync(SKILL_PATH, "utf8");
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
      const frontmatter = frontmatterMatch![1];
      expect(frontmatter).toMatch(/^name:\s*forge-meta-harness$/m);
    });

    test("description mentions trace or execution analysis", () => {
      const content = readFileSync(SKILL_PATH, "utf8");
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
      const frontmatter = frontmatterMatch![1];
      expect(frontmatter).toMatch(/description:\s*".*(?:trace|execution).*"/i);
    });

    test("tools include Read and Grep", () => {
      const content = readFileSync(SKILL_PATH, "utf8");
      const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
      expect(frontmatterMatch).not.toBeNull();
      const frontmatter = frontmatterMatch![1];
      expect(frontmatter).toMatch(/tools:.*Read/i);
      expect(frontmatter).toMatch(/tools:.*Grep/i);
    });
  });

  describe("required content", () => {
    test("references forge-log.jsonl in body", () => {
      const content = readFileSync(SKILL_PATH, "utf8");
      expect(content).toMatch(/forge-log\.jsonl/);
    });

    test("references pattern or recurring for failure pattern detection", () => {
      const content = readFileSync(SKILL_PATH, "utf8");
      expect(content).toMatch(/pattern|recurring/i);
    });

    test("references improvement or propose for harness improvement", () => {
      const content = readFileSync(SKILL_PATH, "utf8");
      expect(content).toMatch(/improvement|propose/i);
    });

    test("has HALT conditions documented", () => {
      const content = readFileSync(SKILL_PATH, "utf8");
      expect(content).toMatch(/HALT/);
    });

    test("is substantive with more than 80 lines", () => {
      const content = readFileSync(SKILL_PATH, "utf8");
      const lineCount = content.split("\n").length;
      expect(lineCount).toBeGreaterThan(80);
    });
  });
});

describe("trace.ts contract", () => {
  test("trace.ts file exists", () => {
    expect(existsSync(TRACE_PATH)).toBe(true);
  });

  test("exports TraceEntry interface", () => {
    const content = readFileSync(TRACE_PATH, "utf8");
    expect(content).toMatch(/export\s+interface\s+TraceEntry/);
  });

  test("TraceEntry extends ForgeLogEntry", () => {
    const content = readFileSync(TRACE_PATH, "utf8");
    expect(content).toMatch(/TraceEntry\s+extends\s+ForgeLogEntry/);
  });

  test("exports TraceReport interface", () => {
    const content = readFileSync(TRACE_PATH, "utf8");
    expect(content).toMatch(/export\s+interface\s+TraceReport/);
  });

  test("exports TraceAnalysis interface", () => {
    const content = readFileSync(TRACE_PATH, "utf8");
    expect(content).toMatch(/export\s+interface\s+TraceAnalysis/);
  });

  test("index.ts re-exports trace types", () => {
    const content = readFileSync(INDEX_PATH, "utf8");
    expect(content).toMatch(/export\s+type\s*\{.*TraceEntry.*\}\s*from\s*["']\.\/trace["']/);
  });
});
