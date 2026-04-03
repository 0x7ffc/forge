import { readFileSync } from "fs";
import { join } from "path";
import type { WorkItem } from "../src/contracts/workitem";
import type { ForgeState } from "../src/contracts/state";

const FIXTURES_DIR = join((import.meta as ImportMeta & { dir: string }).dir, "fixtures");

export function loadFixture(name: string): string {
  return readFileSync(join(FIXTURES_DIR, name), "utf-8");
}

export function createMockWorkItem(overrides?: Partial<WorkItem>): WorkItem {
  return {
    id: "1",
    title: "Test Work Item",
    description: "A test work item",
    status: "open",
    labels: [],
    metadata: {},
    source: "github-issues",
    ...overrides,
  };
}

export function createMockState(overrides?: Partial<ForgeState>): ForgeState {
  return {
    version: "1.0",
    workitem: null,
    currentPhase: null,
    phases: {},
    decisions: [],
    blockedOn: null,
    startedAt: null,
    updatedAt: null,
    ...overrides,
  };
}
