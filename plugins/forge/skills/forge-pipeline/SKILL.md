---
name: forge-pipeline
description: "Pipeline Orchestration — sequences all Forge phases, enforces gates, manages state, and handles error recovery."
tools: [read, write, bash, grep, glob]
---

# forge-pipeline: Pipeline Orchestration

## Purpose

Drive a workitem through the complete Forge delivery pipeline by sequencing phases, enforcing quality gates, managing persistent state, and recovering from failures. This skill is the "brain" that the forge-orchestrator agent loads to coordinate all phase skills.

**Critical principle:** The phase order is defined in `forge.config.yaml` — never hardcode the sequence. Always read the config to determine what phases to run and in what order.

## Entry Gate

**Prerequisites:** `forge.config.yaml` must exist in the workspace root with a valid `workflow.phases` array.

## Algorithm

```
1. LOAD configuration from forge.config.yaml
2. LOAD or INITIALIZE state from forge.yaml
3. FOR each phase in config.workflow.phases:
   a. CHECK if phase already completed in forge.yaml → SKIP if yes
   b. VERIFY entry gate conditions
   c. SET phase status to "active" in forge.yaml
   d. LOAD and EXECUTE the phase skill
   e. VERIFY exit gate conditions
   f. SET phase status to "completed" in forge.yaml
   g. APPEND transition to forge-log.jsonl
   h. COMPRESS context (summarize phase output)
4. ALL phases complete → pipeline finished
```

## Steps

### 1. Load Configuration

Read `forge.config.yaml` and extract:

- `workflow.phases` — the ordered list of phase definitions (id, skill, gates)
- `settings.resumeOnFailure` — whether to retry failed phases
- `settings.maxPhaseRetries` — maximum retry attempts per phase (default: 3)
- `settings.evidenceDir` — directory for storing artifacts (default: `.forge/artifacts`)

```
Read forge.config.yaml
Parse the workflow.phases array to get the phase execution order
Store settings for use during execution
```

**HALT** if `forge.config.yaml` is missing or malformed. Log: `"HALT: forge.config.yaml missing or invalid — cannot determine phase order"`

### 2. Load or Initialize State

Read `forge.yaml` to determine current pipeline progress.

- If `forge.yaml` exists: parse it and determine which phases are already completed, which is active, and which are pending.
- If `forge.yaml` does not exist: this is a fresh run. The first phase skill (forge-init) will create it.

For resume scenarios, build a map of phase statuses:
```
For each phase in config:
  Read phases.<id>.status from forge.yaml
  If status is "completed" → mark as skip
  If status is "active" or "failed" → this is where we resume
  If status is "pending" or absent → this is upcoming
```

### 3. Phase Execution Loop

Iterate through the phases array from `forge.config.yaml` in order. For each phase:

#### 3a. Resume Check — Skip Completed Phases

```
IF forge.yaml shows phases.<phase-id>.status === "completed":
  Log: "Phase <phase-id> already completed, skipping"
  CONTINUE to next phase
```

This is the core resume logic: when the pipeline is restarted after an interruption, all previously completed phases are skipped. Only phases with status `pending`, `active`, or `failed` are executed.

#### 3b. Verify Entry Gate

Read the phase's `gates.entry` conditions from the config. Each entry condition follows the pattern `<prior-phase>.complete`.

```
FOR each condition in phase.gates.entry:
  Parse the referenced phase ID (e.g., "init" from "init.complete")
  CHECK forge.yaml: phases.<referenced-phase>.status === "completed"
  IF NOT completed:
    HALT — "Entry gate not satisfied: <condition>. Phase <referenced-phase> has status <actual-status>"
```

**HALT** immediately if any entry gate condition is not met. Do not attempt to run the phase. Log the specific unsatisfied condition to `forge-log.jsonl`.

#### 3c. Update State — Phase Starting

Before executing the phase skill, update `forge.yaml`:

```yaml
phases:
  <phase-id>:
    status: active
    startedAt: "<current ISO 8601 timestamp>"
    completedAt: null
    artifacts: []
```

Set `currentPhase` to the phase ID. Set `updatedAt` to now.

Append to `forge-log.jsonl`:
```json
{
  "timestamp": "<ISO 8601>",
  "phase": "<phase-id>",
  "event": "started",
  "data": { "attempt": 1 }
}
```

#### 3d. Execute Phase Skill

Load the skill specified in `forge.config.yaml` for this phase. The skill name comes from `workflow.phases[i].skill`.

```
Load skill: <phase.skill>  (e.g., forge-init, forge-validate, forge-propose, forge-design, forge-code, forge-verify, forge-submit)
Execute the skill's steps
Collect produced artifacts
```

The phase skill has its own Entry Gate, Steps, Exit Gate, and HALT Conditions defined in its SKILL.md. Follow them completely.

#### 3e. Verify Exit Gate — Artifact Gate Enforcement

After the phase skill completes, verify all exit gate conditions from `forge.config.yaml`:

```
FOR each condition in phase.gates.exit:
  CHECK that the corresponding artifact or evidence exists
  IF NOT present:
    HALT — "Exit gate not satisfied for phase <phase-id>: missing artifact <condition>"
    Log the specific missing artifact to forge-log.jsonl
    Set phase status to "failed" in forge.yaml
```

**Gate enforcement is strict.** Every condition listed in `gates.exit` must be satisfied. Missing even one artifact means the phase did not complete successfully.

Exit gate condition mapping:

| Phase | Exit Condition | What to Check |
|-------|---------------|---------------|
| init | `workitem-loaded` | Work item data exists in state |
| init | `codebase-mapped` | Context-map artifact produced |
| init | `readiness-assessed` | Readiness-assessment artifact produced |
| validate | `requirements-clear` | Requirements artifact with no ambiguities |
| validate | `scope-bounded` | Scope document with clear boundaries |
| propose | `approach-decided` | Approach document exists |
| propose | `risks-identified` | Risk assessment exists |
| design | `design-documented` | Design document exists |
| design | `tests-specified` | Test specification exists |
| code | `tests-pass` | Test suite passes (exit code 0) |
| code | `lint-clean` | Linter passes (exit code 0) |
| code | `code-matches-design` | Code reviewed against design |
| verify | `all-tests-pass` | Full test suite passes |
| verify | `no-regressions` | No regression test failures |
| verify | `acceptance-met` | Acceptance criteria satisfied |
| submit | `changes-committed` | Git commit created |
| submit | `pr-created` | Pull request opened |
| submit | `workitem-updated` | Work item status updated |

#### 3f. Update State — Phase Completed

On successful exit gate verification:

```yaml
phases:
  <phase-id>:
    status: completed
    completedAt: "<current ISO 8601 timestamp>"
    artifacts: [<list of artifacts produced>]
```

Set `updatedAt` to now.

Append to `forge-log.jsonl`:
```json
{
  "timestamp": "<ISO 8601>",
  "phase": "<phase-id>",
  "event": "completed",
  "data": { "artifacts": ["<artifact-1>", "<artifact-2>"], "duration": "<seconds>" }
}
```

#### 3g. Context Compression

**Between phases, compress the accumulated context** to prevent token overflow and maintain agent focus.

After completing each phase:

1. **Summarize** what the phase accomplished in 3-5 bullet points.
2. **Retain** only the key decisions, artifact locations, and data needed by subsequent phases.
3. **Discard** intermediate reasoning, exploration steps, and verbose tool outputs.
4. **Record** the summary in the forge log for auditability.

Context compression template:
```
Phase <phase-id> completed:
- Key outcome: <one sentence>
- Artifacts: <list of files/paths>
- Decisions: <key choices made>
- Carries forward: <what next phases need to know>
```

This prevents the agent from running out of context window in long pipelines. Each phase starts with a clean, focused context instead of carrying forward the entire history.

### 4. Error Recovery and Retry Logic

When a phase fails (skill produces an error, HALT condition triggered, or exit gate not satisfied):

#### 4a. Log the Failure

Append to `forge-log.jsonl`:
```json
{
  "timestamp": "<ISO 8601>",
  "phase": "<phase-id>",
  "event": "failed",
  "data": { "error": "<error message>", "attempt": <attempt-number> }
}
```

Update `forge.yaml`:
```yaml
phases:
  <phase-id>:
    status: failed
```

#### 4b. Retry Decision

```
READ settings.resumeOnFailure from forge.config.yaml
READ settings.maxPhaseRetries from forge.config.yaml (default: 3)

IF resumeOnFailure is false:
  HALT — "Phase <phase-id> failed. resumeOnFailure is disabled."

IF attempt >= maxPhaseRetries:
  HALT — "Phase <phase-id> failed after <maxPhaseRetries> attempts. Max retries exhausted."

OTHERWISE:
  Increment attempt counter
  Log retry attempt to forge-log.jsonl
  Re-execute the phase skill from step 3d
```

#### 4c. Diminishing Returns — Stuck Detection

Track consecutive failure error messages. Apply the circuit breaker pattern:

```
IF the last 3 consecutive failures on the same phase produced:
  - The same error message, OR
  - Errors matching the same pattern (e.g., same failing test, same missing file), OR
  - Low-token continuations (agent producing minimal output, indicating it has no new approach)

THEN:
  The agent is STUCK. Retrying will not help.
  HALT immediately with diagnostic:
    "STUCK DETECTED on phase <phase-id>:
     Attempted <N> times with same failure pattern: <error-pattern>
     Last 3 errors: <error-1>, <error-2>, <error-3>
     Recommendation: Manual intervention required."
```

This prevents the orchestrator from burning tokens on hopeless retries. The diminishing returns detector recognizes when the agent is making no progress and stops before wasting further resources.

**Specific stuck indicators:**
- 3+ consecutive failures with identical error strings
- 3+ consecutive low-token continuations (phase skill produces < 100 tokens of output)
- Same test failing with same assertion message across retries
- Same file operation failing across retries (e.g., file not found, permission denied)

### 5. Pipeline Completion

When all phases in `forge.config.yaml` have status `completed` in `forge.yaml`:

1. Set `currentPhase` to `null` in `forge.yaml`.
2. Set `updatedAt` to current timestamp.
3. Append final log entry:
```json
{
  "timestamp": "<ISO 8601>",
  "phase": "pipeline",
  "event": "completed",
  "data": { "totalPhases": 7, "totalDuration": "<seconds>" }
}
```
4. Produce a pipeline summary with: phases completed, total duration, artifacts produced, decisions made.

## Exit Gate

All conditions must be satisfied:

- **`all-phases-completed`** — Every phase in `forge.config.yaml` has status `completed` in `forge.yaml`
- **`state-consistent`** — `forge.yaml` reflects the final state with all artifacts recorded
- **`log-complete`** — `forge-log.jsonl` contains entries for every phase transition

## HALT Conditions

**HALT immediately and stop pipeline execution if:**

1. **Config missing** — `forge.config.yaml` does not exist or is malformed. Log: `"HALT: forge.config.yaml missing or invalid"`
2. **Entry gate failed** — A phase's entry gate conditions are not met. Log: `"HALT: entry gate not satisfied for phase <id> — missing: <conditions>"`
3. **Exit gate failed (after retries)** — A phase's exit gate conditions are not met after all retry attempts. Log: `"HALT: exit gate not satisfied for phase <id> — missing artifact: <artifact>"`
4. **Max retries exhausted** — A phase has failed `maxPhaseRetries` times. Log: `"HALT: phase <id> failed after <N> retries"`
5. **Stuck detected** — Diminishing returns detector triggered (3 consecutive same-pattern failures). Log: `"HALT: stuck on phase <id> — same error pattern repeated <N> times"`
6. **Phase skill HALT** — A phase skill itself issues a HALT. Propagate the HALT upward. Log: `"HALT: phase <id> skill halted — <reason>"`

On any HALT:
- Update `forge.yaml`: set `blockedOn` to the halt reason, set phase status to `failed`
- Append halt event to `forge-log.jsonl`
- Stop execution — do not proceed to the next phase

## State File Formats

### forge.yaml (Pipeline State)

```yaml
version: "1.0"
workitem:
  source: "github-issues"
  ref: "123"
currentPhase: "validate"
phases:
  init:
    status: completed
    startedAt: "2026-04-03T10:00:00Z"
    completedAt: "2026-04-03T10:05:00Z"
    artifacts: [context-map, readiness-assessment]
  validate:
    status: active
    startedAt: "2026-04-03T10:05:01Z"
    completedAt: null
    artifacts: []
decisions:
  - phase: init
    decision: "Proceed with MEDIUM complexity"
    rationale: "7 files affected, clear boundaries"
    timestamp: "2026-04-03T10:05:00Z"
blockedOn: null
startedAt: "2026-04-03T10:00:00Z"
updatedAt: "2026-04-03T10:05:01Z"
```

### forge-log.jsonl (Event Log)

Each line is a JSON object:
```json
{"timestamp":"2026-04-03T10:00:00Z","phase":"init","event":"started","data":{"attempt":1}}
{"timestamp":"2026-04-03T10:05:00Z","phase":"init","event":"completed","data":{"artifacts":["context-map","readiness-assessment"],"duration":"300s"}}
{"timestamp":"2026-04-03T10:05:01Z","phase":"validate","event":"started","data":{"attempt":1}}
```

## Artifacts Produced

| Artifact | Description |
|----------|-------------|
| `forge.yaml` | Updated pipeline state after each phase transition |
| `forge-log.jsonl` | Append-only event log with all phase transitions, errors, retries, and halts |
| Pipeline summary | Final summary of all phases, durations, artifacts, and decisions |
