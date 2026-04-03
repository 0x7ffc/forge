import { describe, expect, test } from "bun:test";
import { readFileSync, existsSync } from "node:fs";
import { load } from "js-yaml";
import { ForgeConfigSchema } from "../../src/schemas/config";

const root = new URL("../../", import.meta.url).pathname;
const resolve = (...parts: string[]) => root + parts.join("/");

// ── Frontmatter parser ──────────────────────────────────────────────
function parseFrontmatter(content: string): Record<string, unknown> | null {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return null;
  return load(match[1]) as Record<string, unknown>;
}

// ── Load config once for multiple tests ─────────────────────────────
const configYaml = readFileSync(resolve("forge.config.yaml"), "utf-8");
const config = ForgeConfigSchema.parse(load(configYaml));

describe("E2E Smoke — Structural Coherence", () => {
  // ── 1. Config loads and validates ──────────────────────────────────
  test("forge.config.yaml loads and passes Zod validation", () => {
    const result = ForgeConfigSchema.safeParse(load(configYaml));
    expect(result.success).toBe(true);
    expect(result.data!.version).toBe("1.0");
    expect(result.data!.workflow.phases.length).toBe(7);
  });

  // ── 2. State template can be initialized ───────────────────────────
  test("state template has all required fields", () => {
    const stateYaml = readFileSync(resolve("templates/forge.yaml"), "utf-8");
    const state = load(stateYaml) as Record<string, unknown>;

    expect(state).toHaveProperty("version");
    expect(state).toHaveProperty("workitem");
    expect(state).toHaveProperty("currentPhase");
    expect(state).toHaveProperty("phases");
    expect(state).toHaveProperty("decisions");
  });

  // ── 3. Mock work item is valid JSON ────────────────────────────────
  test("mock GitHub issue fixture is valid and has required fields", () => {
    const raw = readFileSync(
      resolve("tests/fixtures/mock-github-issue.json"),
      "utf-8",
    );
    const issue = JSON.parse(raw);

    expect(issue).toHaveProperty("number");
    expect(issue).toHaveProperty("title");
    expect(issue).toHaveProperty("html_url");
    expect(typeof issue.number).toBe("number");
    expect(typeof issue.title).toBe("string");
    expect(issue.html_url).toContain("github.com");
  });

  // ── 4. Each phase skill exists and has valid frontmatter ───────────
  test("every configured phase skill file exists", () => {
    for (const phase of config.workflow.phases) {
      const skillPath = resolve(
        `plugins/forge/skills/${phase.skill}/SKILL.md`,
      );
      expect(existsSync(skillPath)).toBe(true);
    }
  });

  test("every phase skill has frontmatter with a name field", () => {
    for (const phase of config.workflow.phases) {
      const skillPath = resolve(
        `plugins/forge/skills/${phase.skill}/SKILL.md`,
      );
      const content = readFileSync(skillPath, "utf-8");
      const fm = parseFrontmatter(content);

      expect(fm).not.toBeNull();
      expect(fm!.name).toBe(phase.skill);
    }
  });

  // ── 5. Phase ordering matches config ───────────────────────────────
  test("phase IDs are in the expected order", () => {
    const expectedOrder = [
      "init",
      "validate",
      "propose",
      "design",
      "code",
      "verify",
      "submit",
    ];
    const actualOrder = config.workflow.phases.map((p) => p.id);

    expect(actualOrder).toEqual(expectedOrder);
  });

  // ── 6. Gate conditions referenced in phase skills ──────────────────
  test("exit gate names appear in the corresponding skill SKILL.md", () => {
    // Check the init phase as the representative case
    const initPhase = config.workflow.phases[0];
    const skillPath = resolve(
      `plugins/forge/skills/${initPhase.skill}/SKILL.md`,
    );
    const content = readFileSync(skillPath, "utf-8");

    for (const gate of initPhase.gates.exit) {
      expect(content).toContain(gate);
    }
  });

  // ── 7. Orchestrator agent references all 7 phase skills ────────────
  test("forge-orchestrator skills frontmatter lists all phase skills", () => {
    const agentPath = resolve(
      "plugins/forge/agents/forge-orchestrator.md",
    );
    const content = readFileSync(agentPath, "utf-8");
    const fm = parseFrontmatter(content);

    expect(fm).not.toBeNull();
    expect(Array.isArray(fm!.skills)).toBe(true);

    const skills = fm!.skills as string[];
    for (const phase of config.workflow.phases) {
      expect(skills).toContain(phase.skill);
    }
  });

  // ── 8. All 4 agents have valid frontmatter ─────────────────────────
  const agentNames = [
    "forge-orchestrator",
    "forge-researcher",
    "forge-implementer",
    "forge-reviewer",
  ];

  for (const agentName of agentNames) {
    test(`agent ${agentName} has frontmatter with name, description, tools`, () => {
      const agentPath = resolve(
        `plugins/forge/agents/${agentName}.md`,
      );
      expect(existsSync(agentPath)).toBe(true);

      const content = readFileSync(agentPath, "utf-8");
      const fm = parseFrontmatter(content);

      expect(fm).not.toBeNull();
      expect(fm!.name).toBe(agentName);
      expect(typeof fm!.description).toBe("string");
      expect(Array.isArray(fm!.tools)).toBe(true);
      expect((fm!.tools as string[]).length).toBeGreaterThan(0);
    });
  }

  // ── 9. forge-log.jsonl template exists and is valid ────────────────
  test("forge-log.jsonl template is parseable (comment lines or valid JSON)", () => {
    const logPath = resolve("templates/forge-log.jsonl");
    expect(existsSync(logPath)).toBe(true);

    const content = readFileSync(logPath, "utf-8").trim();
    const lines = content.split("\n");

    expect(lines.length).toBeGreaterThan(0);

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed === "" || trimmed.startsWith("#")) continue;
      // Non-comment lines must be valid JSON
      const parsed = JSON.parse(trimmed);
      expect(parsed).toHaveProperty("timestamp");
      expect(parsed).toHaveProperty("phase");
      expect(parsed).toHaveProperty("event");
      expect(parsed).toHaveProperty("data");
    }
  });

  // ── 10. Slash command references orchestrator ──────────────────────
  test("forge command references forge-orchestrator", () => {
    const cmdPath = resolve("plugins/forge/commands/forge.md");
    expect(existsSync(cmdPath)).toBe(true);

    const content = readFileSync(cmdPath, "utf-8");
    expect(content).toContain("forge-orchestrator");
  });

  // ── Bonus: config integrations are coherent ────────────────────────
  test("config integrations specify known providers", () => {
    expect(config.integrations.workitem.provider).toBe("github-issues");
    expect(config.integrations.code.provider).toBe("git");
  });

  test("config settings have sensible defaults", () => {
    expect(config.settings.resumeOnFailure).toBe(true);
    expect(config.settings.maxPhaseRetries).toBeGreaterThanOrEqual(1);
    expect(config.settings.evidenceDir).toContain(".forge");
  });
});
