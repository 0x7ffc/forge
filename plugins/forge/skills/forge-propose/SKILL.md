---
name: forge-propose
description: "Evaluate multiple technical approaches for the validated workitem and select the best solution with documented trade-offs and risk analysis."
tools: [grep, read, write]
---

# forge-propose: Solution Proposal

## Purpose

Review the validated requirements and bounded scope from the validate phase, then identify, compare, and select a technical approach for implementation. This phase ensures that the chosen solution is not the first idea that comes to mind, but the result of deliberate evaluation of multiple feasible alternatives.

## Entry Gate

- `validate.complete` — Requirements are clear and scope is bounded before proposing solutions.

## Steps

### 1. Review Validated Context

- Read the artifacts from the validate phase: confirmed requirements, scope boundaries, and any constraints identified.
- Understand the codebase area affected by reviewing mapped files and modules from the init phase.
- Identify architectural patterns already in use that may constrain or guide the solution.

### 2. Identify Feasible Approaches

Generate **2–3 distinct technical approaches** that could satisfy the requirements. Each approach should represent a genuinely different strategy, not minor variations of the same idea.

For each approach, document:

| Field            | Description                                                |
| ---------------- | ---------------------------------------------------------- |
| **Name**         | Short descriptive label (e.g., "Adapter Pattern", "Inline Extension") |
| **Summary**      | 1–2 sentence overview of the approach                      |
| **Pros**         | Concrete advantages — maintainability, performance, simplicity |
| **Cons**         | Concrete disadvantages — complexity, coupling, risk         |
| **Risk Level**   | LOW / MEDIUM / HIGH with justification                     |
| **Effort**       | Estimated relative effort (e.g., small / medium / large)   |

### 3. Compare and Select

- Evaluate each approach against the validated requirements and scope constraints.
- Consider the trade-off between short-term velocity and long-term maintainability.
- Do NOT default to the first approach listed — perform genuine comparison across all candidates.
- Select the recommended approach and document the rationale for why it was chosen over the alternatives.
- If two approaches are close, document why the selected one edges ahead.

### 4. Identify Risks and Mitigations

For the selected approach, document:

- **Known risks**: Technical risks, integration risks, edge cases that may surface.
- **Mitigations**: Concrete steps to reduce or eliminate each risk.
- **Open questions**: Anything that remains uncertain and how it will be resolved during design or implementation.

### 5. Produce Artifacts

Write the proposal artifacts to the evidence directory:

- **approach-decided**: The selected approach with full rationale, including the comparison table and why alternatives were rejected.
- **risks-identified**: The risk register with mitigations for the selected approach.

## Exit Gate

- `approach-decided` — A single technical approach has been selected with documented rationale and comparison against alternatives.
- `risks-identified` — All known risks for the selected approach are documented with mitigations.

## HALT Conditions

- **All approaches are HIGH risk**: If every identified approach carries HIGH risk with no viable mitigation, HALT and escalate to the operator. Do not proceed to design with an unacceptably risky solution.
- **Requirements are ambiguous**: If reviewing the validated context reveals that requirements are not actually clear enough to propose solutions, HALT and return to the validate phase.
- **No feasible approach found**: If the codebase constraints or technical limitations make it impossible to satisfy the requirements with any reasonable approach, HALT and report the infeasibility.

## Artifacts Produced

| Artifact            | Description                                                        |
| ------------------- | ------------------------------------------------------------------ |
| `approach-decided`  | Selected approach with pros/cons comparison and selection rationale |
| `risks-identified`  | Risk register: risk descriptions, severity, and mitigations        |
