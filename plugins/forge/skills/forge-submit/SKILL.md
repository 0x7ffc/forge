---
name: forge-submit
description: "Submission phase — create a well-formed commit/PR, attach evidence, handle review feedback loops, and finalize delivery."
tools: [grep, read, write, bash]
---

# forge-submit: Submission

## Purpose

Package verified code changes into a well-formed submission (commit + pull request), attach evidence artifacts, and shepherd the change through review. If review feedback is received, re-enter the code phase to address it, then re-submit.

## Entry Gate

- `verify.complete` — all verification checks have passed before submission begins

## Steps

### 1. Prepare the Commit

1. Stage all changed files relevant to the work item.
2. Craft a commit message with:
   - **Title**: A concise summary referencing the work item ID (e.g., `fix(module): description [WI-1234]`).
   - **Body**: Brief summary of what changed and why, including any design decisions made during the propose/design phases.
3. Create the commit using the configured code provider (git).

### 2. Create the Pull Request

1. Push the branch to the remote using the configured code provider.
2. Open a pull request (or merge request) via the configured provider with:
   - **Title**: Same as the commit title, including the work item reference.
   - **Description**: Include:
     - Summary of changes and motivation
     - Key design decisions from the proposal phase
     - Links to evidence artifacts (test results, lint reports, verification output)
     - Reference to the originating work item
3. Do **not** auto-merge. All submissions require review.

### 3. Attach Evidence Artifacts

1. Collect evidence from the `evidenceDir` (`.forge/artifacts`):
   - Test execution results
   - Lint/static analysis reports
   - Verification phase output
   - Any screenshots or logs produced during development
2. Attach or link evidence artifacts in the PR description or as PR comments.
3. Ensure traceability: every claim in the PR description should be backed by an artifact.

### 4. Update Work Item Status

1. If the work item provider supports status transitions, update the work item to reflect that a PR has been submitted (e.g., move to "In Review" or equivalent).
2. Add a comment to the work item linking to the PR.

### 5. Handle Review Feedback

1. Monitor for review comments on the PR.
2. If review feedback is received:
   - Assess whether changes are required.
   - If changes are needed, **re-enter the code phase** to address the feedback. This creates a feedback loop: `submit → review → code → verify → submit`.
   - After addressing feedback, create a new commit, push, and update the PR.
   - Respond to each review comment indicating how it was addressed.
3. If no changes are required (review approved), proceed to finalization.

### 6. Finalize Submission

1. Confirm the PR has been approved by the required reviewers.
2. Write a final `forge-log.jsonl` entry:
   ```json
   {"phase": "submit", "status": "completed", "pr": "<pr-url>", "reviewRounds": <n>}
   ```
3. Produce exit gate artifacts.

## Exit Gate

- `pr-created` — a pull request exists and is linked to the work item
- `review-addressed` — all review comments have been resolved (either by code changes or discussion)

## HALT Conditions

- **PR creation fails**: If the pull request cannot be created after retrying (e.g., permission errors, remote unreachable), HALT and report the failure. Do not silently retry indefinitely.
- **Review rejected after 2 rounds**: If the reviewer explicitly rejects the PR after 2 full review-and-address cycles, HALT and escalate. This prevents infinite feedback loops on fundamental design disagreements.
- **Merge conflicts**: If the target branch has diverged and conflicts cannot be resolved automatically, HALT and request human intervention.

## Feedback Loop

When review feedback requires code changes, the workflow loops back:

```
submit → review comments received
       → re-enter code phase (address feedback)
       → re-enter verify phase (confirm fixes)
       → re-enter submit phase (update PR)
```

This loop continues until the review is approved or the HALT condition (2 rejected rounds) is triggered. Each loop iteration should be logged in `forge-log.jsonl`.

## Artifacts Produced

| Artifact | Description |
|---|---|
| `pr-created` | Pull request URL and metadata |
| `review-addressed` | Summary of review rounds and resolutions |
| `forge-log.jsonl` | Final phase entry with status, PR link, and review round count |
| `evidence/` | Collected evidence artifacts attached to the PR |
