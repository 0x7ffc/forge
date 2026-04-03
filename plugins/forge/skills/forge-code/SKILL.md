---
name: forge-code
description: "Implementation phase — translate the design artifact into working code using strict TDD and scope discipline."
tools: [grep, read, write, bash, lsp]
---

# forge-code: Implementation

## Purpose

Transform the design artifact into working, tested code. This phase follows a strict RED-GREEN-REFACTOR TDD cycle and only implements what the design specifies — nothing more, nothing less.

## Entry Gate

- `design.complete` — The design phase must be finished with a documented design artifact (file plan, interface contracts, test specifications) before implementation begins.

## Steps

### 1. Read the Design Artifact

- Load the design document produced by `forge-design`.
- Identify the **file plan** (which files to create/modify), **interface contracts**, and **test specifications**.
- Do NOT create files that are not in the design. Any file not in the design is out of scope.

### 2. Write Failing Tests (RED)

- For each component in the design, write tests **before** writing implementation code.
- Tests must assert the contracts and behaviors specified in the design.
- Run the test suite — all new tests should **fail** (RED). This confirms they are testing real behavior, not passing vacuously.
- If tests pass before implementation, they are not testing the right thing — rewrite them.

### 3. Implement to Pass (GREEN)

- Write the **minimum code** needed to make each failing test pass.
- Do not over-engineer. Do not add features not in the design.
- Run tests after each significant change. The goal is to move from RED to GREEN incrementally.
- Only proceed once all tests pass (GREEN).

### 4. Refactor (REFACTOR)

- With all tests green, clean up the code:
  - Remove duplication.
  - Improve naming and readability.
  - Extract helpers if warranted by the design.
- Run tests after each refactor step to ensure nothing regresses.
- Do NOT add new functionality during refactoring.

### 5. Lint and Fix

- Run the project linter on all changed files.
- Fix any linting errors or warnings.
- Re-run tests to confirm fixes did not break anything.

### 6. Verify Scope Adherence

- Compare implemented changes against the design artifact.
- Every created/modified file must appear in the design's file plan.
- No files should exist that are not in the design.
- Produce a diff summary showing alignment between design and implementation.

## Exit Gate

- `tests-pass` — All tests pass. Evidence: test runner output showing zero failures.
- `lint-clean` — Linter reports no errors. Evidence: linter output showing clean run.
- `code-matches-design` — Implementation matches the design artifact. Evidence: diff summary confirming all designed files are implemented and no undesigned files were created.

## HALT Conditions

### Circuit Breaker

After **3 consecutive failures** on the same test or build step, **HALT immediately**. Do not continue attempting fixes. Instead:

1. Record the failure pattern and what was tried.
2. Capture the current state as an artifact.
3. Signal the orchestrator that the code phase is stuck and needs intervention.

### Diminishing Returns Detection

If you are making changes but tests are not converging toward green — e.g., fixing one test breaks another, or the same test keeps failing with different errors — you are likely stuck in a loop. Stop and reassess:

- Re-read the design artifact. You may have misunderstood a contract.
- Check if the design itself has a gap that needs to go back to `forge-design`.
- Do not keep iterating if progress has stalled for more than 3 consecutive attempts.

## Artifacts Produced

| Artifact ID           | Description                                       |
|-----------------------|---------------------------------------------------|
| `tests-pass`          | Test runner output proving all tests pass          |
| `lint-clean`          | Linter output proving no errors or warnings        |
| `code-matches-design` | Diff summary showing implementation matches design |

## Scope Discipline

> **Rule**: Only implement what was designed. If a file, function, or behavior is not in the design, it is not in scope for this phase.

- If you discover something missing from the design, do NOT implement it speculatively. Record it as a gap and flag it for the orchestrator.
- If you realize the design needs changes, HALT and escalate — do not silently deviate.
- Every line of code should trace back to a design decision.
