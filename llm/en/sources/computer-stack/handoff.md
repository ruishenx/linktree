---
title: "Split a development request into delegated actions and stop points"
nav: "An agent task brief"
order: 152
---

“Fix the schoolwide grade export and put it online.” That sentence combines actions with widely different risks. Choose a verifiable copy and let the agent proceed independently where possible. Then switch to real sending. Why does execution scope change with identical code and tests?

## A concrete handoff

|Specify first|Agreement for this task|
|---|---|
|Deliverables|Export patch on a separate branch, synthetic CSV and repeatable tests|
|Allowed access|Export module, temporary directory and fixed de-identified input|
|Invariants|Distinguish zero, pending and absent. Preserve student IDs and column order|
|Independent acceptance|Read back with a separately maintained parser and check row sets, values and status by student ID|
|Mandatory stop|Need original records, another dependency, broader privileges, changed expectations or external sending|
|Rollback|Discard temporary branch, regenerate and compare baseline files, retain failing examples|

This handoff leaves the agent free to choose a repair method. People define outcomes, constrain changes, arrange independent verification and decide whether the change reaches a shared system.

[[run:handoff]]

## Why keep two axes instead of one score?

First assess technical reliability. Can the task be replayed deterministically and compared with external facts? Then assess consequences. How many targets can be affected, how soon can mistakes be detected and can the action be reversed?

|Combination|Possible arrangement|
|---|---|
|Easy to verify, low impact|Automate on an isolated copy with failure records|
|Hard to verify, low impact|Gather explanations and counterexamples and narrow disagreement through small experiments|
|Easy to verify, high impact|Check each item automatically, execute in small authorized batches and configure automatic stops|
|Hard to verify, high impact|Start with read-only analysis and human rehearsals. Gather evidence before executing|

:::note dropdown Why one human approval can be insufficient

Suppose approval shows three targets, but the same named filter selects 300 at execution. Approval has lost its connection to the action. Bind it to explicit targets, version, permitted actions, expiration and quantity limits. Check again before acting and seek a fresh decision if conditions change.

Sound automation can replace repetitive review with a narrow class of preapproved actions. People design rules, executors enforce them and logs enable later review. Prompts convey intent. Tools and environments must actually constrain permissions. The rules here are teaching examples independent of any product's defaults.
:::

## Start with the most frequent task

Choose a weekly task that can be fully verified on a copy. Record the human baseline and compare accepted outcomes, review time and rework with agent assistance. If every run raises the same question about a field, record the decision in a maintained interface contract. The next change can reuse that answer.

[Return to the roadmap](index.md) and choose the agent task brief to download it. See also [matched trials](measure.md), [OpenAI sandboxing and approvals](https://learn.chatgpt.com/docs/sandboxing) and [Anthropic on agent design](https://www.anthropic.com/research/building-effective-agents).
