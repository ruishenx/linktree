---
title: "How should you split and assign the work?"
workflowId: part5
nav: "V Orchestration"
order: 50
lab: execution
date: "2026-12-29"
description: "Select a step to assign it. Start with one route, send failures to another actor or compare independent proposals."
---

## Find independently testable deliverables

Consider a lesson on prefix sums. Only one step may need expensive reasoning.

|Step|Example assignment|Delivery|On failure|
|---|---|---|---|
|Set the goal|T6 R3 A0 · teacher|Students solve a new range-sum problem independently|Write the test before proceeding|
|Generate options|T5 R3 A1 · Luna Low or Kimi Instant|Distinct analogies with assumptions marked|Change constraints if repetitive|
|Screen|T3 R3 A1 · teacher or second setup|Check prerequisites, time and pitfalls|Return conflicts for review|
|Pilot|T4 R3 A2 · teacher brings approved anonymous observations to Sol High or a local setup|Adapt the explanation, preserving predictions and actual answers|Stop after two attempts without new evidence|
|Recheck and decide|T0 + T6 · code and teacher|Cross-check outputs, then judge transfer|Repair examples or redesign the approach|

For local-only data, remove all cloud options. Use installed local tools to draft, then have the teacher run the pilot and verify observations. Change actors within permitted routes above. The page designs a plan offline.

## Single route, fallback and parallel work

- **Single route.** One delivery and one independent check. Keep it when it passes.
- **Fallback.** A attempts the batch. B receives failed items, sources and the remaining budget. Merge by original ID and apply the same criteria.
- **Parallel.** Give both the same sources without showing the other answer. Check evidence, then review disagreement. Shared errors can survive a vote.

Every handoff needs the source version, prior actions, observations, hypothesis, remaining budget and exclusions. Approve external actions separately. Assistance counts only for that step. Without an environment and an actual return, leave validation at the planning stage.

## Marginal value of a second actor

On 100 jobs, a single route costs ¥110 with 92 passes. The fallback costs ¥128 with 97. Five extra passes cost ¥18, or ¥3.60 each. A 95% minimum eliminates the original. If both pass, check review time, tail latency and new errors. Compare end-to-end batches. The routes may share failure modes.

[09 Matched trials](ch09.md) · [10 Six workflow patterns](ch10.md) · [11 Simplify tasks](ch11.md) · [International outage](outage.md)
