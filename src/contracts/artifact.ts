export type ArtifactType =
  | "context-map"
  | "readiness-assessment"
  | "requirements-clear"
  | "scope-bounded"
  | "approach-decided"
  | "risks-identified"
  | "design-documented"
  | "tests-specified"
  | "tests-pass"
  | "lint-clean"
  | "code-matches-design"
  | "all-tests-pass"
  | "no-regressions"
  | "acceptance-met"
  | "changes-committed"
  | "pr-created"
  | "workitem-updated";

export interface PhaseArtifact {
  phaseId: string;
  type: ArtifactType;
  content: string;
  createdAt: string;
  metadata: Record<string, unknown>;
}
