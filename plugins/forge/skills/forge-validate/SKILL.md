---
name: forge-validate
description: "Validate work item requirements, surface ambiguities, and establish scope boundaries before design begins."
tools: [grep, read, write, bash]
---

# forge-validate: Requirements Validation

## Purpose

Ensure that the work item requirements are complete, unambiguous, and bounded before any design or implementation begins. This phase transforms the raw context from init into validated, actionable requirements with explicit scope.

## Entry Gate

- `init.complete` — The init phase must be completed. The context-map artifact (codebase mapping, work item details, readiness assessment) must be available before validation can begin.

## Steps

### 1. Review Context-Map Artifact

Load and review the artifacts produced by the init phase:

- **Work item description**: Read the full description, acceptance criteria, and any linked references.
- **Codebase map**: Review the identified files, modules, and boundaries relevant to this change.
- **Readiness assessment**: Check any flags or concerns raised during init.

### 2. Identify Ambiguities

Analyze the work item description for:

- **Vague language**: Terms like "improve", "optimize", "handle better" without measurable criteria.
- **Missing acceptance criteria**: No clear definition of "done".
- **Undefined edge cases**: Scenarios not addressed by the description.
- **Conflicting requirements**: Statements that contradict each other.
- **Implicit assumptions**: Requirements that assume knowledge not stated explicitly.
- **Missing dependencies**: References to systems, APIs, or data not described.

For each ambiguity found, record:
- What is ambiguous
- Why it matters for implementation
- What clarification is needed

### 3. HALT If Ambiguities Exist

> **HALT**: If any ambiguities are identified in Step 2, the phase MUST stop and present them to the user for clarification. Ambiguities must never be guessed at or assumed away — they must be explicitly resolved by the user before proceeding.

List all ambiguities in a structured format:

```
HALT — Ambiguities requiring clarification:

1. [Ambiguity description]
   Impact: [Why this blocks implementation]
   Question: [Specific question for the user]

2. ...
```

Wait for user response. Once all ambiguities are resolved, update the requirements and continue to Step 4.

### 4. Establish Scope Boundaries

Define explicit scope boundaries:

**IN scope:**
- List each concrete change, feature, or fix included in this work item.
- Reference specific files, modules, or APIs that will be modified.

**OUT of scope (explicitly):**
- List related changes that will NOT be addressed.
- Document "nearby" improvements that are deferred.
- Note any tech debt observed but not being fixed.

### 5. Validate Dependencies

Confirm all dependencies are available and accessible:

- **Other work items**: Are there blocking work items that must be completed first?
- **Libraries/packages**: Are required libraries available at the needed versions?
- **APIs/services**: Are external services available and documented?
- **Permissions/access**: Is access to all required systems confirmed?

If any dependency is unavailable, document it as a blocker.

### 6. Produce Validated Requirements

Compile the final validated requirements document:

- Original work item description (preserved verbatim)
- Resolved ambiguities with user-provided answers
- Scope boundaries (in/out)
- Validated dependency list
- Any constraints or assumptions agreed upon

## Exit Gate

- `requirements-clear` — All ambiguities have been resolved. The requirements are complete, unambiguous, and documented. The validated requirements artifact is produced.
- `scope-bounded` — Explicit in-scope and out-of-scope boundaries are defined and documented. The scope boundary artifact is produced.

## HALT Conditions

| Condition | Trigger | Action |
|-----------|---------|--------|
| Ambiguous requirements | Any vague, conflicting, or incomplete requirement found | HALT and present to user for clarification |
| Missing acceptance criteria | Work item has no measurable "done" definition | HALT and ask user to define acceptance criteria |
| Unavailable dependency | A required library, service, or work item is not accessible | HALT and report the blocker to user |

**Critical rule**: Never proceed past a HALT. Never guess the answer to an ambiguity. The cost of building the wrong thing far exceeds the cost of asking a question.

## Artifacts Produced

| Artifact | Gate | Description |
|----------|------|-------------|
| `requirements-clear` | Exit | Resolved requirements document — original description plus all clarifications, with no remaining ambiguities |
| `scope-bounded` | Exit | Scope boundary document — explicit list of what is in scope and what is explicitly excluded |
