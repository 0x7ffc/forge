import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import yaml from "js-yaml";

import type { ForgeLogEntry } from "../src/contracts/state";
import { ForgeStateSchema } from "../src/schemas/state";

describe("ForgeStateSchema", () => {
  test("valid template parsed from forge.yaml passes validation", () => {
    const templateRaw = readFileSync("templates/forge.yaml", "utf8");
    const parsed = yaml.load(templateRaw);

    const result = ForgeStateSchema.safeParse(parsed);
    expect(result.success).toBe(true);
  });

  test("missing version fails validation", () => {
    const invalidState = {
      workitem: null,
      currentPhase: null,
      phases: {},
      decisions: [],
      blockedOn: null,
      startedAt: null,
      updatedAt: null,
    };

    const result = ForgeStateSchema.safeParse(invalidState);
    expect(result.success).toBe(false);
  });

  test("invalid phase status fails validation", () => {
    const invalidState = {
      version: "1.0",
      workitem: null,
      currentPhase: null,
      phases: {
        discovery: {
          status: "running",
          startedAt: null,
          completedAt: null,
          artifacts: [],
        },
      },
      decisions: [],
      blockedOn: null,
      startedAt: null,
      updatedAt: null,
    };

    const result = ForgeStateSchema.safeParse(invalidState);
    expect(result.success).toBe(false);
  });
});

describe("ForgeLogEntry", () => {
  test("can be constructed with required fields", () => {
    const entry: ForgeLogEntry = {
      timestamp: "2026-04-03T10:00:00.000Z",
      phase: "discover",
      event: "started",
      data: {},
    };

    expect(entry.timestamp).toBe("2026-04-03T10:00:00.000Z");
    expect(entry.phase).toBe("discover");
    expect(entry.event).toBe("started");
    expect(entry.data).toEqual({});
  });
});
