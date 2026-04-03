---
name: forge
description: "Start or resume a Forge workitem delivery pipeline"
args: [workitem_reference]
---

# /forge

The `/forge` command controls the Forge delivery pipeline by using `forge.yaml` as pipeline state and `forge-log.jsonl` as the append-only audit log. It invokes the `forge-orchestrator` agent to run pipeline phases.

## Mode 1 — Resume

When `forge.yaml` already exists and has active work:

1. Detect `forge.yaml` in the workspace root.
2. Read the current phase and phase statuses from state.
3. Resume execution from the current phase by invoking `forge-orchestrator`.
4. Continue writing transitions and outcomes to `forge-log.jsonl`.

## Mode 2 — New Pipeline

When no active `forge.yaml` exists and a `workitem_reference` argument is provided:

1. Accept a work item reference (URL, issue number, or ID).
2. Start a new pipeline and create initial `forge.yaml` state in the workspace root.
3. Invoke `forge-orchestrator` to begin from the init phase.
4. Record initialization and phase transitions in `forge-log.jsonl`.

## Mode 3 — Status Display

When called without an argument, or when the user only wants status:

- If `forge.yaml` exists, display pipeline status including current phase, progress, and pending gates.
- If `forge.yaml` does not exist, display usage instructions for starting a new pipeline with `/forge [workitem_reference]`.
- Mention where execution history is tracked in `forge-log.jsonl`.
