import { z } from "zod";

const ForgePhaseStateSchema = z.object({
  status: z.enum(["pending", "active", "completed", "failed", "skipped"]),
  startedAt: z.string().nullable(),
  completedAt: z.string().nullable(),
  artifacts: z.array(z.string()),
});

const ForgeDecisionSchema = z.object({
  phase: z.string(),
  decision: z.string(),
  rationale: z.string(),
  timestamp: z.string(),
});

export const ForgeStateSchema = z.object({
  version: z.string(),
  workitem: z
    .object({
      source: z.string(),
      ref: z.string(),
    })
    .nullable(),
  currentPhase: z.string().nullable(),
  phases: z.record(z.string(), ForgePhaseStateSchema),
  decisions: z.array(ForgeDecisionSchema),
  blockedOn: z.string().nullable(),
  startedAt: z.string().nullable(),
  updatedAt: z.string().nullable(),
});

export type ForgeStateValidated = z.infer<typeof ForgeStateSchema>;
