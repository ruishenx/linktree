---
title: "How should you split and assign the work?"
workflowId: part5
nav: "V Orchestration"
order: 50
lab: execution
date: "2026-12-31"
description: "Select a step to assign it. Start with one route, send failures to another actor or compare independent proposals."
---

## Find independently testable deliverables

A retailer wants fewer repeat calls about returns. Splitting a reply into testable steps reveals where stronger reasoning might pay.
 
|Step|Example owner|Check|On failure|
|---|---|---|---|
|Set objectives|T6 R3 A0 · owner|Use a seven-day window and limit false promises and escalation delays|Resolve conflicting goals first|
|Draft alternatives|T5 R3 A1 · Luna Medium or Kimi Flash|Compare proactive messages with staged inquiries|Change constraints for duplicate ideas|
|Review policy|T3 R3 A1 · Sol High or V4 Pro|Separate receipt, refund and advance shipping notices|Refer missing status to staff|
|Replay|T4 R3 A2 · sandbox|Change advice after a delivery reversal and log predictions and results|Stop after two uninformative steps|
|Check and decide|T0 + T6 · code and owner|Deduplicate tickets and compare repeat calls, promises and hours|Stop on violations. Keep the original if checks fail|
 
Use synthetic tickets. Exclude cloud routes for local-only records. Track lookups, rewriting, inspection, handoffs and follow-ups by original ticket in the [break-even sheet](../part6/ch12.md). Refunds, messages and releases require separate approval.

## Single route, fallback and parallel work

- **Single route.** One delivery and one independent check. Keep it when it passes.
- **Fallback.** A attempts the batch. B receives failed items, sources and the remaining budget. Merge by original ID and apply the same criteria.
- **Parallel.** Give both the same sources without showing the other answer. Check evidence, then review disagreement. Shared errors can survive a vote.

Every handoff needs the source version, prior actions, observations, hypothesis, remaining budget and exclusions. Approve external actions separately. Assistance counts only for that step. Without an environment and an actual return, leave validation at the planning stage.

## Marginal value of a second actor

On 100 jobs, a single route costs ¥110 with 92 passes. The fallback costs ¥128 with 97. Five extra passes cost ¥18, or ¥3.60 each. A 95% minimum eliminates the original. If both pass, check review time, tail latency and new errors. Compare end-to-end batches. The routes may share failure modes.

[09 Matched trials](ch09.md) · [10 Six workflow patterns](ch10.md) · [11 Simplify tasks](ch11.md) · [12 International outage drill](outage.md)
