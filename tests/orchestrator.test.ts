import { describe, expect, test } from "bun:test";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const forgeRoot = resolve(import.meta.dir, "..");
const agentPath = resolve(forgeRoot, "plugins/forge/agents/forge-orchestrator.md");
const pipelineSkillPath = resolve(forgeRoot, "plugins/forge/skills/forge-pipeline/SKILL.md");

// ─── Helper: parse YAML frontmatter from markdown ───
function parseFrontmatter(content: string): Record<string, unknown> {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) throw new Error("No YAML frontmatter found");
  const lines = match[1].split("\n");
  const result: Record<string, unknown> = {};
  for (const line of lines) {
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    let value: unknown = line.slice(colonIdx + 1).trim();
    // Parse YAML arrays like [a, b, c]
    if (typeof value === "string" && value.startsWith("[") && value.endsWith("]")) {
      value = value
        .slice(1, -1)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
    // Remove surrounding quotes
    if (typeof value === "string" && value.startsWith('"') && value.endsWith('"')) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

// ─── Agent Definition Tests ───
describe("forge-orchestrator agent definition", () => {
  test("file exists", () => {
    expect(existsSync(agentPath)).toBe(true);
  });

  test("has required frontmatter fields", () => {
    const content = readFileSync(agentPath, "utf8");
    const fm = parseFrontmatter(content);

    expect(fm.name).toBe("forge-orchestrator");
    expect(fm.description).toBeDefined();
    expect(typeof fm.description).toBe("string");
    expect((fm.description as string).length).toBeGreaterThan(10);
  });

  test("lists required tools in frontmatter", () => {
    const content = readFileSync(agentPath, "utf8");
    const fm = parseFrontmatter(content);
    const tools = fm.tools as string[];

    expect(Array.isArray(tools)).toBe(true);
    const requiredTools = ["Read", "Write", "Edit", "Bash", "Grep", "Glob", "interactive_bash"];
    for (const tool of requiredTools) {
      expect(tools).toContain(tool);
    }
  });

  test("lists all 7 phase skills in frontmatter", () => {
    const content = readFileSync(agentPath, "utf8");
    const fm = parseFrontmatter(content);
    const skills = fm.skills as string[];

    expect(Array.isArray(skills)).toBe(true);
    const requiredSkills = [
      "forge-init",
      "forge-validate",
      "forge-propose",
      "forge-design",
      "forge-code",
      "forge-verify",
      "forge-submit",
    ];
    for (const skill of requiredSkills) {
      expect(skills).toContain(skill);
    }
  });

  test("is substantive (>50 lines)", () => {
    const content = readFileSync(agentPath, "utf8");
    const lineCount = content.split("\n").length;
    expect(lineCount).toBeGreaterThan(50);
  });
});

// ─── Pipeline Skill Tests ───
describe("forge-pipeline skill", () => {
  test("file exists", () => {
    expect(existsSync(pipelineSkillPath)).toBe(true);
  });

  test("has required frontmatter fields", () => {
    const content = readFileSync(pipelineSkillPath, "utf8");
    const fm = parseFrontmatter(content);

    expect(fm.name).toBeDefined();
    expect(fm.description).toBeDefined();
    expect(typeof fm.name).toBe("string");
    expect(typeof fm.description).toBe("string");
  });

  test("is substantive (>150 lines)", () => {
    const content = readFileSync(pipelineSkillPath, "utf8");
    const lineCount = content.split("\n").length;
    expect(lineCount).toBeGreaterThan(150);
  });

  test("references all 7 phase skills", () => {
    const content = readFileSync(pipelineSkillPath, "utf8");
    const phaseSkills = [
      "forge-init",
      "forge-validate",
      "forge-propose",
      "forge-design",
      "forge-code",
      "forge-verify",
      "forge-submit",
    ];
    for (const skill of phaseSkills) {
      expect(content).toContain(skill);
    }
  });

  test("config-driven phase order (references forge.config.yaml)", () => {
    const content = readFileSync(pipelineSkillPath, "utf8");
    expect(content).toMatch(/forge\.config\.yaml|config/i);
  });

  test("gate enforcement documented (HALT on missing artifacts)", () => {
    const content = readFileSync(pipelineSkillPath, "utf8");
    const lower = content.toLowerCase();
    expect(lower).toContain("halt");
    expect(lower).toContain("gate");
    expect(lower).toContain("artifact");
  });

  test("resume logic documented (skip completed phases)", () => {
    const content = readFileSync(pipelineSkillPath, "utf8");
    const lower = content.toLowerCase();
    const hasResume = lower.includes("resume");
    const hasSkipCompleted = lower.includes("skip") && lower.includes("completed");
    expect(hasResume || hasSkipCompleted).toBe(true);
  });

  test("diminishing returns / stuck detection documented", () => {
    const content = readFileSync(pipelineSkillPath, "utf8");
    const lower = content.toLowerCase();
    const hasDiminishing = lower.includes("diminishing");
    const hasStuck = lower.includes("stuck");
    const hasConsecutiveFailures = lower.includes("consecutive") && lower.includes("fail");
    expect(hasDiminishing || hasStuck || hasConsecutiveFailures).toBe(true);
  });

  test("state management documented (forge.yaml and forge-log)", () => {
    const content = readFileSync(pipelineSkillPath, "utf8");
    expect(content).toContain("forge.yaml");
    expect(content).toMatch(/forge-log/);
  });

  test("error recovery with retry documented", () => {
    const content = readFileSync(pipelineSkillPath, "utf8");
    const lower = content.toLowerCase();
    expect(lower).toContain("retry");
    expect(lower).toMatch(/maxphaseretries|max.*retr/i);
  });

  test("context compression between phases documented", () => {
    const content = readFileSync(pipelineSkillPath, "utf8");
    const lower = content.toLowerCase();
    const hasCompression = lower.includes("context compression") || lower.includes("compress");
    const hasSummarize = lower.includes("summarize") || lower.includes("summary");
    expect(hasCompression || hasSummarize).toBe(true);
  });
});
