---
name: forge-design
description: "Detailed design phase — translates the selected approach into a file-level implementation plan with TDD test specifications"
tools: [grep, read, write]
---

# forge-design: Detailed Design

## Purpose

Transform the selected approach from the propose phase into a concrete, file-level implementation plan. Every design must include test specifications before code is written, ensuring TDD discipline throughout delivery.

## Entry Gate

- `propose.complete` — The propose phase has completed with an `approach-decided` artifact identifying which solution path to follow and a `risks-identified` artifact cataloguing known risks.

## Steps

### 1. Review the Selected Approach

Read the propose phase artifacts to understand:
- Which approach was selected and why
- Identified risks and their mitigations
- Scope boundaries established during validation

### 2. Create the File-Level Plan

Enumerate every file that will be created or modified. For each file, document:
- **Path**: Full path relative to the project root
- **Action**: `create` | `modify` | `delete`
- **Purpose**: Why this file changes and what it contributes
- **Key changes**: Specific functions, types, exports, or logic being added/changed
- **Integration points**: How this file connects to existing code and other changed files

Structure the file-level plan as a checklist so progress can be tracked mechanically.

### 3. Specify Tests Before Code (TDD)

For every behavioural change in the file-level plan, define test cases **before any code is written**. Each test specification must include:
- **Test name**: Descriptive name following `it("should …")` convention
- **Preconditions**: Setup or fixtures required
- **Action**: What is being exercised
- **Expected outcome**: Machine-verifiable assertion
- **File location**: Which test file this belongs to

Group test specifications by the source file they verify. The goal is that an engineer can write the test file directly from this specification with no ambiguity.

> **TDD rule**: Tests must be specified prior to implementation. No code file may be planned without corresponding test cases. This is non-negotiable.

### 4. Define Acceptance Criteria

Specify acceptance criteria that are machine-verifiable:
- All specified tests pass (`bun test` / `npm test` exit 0)
- Linter produces no new errors (`lint-clean`)
- Type-checker produces no new errors
- No unrelated test regressions
- Artifacts match the design document (code-matches-design)

Acceptance criteria must be checkable by a CI pipeline or a verification script — no subjective human judgement required.

### 5. Document Integration Points

For each integration point with existing code, document:
- **Dependency**: Which existing module/function is consumed
- **Contract**: Expected inputs, outputs, and error behaviour
- **Risk**: What could break if the contract changes
- **Verification**: How integration correctness is tested (integration test, contract test, or type-check)

### 6. Produce Design Artifacts

Write the final design artifacts to the evidence directory:
- **`design-documented`**: The file-level plan with all changes enumerated, integration points mapped, and acceptance criteria listed.
- **`tests-specified`**: The complete test case list, grouped by file, ready for TDD implementation.

## Exit Gate

- `design-documented` — A file-level plan exists covering which files to create/modify, what changes in each, and how they integrate.
- `tests-specified` — A complete test specification exists for every planned behavioural change, written before code. This gate is **required** and cannot be skipped.

## HALT Conditions

**HALT and escalate** if any of the following are true:

- The proposed approach requires changes **outside the scope** established in the validate phase. Do not expand scope silently — HALT and request a re-validation.
- A required integration point has an **unstable or undocumented contract**. HALT until the contract is clarified.
- The design would require **modifying test infrastructure** (test frameworks, CI config, shared fixtures) in ways that affect other workitems. HALT and coordinate.
- The number of files to change exceeds the complexity threshold and cannot be broken into smaller deliverables. HALT and propose decomposition.
- **No test cases** can be defined for a planned change (indicates the change is not well-understood). HALT — if you cannot specify a test before coding, the design is incomplete.

## Artifacts Produced

| Artifact | Description |
|---|---|
| `design-documented` | File-level plan: files to create/modify, changes per file, integration points, acceptance criteria |
| `tests-specified` | Complete test case specifications grouped by file, ready for TDD implementation |
