declare const describe: (name: string, fn: () => void) => void;
declare const it: (name: string, fn: () => void) => void;
declare const expect: <T>(value: T) => {
  toBe(expected: T): void;
  toBeTrue(): void;
};

import type {
  ArtifactType,
  Gate,
  GateType,
  PhaseArtifact,
  PhaseState,
  PhaseStatus,
  WorkItem,
} from "../src/contracts";

const expectType = <T>(_value: T): void => {};

describe("contracts barrel exports", () => {
  it("allows constructing WorkItem", () => {
    const item: WorkItem = {
      id: "WI-100",
      title: "Implement auth flow",
      description: "Track and complete implementation tasks",
      status: "open",
      labels: ["backend", "auth"],
      metadata: { priority: "high", estimate: 5 },
      source: "github-issues",
    };

    expect(item.id).toBe("WI-100");
    expectType<WorkItem>(item);
  });

  it("allows constructing PhaseArtifact", () => {
    const artifactType: ArtifactType = "context-map";
    const artifact: PhaseArtifact = {
      phaseId: "phase-discovery",
      type: artifactType,
      content: "Mapped context dependencies.",
      createdAt: new Date().toISOString(),
      metadata: { confidence: "high" },
    };

    expect(artifact.type).toBe("context-map");
    expectType<PhaseArtifact>(artifact);
  });

  it("allows constructing Gate", () => {
    const gateType: GateType = "entry";
    const gate: Gate = {
      id: "gate-plan-entry",
      type: gateType,
      conditions: ["requirements-clear", "scope-bounded"],
      required: true,
    };

    expect(gate.required).toBeTrue();
    expectType<Gate>(gate);
  });

  it("allows constructing PhaseState", () => {
    const status: PhaseStatus = "active";
    const state: PhaseState = {
      id: "phase-implement",
      status,
      artifacts: ["artifact-1", "artifact-2"],
      startedAt: new Date().toISOString(),
      completedAt: null,
      error: null,
    };

    expect(state.status).toBe("active");
    expectType<PhaseState>(state);
  });
});
