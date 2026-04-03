---
name: forge-meta-harness
description: "Analyze execution traces from forge-log.jsonl to identify recurring failure patterns and propose harness improvements"
tools: [Read, Grep, Glob, Bash]
---

# forge-meta-harness: Execution Trace Analysis

## Purpose

Analyze `forge-log.jsonl` files from past Forge pipeline runs to identify recurring failure patterns, classify their impact, and propose concrete improvements to the harness configuration, skill definitions, and gate conditions. This is a manual review skill — an AI agent follows these steps to perform the analysis, not an automated optimizer.

The meta-harness closes the feedback loop: Forge runs produce execution traces, and this skill reads those traces to make future runs more reliable.

## Entry Conditions

Before starting meta-harness analysis, verify:

1. **At least one `forge-log.jsonl` file exists** from a previous Forge run (current workspace or archive directory)
2. **User has explicitly requested** meta-analysis, improvement review, or post-mortem analysis
3. **No active Forge run is in progress** — meta-harness reads historical data only, never interferes with a live run

If condition 1 is not met → **HALT** immediately (see HALT Conditions below).

## Steps

### 1. Collect Trace Logs

Locate all available execution trace files in the workspace.

- Use `Glob` to find all `forge-log.jsonl` files: `**/forge-log.jsonl`
- Also check for archived logs: `**/archive/forge-log*.jsonl`
- Record the total number of log files found and their paths
- If zero files found → **HALT**: "No execution traces available for analysis"

Sort files by modification time (newest first) to prioritize recent runs.

### 2. Parse Entries

Read each `forge-log.jsonl` file and parse entries into structured data.

- Read each file line-by-line using `Read`
- Parse each line as JSON
- Validate each entry matches the `ForgeLogEntry` structure:
  - `timestamp` (string, ISO 8601)
  - `phase` (string — e.g., "init", "plan", "implement", "verify")
  - `event` (string — e.g., "started", "completed", "failed", "halted")
  - `data` (object with arbitrary key-value pairs)
- Skip malformed lines but log warnings about them
- Group entries by run (use the first `init.started` event as a run boundary)
- Count total entries, total runs, and entries per run

### 3. Identify Failure Patterns

Analyze parsed entries to find recurring problems across runs.

Look for these specific pattern types:

**a) Repeated phase failures:**
- Group entries by `phase` + `event` where event is `"failed"` or `"halted"`
- Flag any phase that fails in more than one run
- Record the failure message from `data.reason` or `data.error` if present

**b) Gate violations:**
- Find entries where `event` is `"gate-not-met"` or `data` contains gate failure info
- Group by gate name to find gates that are repeatedly not satisfied
- Track which phase the gate belongs to

**c) Recurring error messages:**
- Extract `data.error`, `data.reason`, and `data.message` fields from failure events
- Normalize error messages (strip timestamps, file paths, line numbers)
- Group by normalized message to find recurring errors
- Flag any error message appearing in 2+ runs

**d) Retry exhaustion:**
- Find entries where `event` is `"retry-exhausted"` or `data.retryCount` exceeds the configured limit
- Record which phase and action was being retried
- Note the final error before exhaustion

### 4. Classify Patterns

For each recurring pattern identified in Step 3, determine its severity.

**Frequency:** Count how many runs (out of total) are affected by this pattern.

**Impact classification:**

| Impact | Criteria |
|--------|----------|
| **high** | Pattern causes complete run failure (no deliverable produced), affects >50% of runs, or blocks critical phases (implement, verify) |
| **medium** | Pattern causes phase retry or partial degradation, affects 25-50% of runs, or delays completion significantly |
| **low** | Pattern is cosmetic, causes warnings only, affects <25% of runs, or is in non-critical phases |

**Root cause categories:**

- **skill-clarity** — The SKILL.md instructions are ambiguous or incomplete, leading the agent to take wrong actions
- **missing-context** — The agent lacks information needed for the phase (missing files, unclear work item, no codebase map)
- **wrong-tool** — The agent uses an inappropriate tool for the task (e.g., Bash when Read would suffice)
- **scope-creep** — The agent does more than instructed, modifying files outside scope or adding unrequested features
- **gate-too-strict** — A gate condition rejects valid work due to overly narrow criteria
- **gate-too-loose** — A gate condition passes invalid work that fails downstream
- **config-mismatch** — The `forge.config.yaml` settings (retry limits, timeouts) don't match actual needs

### 5. Propose Improvements

Based on classified patterns, generate concrete, actionable improvement suggestions.

For each pattern, propose one or more of:

**a) Skill modifications:**
- Add clarifying language to the relevant SKILL.md
- Add explicit warning about the pitfall
- Add or refine numbered steps to prevent the failure
- Include examples of correct vs incorrect behavior

**b) Gate adjustments:**
- Add new gate conditions to catch problems earlier
- Relax overly strict gates with documented justification
- Add validation checks that were missing

**c) Configuration changes:**
- Adjust retry limits in `forge.config.yaml` (increase for flaky operations, decrease for deterministic failures)
- Modify timeout values
- Add new HALT conditions to prevent known-bad states

**d) New HALT conditions:**
- If a pattern consistently wastes retries before failing, add an early HALT to save time
- Document the HALT trigger and expected message

### 6. Generate Report

Create a structured markdown report summarizing the analysis.

The report (`meta-harness-report.md`) must include:

**Header:**
- Analysis date and time
- Number of runs analyzed
- Date range of analyzed runs

**Summary statistics:**
- Total runs analyzed
- Overall success rate (runs with all phases completed / total runs)
- Most problematic phase (highest failure rate)
- Average run duration (if timing data available)

**Pattern table:**

| # | Pattern | Frequency | Impact | Root Cause | Suggestion |
|---|---------|-----------|--------|------------|------------|
| 1 | `implement` phase fails with "file not found" | 3/5 runs | high | missing-context | Add file existence check to implement skill entry gate |

**Recommended changes:**
- List each proposed change as a markdown diff block showing before/after
- Group changes by target file (SKILL.md files, forge.config.yaml, gate definitions)
- Prioritize changes by impact (high-impact first)

**Confidence notes:**
- Flag any patterns where the sample size is too small for confident conclusions
- Note patterns that may be environmental (CI vs local) rather than harness issues

### 7. Record Decisions

If the user accepts proposed changes, document the decision.

- Append a new entry to `forge-log.jsonl`:
  ```json
  {
    "timestamp": "<ISO 8601>",
    "phase": "meta-harness",
    "event": "improvement-accepted",
    "data": {
      "pattern": "<pattern description>",
      "change": "<what was changed>",
      "target": "<file that was modified>"
    }
  }
  ```
- If changes are rejected, log with `event: "improvement-rejected"` and include the rejection reason in `data.reason`
- This creates an audit trail so future meta-harness runs can see which improvements were already attempted

## HALT Conditions

**HALT immediately and do not proceed if:**

1. **No trace files found** — No `forge-log.jsonl` files exist in the workspace or archive.
   Log: `"HALT: No execution traces available for analysis"`

2. **All runs successful with no patterns** — Every analyzed run completed successfully with no failures, retries, or gate violations.
   Log: `"HALT: No improvement patterns detected — harness is performing well"`

3. **Insufficient data** — Only one run exists and it succeeded (cannot identify *recurring* patterns from a single data point).
   Log: `"HALT: Insufficient run history for pattern analysis — need at least 2 runs"`

4. **Corrupt trace data** — More than 50% of log entries are malformed or unparseable.
   Log: `"HALT: Trace data is too corrupt for reliable analysis — <N>/<total> entries unparseable"`

On HALT, write a `forge-log.jsonl` entry with `phase: "meta-harness"`, `event: "halted"`, and the reason.

## Exit Gate

All conditions must be satisfied before meta-harness is considered complete:

- **`traces-parsed`** — At least one `forge-log.jsonl` file was successfully read and parsed
- **`patterns-classified`** — All identified patterns have frequency, impact, and root cause assigned
- **`report-generated`** — `meta-harness-report.md` exists and contains summary statistics and pattern table

## Artifacts Produced

| Artifact | Description |
|----------|-------------|
| `meta-harness-report.md` | Full analysis report with statistics, pattern table, and recommended changes |
| `forge-log.jsonl` (appended) | Meta-harness events: analysis started, patterns found, improvements accepted/rejected |
