import { describe, expect, test } from "bun:test";
import { readFileSync, existsSync } from "node:fs";
import { load as parseYaml } from "js-yaml";
import { ForgeConfigSchema } from "../src/schemas/config";

const EXAMPLES = [
  "examples/github-oss.config.yaml",
  "examples/minimal.config.yaml",
  "examples/enterprise.config.yaml",
];

describe("example configs", () => {
  for (const example of EXAMPLES) {
    describe(example, () => {
      test("file exists", () => {
        expect(existsSync(example)).toBe(true);
      });

      test("is valid YAML", () => {
        const raw = readFileSync(example, "utf8");
        const parsed = parseYaml(raw);
        expect(parsed).toBeDefined();
        expect(typeof parsed).toBe("object");
      });

      test("passes ForgeConfigSchema validation", () => {
        const raw = readFileSync(example, "utf8");
        const parsed = parseYaml(raw);
        const result = ForgeConfigSchema.safeParse(parsed);
        expect(result.success).toBe(true);
      });

      test("has inline YAML comments", () => {
        const raw = readFileSync(example, "utf8");
        expect(raw).toMatch(/^#/m);
      });

      test("no vendor-specific references", () => {
        const raw = readFileSync(example, "utf8");
        const forbidden = [
          ["edi", "prod"].join(""),
          ["wt", "g", "kb"].join(""),
          ["Car", "go", "Wise"].join(""),
          ["Wise", "Tech"].join(""),
          ["jo", "bNum", "ber"].join(""),
        ];
        const pattern = new RegExp(forbidden.join("|"), "i");
        expect(raw).not.toMatch(pattern);
      });
    });
  }
});
