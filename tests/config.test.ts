import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { load } from "js-yaml";
import { ForgeConfigSchema } from "../src/schemas/config";

const defaultConfigPath = new URL("../forge.config.yaml", import.meta.url);

describe("ForgeConfigSchema", () => {
  it("passes validation for the default config YAML", () => {
    const rawYaml = readFileSync(defaultConfigPath, "utf8");
    const parsed = load(rawYaml);

    const result = ForgeConfigSchema.safeParse(parsed);
    expect(result.success).toBe(true);
  });

  it("fails validation when phases is missing", () => {
    const rawYaml = readFileSync(defaultConfigPath, "utf8");
    const parsed = load(rawYaml) as any;

    delete parsed.workflow.phases;

    const result = ForgeConfigSchema.safeParse(parsed);
    expect(result.success).toBe(false);
  });

  it("fails validation when a gate contains a non-string value", () => {
    const rawYaml = readFileSync(defaultConfigPath, "utf8");
    const parsed = load(rawYaml) as any;

    parsed.workflow.phases[0].gates.exit[0] = 123;

    const result = ForgeConfigSchema.safeParse(parsed);
    expect(result.success).toBe(false);
  });
});
