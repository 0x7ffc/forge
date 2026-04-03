import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dir, "../..");
const MARKETPLACE_PATH = resolve(ROOT, ".claude-plugin/marketplace.json");
const PLUGIN_ROOT = resolve(ROOT, "plugins/forge");

describe("AllAgents marketplace sync", () => {
  describe("marketplace manifest", () => {
    test(".claude-plugin/marketplace.json exists", () => {
      expect(existsSync(MARKETPLACE_PATH)).toBe(true);
    });

    test("is valid JSON", () => {
      const raw = readFileSync(MARKETPLACE_PATH, "utf8");
      const parsed = JSON.parse(raw);
      expect(typeof parsed).toBe("object");
      expect(parsed).not.toBeNull();
    });

    test("has required top-level fields", () => {
      const manifest = JSON.parse(readFileSync(MARKETPLACE_PATH, "utf8"));
      expect(manifest.name).toBeString();
      expect(manifest.description).toBeString();
      expect(manifest.version).toBeString();
      expect(Array.isArray(manifest.plugins)).toBe(true);
      expect(manifest.plugins.length).toBeGreaterThan(0);
    });
  });

  describe("plugin source resolution", () => {
    const manifest = JSON.parse(readFileSync(MARKETPLACE_PATH, "utf8"));
    const plugin = manifest.plugins[0];

    test("first plugin source points to ./plugins/forge", () => {
      expect(plugin.source).toBe("./plugins/forge");
    });

    test("plugin source directory exists", () => {
      const pluginDir = resolve(ROOT, plugin.source);
      expect(existsSync(pluginDir)).toBe(true);
    });
  });

  describe("skill directories", () => {
    const PHASE_SKILLS = [
      "forge-init",
      "forge-validate",
      "forge-propose",
      "forge-design",
      "forge-code",
      "forge-verify",
      "forge-submit",
    ] as const;

    for (const skill of PHASE_SKILLS) {
      test(`${skill}/SKILL.md exists`, () => {
        const skillPath = resolve(PLUGIN_ROOT, `skills/${skill}/SKILL.md`);
        expect(existsSync(skillPath)).toBe(true);
      });
    }

    test("forge-pipeline/SKILL.md exists", () => {
      const pipelinePath = resolve(
        PLUGIN_ROOT,
        "skills/forge-pipeline/SKILL.md",
      );
      expect(existsSync(pipelinePath)).toBe(true);
    });

    // forge-meta-harness is created by Task 22 — skip gracefully
    test.todo("forge-meta-harness/SKILL.md exists (Task 22)", () => {});
  });

  describe("agent files", () => {
    const AGENTS = [
      "forge-orchestrator",
      "forge-researcher",
      "forge-implementer",
      "forge-reviewer",
    ] as const;

    for (const agent of AGENTS) {
      test(`${agent}.md exists`, () => {
        const agentPath = resolve(PLUGIN_ROOT, `agents/${agent}.md`);
        expect(existsSync(agentPath)).toBe(true);
      });
    }
  });

  describe("command file", () => {
    test("forge.md command exists", () => {
      const cmdPath = resolve(PLUGIN_ROOT, "commands/forge.md");
      expect(existsSync(cmdPath)).toBe(true);
    });
  });

  describe("plugin MCP config", () => {
    test(".mcp.json exists", () => {
      const mcpPath = resolve(PLUGIN_ROOT, ".mcp.json");
      expect(existsSync(mcpPath)).toBe(true);
    });
  });

  describe("no broken internal references", () => {
    const AGENTS = [
      "forge-orchestrator",
      "forge-researcher",
      "forge-implementer",
      "forge-reviewer",
    ] as const;

    for (const agent of AGENTS) {
      test(`${agent} skills all resolve to existing directories`, () => {
        const agentPath = resolve(PLUGIN_ROOT, `agents/${agent}.md`);
        const content = readFileSync(agentPath, "utf8");

        // Parse frontmatter skills field
        const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/);
        expect(frontmatterMatch).not.toBeNull();

        const frontmatter = frontmatterMatch![1];
        const skillsMatch = frontmatter.match(
          /^skills:\s*\[([^\]]*)\]$/m,
        );
        expect(skillsMatch).not.toBeNull();

        const skills = skillsMatch![1]
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

        expect(skills.length).toBeGreaterThan(0);

        for (const skill of skills) {
          const skillDir = resolve(PLUGIN_ROOT, `skills/${skill}`);
          expect(
            existsSync(skillDir),
          ).toBe(true);
        }
      });
    }
  });
});
