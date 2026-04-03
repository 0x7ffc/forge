import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const skillPath = resolve(
  import.meta.dir,
  "../../plugins/forge/skills/forge-propose/SKILL.md",
);

describe("forge-propose SKILL.md", () => {
  const content = readFileSync(skillPath, "utf8");

  test("file exists and is readable", () => {
    expect(content.length).toBeGreaterThan(0);
  });

  test("has YAML frontmatter with name and description", () => {
    expect(content.startsWith("---")).toBe(true);
    const endFrontmatter = content.indexOf("---", 3);
    expect(endFrontmatter).toBeGreaterThan(3);

    const frontmatter = content.slice(3, endFrontmatter);
    expect(frontmatter).toContain("name: forge-propose");
    expect(frontmatter).toContain("description:");
  });

  test("frontmatter includes tools list", () => {
    const endFrontmatter = content.indexOf("---", 3);
    const frontmatter = content.slice(3, endFrontmatter);
    expect(frontmatter).toContain("tools:");
  });

  test("documents entry gate: validate.complete", () => {
    expect(content).toContain("validate.complete");
  });

  test("documents exit gates: approach-decided and risks-identified", () => {
    expect(content).toContain("approach-decided");
    expect(content).toContain("risks-identified");
  });

  test("documents HALT condition", () => {
    const lower = content.toLowerCase();
    expect(lower).toContain("halt");
  });

  test("requires evaluating multiple approaches (at least 3 mentions)", () => {
    const matches = content.match(/approach/gi);
    expect(matches).not.toBeNull();
    expect(matches!.length).toBeGreaterThanOrEqual(3);
  });

  test("includes comparison language (trade-off, pros, or cons)", () => {
    const lower = content.toLowerCase();
    const hasComparison =
      lower.includes("trade-off") ||
      lower.includes("pros") ||
      lower.includes("cons");
    expect(hasComparison).toBe(true);
  });
});
