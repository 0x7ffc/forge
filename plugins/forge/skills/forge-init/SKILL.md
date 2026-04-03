---
name: forge-init
description: "Workspace Initialization — loads work item, maps codebase, and assesses readiness before any implementation begins."
tools: [grep, read, write, bash, lsp]
---

# forge-init: Workspace Initialization

## Purpose

Bootstrap a Forge delivery session. This phase loads the target work item from the configured provider, creates the initial state file, maps the relevant codebase, and assesses whether the work is ready to proceed. Everything downstream depends on the artifacts produced here.

## Entry Gate

**Prerequisites: none** — this is the first phase in the Forge workflow. No prior gates need to be satisfied.

## Steps

### 1. Load Work Item

Read the work item from the configured provider using available tool calls.

- Retrieve the work item referenced in `forge.config.yaml` under `integrations.workitem`
- Extract: `id`, `title`, `description`, `status`, `labels`, `metadata`, `source`
- Validate that the response contains at minimum an `id` and `title`
- If the work item cannot be loaded (provider unreachable, invalid reference, or ambiguous match):
  - **HALT** — do not proceed. Log the failure reason and exit.

Store the loaded work item data for use in subsequent steps.

### 2. Initialize Forge State

Create the initial `forge.yaml` state file from the template.

- Copy `templates/forge.yaml` to the working directory as `forge.yaml`
- Fill in the `workitem` field with `{ source: "<provider>", ref: "<work-item-id>" }`
- Set `currentPhase` to `"init"`
- Set `startedAt` to the current ISO 8601 timestamp
- Set `updatedAt` to the current ISO 8601 timestamp
- Add the `init` phase entry to `phases`:
  ```yaml
  init:
    status: active
    startedAt: "<now>"
    completedAt: null
    artifacts: []
  ```

### 3. Map Relevant Codebase

Identify the files and modules relevant to this work item.

- Parse the work item title, description, and labels for keywords, module names, file paths, and identifiers
- Use search tools (grep, find, LSP symbol search) to locate:
  - Files directly mentioned in the work item
  - Files containing symbols, types, or functions referenced in the description
  - Test files associated with the identified source files
  - Configuration files that may be affected
- For each relevant file, record:
  - File path (relative to repo root)
  - Relevance reason (e.g., "contains function `processShipment` mentioned in WI description")
  - Estimated change likelihood: `high`, `medium`, `low`

Produce the **context-map** artifact:
```json
{
  "type": "context-map",
  "files": [
    {
      "path": "src/module/handler.ts",
      "relevance": "contains target function",
      "changeLikelihood": "high"
    }
  ],
  "totalFiles": 5,
  "searchTermsUsed": ["processShipment", "ShipmentHandler"]
}
```

### 4. Assess Complexity and Readiness

Evaluate the scope and complexity of the work item based on the context-map.

**Complexity levels:**

| Level | Criteria |
|-------|----------|
| **TRIVIAL** | < 3 files affected, estimated < 30 minutes, single module, no cross-cutting concerns |
| **MEDIUM** | 3–10 files affected, single repo, may span 2–3 modules, clear boundaries |
| **COMPLEX** | 10+ files affected, multi-repo or multi-module, cross-cutting concerns, unclear boundaries |

**Assess for risks and blockers:**
- Are there files with no test coverage?
- Are there circular dependencies in the affected modules?
- Does the work item description have ambiguities or missing acceptance criteria?
- Are there recent changes to affected files that might cause merge conflicts?

Produce the **readiness-assessment** artifact:
```json
{
  "type": "readiness-assessment",
  "complexity": "MEDIUM",
  "fileCount": 7,
  "risks": [
    "No test coverage for src/legacy/converter.ts",
    "Recent changes to shared utility module"
  ],
  "blockers": [],
  "recommendation": "proceed"
}
```

If blockers are found that prevent safe delivery:
- **HALT** — set `recommendation` to `"blocked"`, document the blockers, and do not proceed.

### 5. Write Forge Log Entry

Append the first entry to `forge-log.jsonl`:

```json
{
  "timestamp": "<ISO 8601>",
  "phase": "init",
  "event": "started",
  "data": {
    "workitem": "<work-item-id>",
    "complexity": "<TRIVIAL|MEDIUM|COMPLEX>",
    "filesIdentified": <count>
  }
}
```

### 6. Update Forge State with Artifacts

Update `forge.yaml`:

- Add `"context-map"` and `"readiness-assessment"` to `phases.init.artifacts`
- Set `updatedAt` to current timestamp
- If all exit conditions are met, set `phases.init.status` to `"completed"` and `phases.init.completedAt`

## Exit Gate

All three conditions must be satisfied:

- **`workitem-loaded`** — Work item successfully retrieved with valid `id` and `title`
- **`codebase-mapped`** — Context-map artifact produced with at least one relevant file identified
- **`readiness-assessed`** — Readiness-assessment artifact produced with a complexity level and recommendation

## HALT Conditions

**HALT immediately and do not proceed to the next phase if:**

1. **Work item unloadable** — The configured provider returns an error, the work item reference is invalid, or the provider is unreachable. Log: `"HALT: unable to load work item — <reason>"`
2. **Ambiguous work item** — The work item reference resolves to multiple items or the description is too vague to identify any relevant codebase files. Log: `"HALT: ambiguous work item — <details>"`
3. **Blocked readiness** — The readiness assessment identifies hard blockers (e.g., required module is missing, critical dependency is broken). Log: `"HALT: readiness blocked — <blockers>"`

On HALT, write a `forge-log.jsonl` entry with `event: "halted"` and the reason, then stop execution.

## Artifacts Produced

| Artifact | Description |
|----------|-------------|
| `context-map` | List of relevant files with paths, relevance reasons, and change likelihood |
| `readiness-assessment` | Complexity rating (TRIVIAL/MEDIUM/COMPLEX), risks, blockers, and proceed/blocked recommendation |
| `forge.yaml` | Initialized state file with work item reference and phase tracking |
| `forge-log.jsonl` | First log entry recording phase start, work item ID, complexity, and file count |
