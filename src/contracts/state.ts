export interface ForgeState {
  version: string;
  workitem: {
    source: string;
    ref: string;
  } | null;
  currentPhase: string | null;
  phases: Record<
    string,
    {
      status: "pending" | "active" | "completed" | "failed" | "skipped";
      startedAt: string | null;
      completedAt: string | null;
      artifacts: string[];
    }
  >;
  decisions: Array<{
    phase: string;
    decision: string;
    rationale: string;
    timestamp: string;
  }>;
  blockedOn: string | null;
  startedAt: string | null;
  updatedAt: string | null;
}

export interface ForgeLogEntry {
  timestamp: string;
  phase: string;
  event: string;
  data: Record<string, unknown>;
}
