export type PhaseStatus =
  | "pending"
  | "active"
  | "completed"
  | "failed"
  | "skipped";

export interface PhaseState {
  id: string;
  status: PhaseStatus;
  artifacts: string[];
  startedAt: string | null;
  completedAt: string | null;
  error: string | null;
}
