# Forge

> Harness-engineered workitem delivery for any AI coding agent

Forge is an AllAgents plugin that adds a phase-gated delivery workflow for issue-driven software work. It packages harness engineering practices into portable markdown skills and agents, so teams can reuse the same delivery loop across clients that support AllAgents, including Claude Code, OpenCode, and VS Code Copilot Chat.

## What is Forge?

Forge is an AllAgents plugin that provides a phase-gated delivery workflow for issue-driven software work. It packages best practices from harness engineering into portable skill files and agent definitions. It works with AI coding agents that support AllAgents, including Claude Code, OpenCode, VS Code Copilot Chat, and other compatible clients.

## Quick Start

```bash
npx allagents plugin install forge@0x7ffc/forge
npx allagents update
```

Basic usage:

```text
/forge https://github.com/your/repo/issues/42
```

## How It Works

Forge moves work through seven phases:

```text
init -> validate -> propose -> design -> code -> verify -> submit
```

Each phase has entry and exit gates. A phase starts only when upstream conditions are satisfied, and it finishes only when its required artifacts or checks are complete. That keeps the workflow from racing ahead on bad assumptions or half-finished evidence.

## Phases Table

| Phase | Purpose | Exit Gates |
|-------|---------|------------|
| init | Load workitem, map codebase | workitem-loaded, codebase-mapped, readiness-assessed |
| validate | Clarify requirements, bound scope | requirements-clear, scope-bounded |
| propose | Decide approach, identify risks | approach-decided, risks-identified |
| design | Document design, specify tests | design-documented, tests-specified |
| code | Implement with TDD | tests-pass, lint-clean, code-matches-design |
| verify | Independent QA review | all-tests-pass, no-regressions, acceptance-met |
| submit | Commit, PR, update tracker | changes-committed, pr-created, workitem-updated |

## Agents Table

| Agent | Role | Access |
|-------|------|--------|
| forge-orchestrator | Pipeline coordinator, phase sequencing, gate enforcement | Full (read + write) |
| forge-researcher | Context gathering, codebase analysis | Read-only |
| forge-implementer | Code implementation with TDD | Full (read + write) |
| forge-reviewer | Independent QA, evidence capture | Read-only |

## Configuration

`forge.config.yaml` controls the workflow shape. You can customize phase order, gate definitions, integration providers such as `github-issues` or `jira`, and operational settings like retry limits or the evidence directory. See `examples/` for sample configurations.

## Customization

Forge is meant to be adapted to each repo.

- Add or remove phases by editing the workflow phase list.
- Change gate conditions to match your delivery checks and evidence rules.
- Point workitem integration at a different tracker.
- Add custom MCP tools where your agents need more repo or platform context.

## Supported Platforms

- Claude Code (native)
- OpenCode
- VS Code Copilot Chat
- Any AllAgents-compatible client (23+ platforms)

## Philosophy

Forge follows a harness engineering model: slow down before code, then move with evidence. Phase gates stop the pipeline from spending tokens and effort on the wrong interpretation of a task. If requirements are unclear or the design is weak, the workflow catches that before implementation expands the mistake.

The agent split is deliberate. A researcher gathers context, an implementer changes code, and a reviewer checks the result from the outside. That separation helps reduce confirmation bias and keeps each phase focused on one job.

State files make the workflow durable. `forge.yaml` tracks current progress, while `forge-log.jsonl` keeps an append-only record of transitions and outcomes. Together they support resume after interruption and create a trail that teams can inspect to improve future runs.

## License

MIT
