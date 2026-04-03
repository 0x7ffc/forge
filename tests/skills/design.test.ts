import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const skillPath = new URL(
  "../../plugins/forge/skills/forge-design/SKILL.md",
  import.meta.url,
);

const content = readFileSync(skillPath, "utf8");

/** Extract YAML frontmatter between --- delimiters */
function parseFrontmatter(raw: string): Record<string, string> {
  const match = raw.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return {};
  const fm: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const [key, ...rest] = line.split(":");
    if (key && rest.length) fm[key.trim()] = rest.join(":").trim();
  }
  return fm;
}

const frontmatter = parseFrontmatter(content);

describe("forge-design SKILL.md", () => {
  test("file exists and is non-empty", () => {
    expect(content.length).toBeGreaterThan(0);
  });

  test("has YAML frontmatter with name field", () => {
    expect(frontmatter.name).toBe("forge-design");
  });

  test("has YAML frontmatter with description field", () => {
    expect(frontmatter.description).toBeDefined();
    expect(frontmatter.description!.length).toBeGreaterThan(0);
  });

  test("documents entry gate: propose.complete", () => {
    expect(content).toContain("propose.complete");
  });

  test("documents exit gate: design-documented", () => {
    expect(content).toContain("design-documented");
  });

  test("documents exit gate: tests-specified", () => {
    expect(content).toContain("tests-specified");
  });

  test("includes HALT condition", () => {
    const hasHalt = /halt/i.test(content);
    expect(hasHalt).toBe(true);
  });

  test("mentions 'test' multiple times (TDD emphasis)", () => {
    const testMatches = content.match(/\btest/gi);
    expect(testMatches).not.toBeNull();
    expect(testMatches!.length).toBeGreaterThanOrEqual(3);
  });

  test("requires tests before code (TDD-first language)", () => {
    const tddPattern =
      /before.*cod|prior.*implement|test.*before|TDD/i.test(content);
    expect(tddPattern).toBe(true);
  });

  test("references selected approach from propose phase", () => {
    const hasApproach = /approach|propose/i.test(content);
    expect(hasApproach).toBe(true);
  });

  test("includes file-level plan instructions", () => {
    const hasFilePlan = /file.*(plan|level)|which files/i.test(content);
    expect(hasFilePlan).toBe(true);
  });

  test("specifies machine-verifiable acceptance criteria", () => {
    const hasCriteria = /acceptance.*criteria|machine.*verif/i.test(content);
    expect(hasCriteria).toBe(true);
  });

  test("documents integration points", () => {
    const hasIntegration = /integration.*point/i.test(content);
    expect(hasIntegration).toBe(true);
  });

  test("has tools in frontmatter", () => {
    expect(frontmatter.tools).toBeDefined();
  });
});
