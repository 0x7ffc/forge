---
name: forge-verify
description: "Verification phase — run full test suite, check for regressions, capture evidence, and cross-reference implementation against design."
tools: [grep, read, bash, playwright]
---

# forge-verify: Verification

## Purpose

Independently verify that the implementation is correct, complete, and introduces no regressions. This phase acts as a quality gate between coding and submission — it validates the work against the original design artifact, runs the full test suite, and captures auditable evidence of all verification activities.

**This is NOT self-verification.** The verify phase cross-references the implementation against the design artifact produced in the design phase. Any divergence between design and implementation must be flagged and resolved before proceeding.

## Entry Gate

- `code.complete` — All implementation work is finished, tests written during the code phase are passing, and linting is clean.

## Steps

### 1. Load Design Artifact

Read the design artifact from `.forge/artifacts/design/` to establish the verification baseline. This is the source of truth for what was supposed to be built.

- Parse the design document for expected behaviors, interfaces, and edge cases
- Extract the test specifications listed in the design
- Note any acceptance criteria or constraints

### 2. Run Full Test Suite

Execute the **entire** test suite — not just tests written for the current change.

```bash
bun test
```

- Capture the full terminal output including pass/fail counts
- Save test output to `.forge/artifacts/verify/test-results.log`
- If any test fails, record which tests failed and whether they are new or pre-existing

### 3. Check for Regressions

Compare test results against the baseline. A regression is any previously-passing test that now fails.

- If regressions are detected: **HALT** — do not proceed. Regressions must be fixed before verification can continue
- Document each regression with the test name, file, and failure message
- Save regression report to `.forge/artifacts/verify/regression-report.md`

### 4. Cross-Reference Against Design

Walk through each requirement in the design artifact and verify it is implemented:

- Compare the design's specified interfaces against the actual code
- Verify each behavior described in the design has a corresponding test
- Flag any divergence — implementation that deviates from design without documented rationale
- Save the cross-reference checklist to `.forge/artifacts/verify/design-crossref.md`

### 5. Capture Evidence

All verification must produce auditable evidence. Evidence types depend on what was built:

**For UI changes:**
- Take screenshots of the implemented UI using Playwright
- Capture before/after screenshots if modifying existing UI
- Save screenshots to `.forge/artifacts/verify/screenshots/`

**For CLI or terminal tools:**
- Capture terminal output showing the tool in action
- Include both success and error-handling output
- Save output logs to `.forge/artifacts/verify/output/`

**For API changes:**
- Capture response bodies from representative API calls
- Include request/response pairs showing correct behavior
- Save to `.forge/artifacts/verify/api-evidence/`

**For library or internal changes:**
- Capture test output showing the feature exercised
- Include log output demonstrating correct behavior
- Save to `.forge/artifacts/verify/logs/`

### 6. Produce Verification Summary

Create a verification summary at `.forge/artifacts/verify/summary.md` that includes:

- Test suite results (total, passed, failed, skipped)
- Regression status (none found / list of regressions)
- Design cross-reference status (all items verified / divergences found)
- Evidence manifest (list of all captured evidence files with paths)

## Exit Gate

- `qa-evidence-captured` — All verification evidence has been saved to `.forge/artifacts/verify/` and a summary manifest exists
- `no-regressions` — The full test suite passes with no regressions against the pre-change baseline

## HALT Conditions

**HALT immediately and do not proceed if any of the following are true:**

1. **Regressions detected** — Any previously-passing test now fails. Fix regressions before re-running verification.
2. **Design divergence without rationale** — Implementation differs from the design artifact and no documented reason exists for the change. Resolve with the design phase or update the design artifact.
3. **Evidence capture fails** — Cannot produce the required evidence (e.g., screenshot tooling broken, test runner crashes). Resolve the tooling issue before continuing.
4. **Test suite cannot run** — Build failures, missing dependencies, or environment issues prevent running the full suite.

## Artifacts Produced

| Artifact | Path | Description |
|----------|------|-------------|
| Test results log | `.forge/artifacts/verify/test-results.log` | Full test suite output |
| Regression report | `.forge/artifacts/verify/regression-report.md` | Regression analysis (empty if none) |
| Design cross-reference | `.forge/artifacts/verify/design-crossref.md` | Design vs implementation checklist |
| Evidence files | `.forge/artifacts/verify/screenshots/`, `output/`, `logs/` | Screenshots, terminal output, log captures |
| Verification summary | `.forge/artifacts/verify/summary.md` | Overall verification status and evidence manifest |
