import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const COMMAND_PATH = "plugins/forge/commands/forge.md";

describe("forge command definition", () => {
  const content = readFileSync(COMMAND_PATH, "utf8");
  const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
  const frontmatter = frontmatterMatch?.[1] ?? "";
  const body = content.replace(/^---\n[\s\S]*?\n---\n?/, "");

  describe("frontmatter", () => {
    test("has YAML frontmatter", () => {
      expect(frontmatterMatch).not.toBeNull();
    });

    test("has name: forge", () => {
      expect(frontmatter).toMatch(/^name:\s*forge$/m);
    });

    test("has description", () => {
      expect(frontmatter).toMatch(/^description:\s*"[^"]+"$/m);
    });

    test("has args field", () => {
      expect(frontmatter).toMatch(/^args:\s*\[[^\]]+\]$/m);
    });

    test("args include workitem_reference", () => {
      expect(frontmatter).toMatch(/^args:\s*\[[^\]]*workitem_reference[^\]]*\]$/m);
    });
  });

  describe("modes", () => {
    test("documents resume mode", () => {
      expect(body).toMatch(/\bresume\b/i);
    });

    test("documents new/start pipeline mode", () => {
      expect(body).toMatch(/\b(new|start)\b/i);
    });

    test("documents status display mode", () => {
      expect(body).toMatch(/\bstatus\b/i);
    });
  });

  describe("integration references", () => {
    test("references forge-orchestrator", () => {
      expect(content).toMatch(/forge-orchestrator/);
    });

    test("references forge.yaml state file", () => {
      expect(content).toMatch(/forge\.yaml/);
    });

    test("references forge-log.jsonl audit log", () => {
      expect(content).toMatch(/forge-log\.jsonl/);
    });
  });
});
