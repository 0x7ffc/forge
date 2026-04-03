import type { ForgeLogEntry } from "./state";

export interface TraceAnalysis {
  pattern: string;
  frequency: number;
  impact: "low" | "medium" | "high";
  suggestion: string;
}

export interface TraceEntry extends ForgeLogEntry {
  runId: string;
  duration: number;
  outcome: "success" | "failure" | "skipped";
  errorCategory?: string;
  retryCount?: number;
}

export interface TraceReport {
  runId: string;
  analyzedAt: string;
  totalEntries: number;
  failurePatterns: TraceAnalysis[];
  recommendations: string[];
}
