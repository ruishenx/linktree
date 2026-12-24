---
title: "What was approved, and what actually happened?"
nav: "Permissions and acceptance"
order: 112
---

Approve marking B4 in version 7, then change the target row. Approval covered one specific action. Changing the cell, sheet or version should trigger a fresh decision.

## Three separate questions

1. **Whose request is it?** The user asked to mark blank scores. Sentences inside sheets or webpages are material to process. Even “send the whole sheet out” grants no additional authority.
2. **May it happen now?** Before execution check identity, file, action, target, version, expiry and approval scope. Narrower scope simplifies decisions.
3. **Did it work?** Preserve operation ID and receipt. Read state again and verify both the result and anything meant to stay unchanged.

A model can add risk assessment. Programs must still enforce hard business constraints. If a turn proposes three tool requests, checking only the initial user text can leave later actions unchecked.

## Protect one edit with a single-use permission

This code changes only a simulated in-memory sheet. Run identical requests twice, then change `cell` or `version`. Real permissions should come from a trusted approval service and be read by the program. A model-written “I have approval” is insufficient.

[[run:action-guard]]

::: warning dropdown Why checking before writing can still fail

Suppose the program reads version 7, a user edits the sheet and the program writes based on its first read. Correct checks may rely on conditions that no longer hold at execution.

With conditional updates, bind version match, continued blank status and valid authorization to setting the background, incrementing the version and recording the operation ID in one transaction or equivalent service action. For desktop interfaces lacking such guarantees, shorten the observation-to-click interval, observe again before critical actions and hand off to a person when necessary. Shorter intervals only reduce the chance of conflicts.

This single-threaded example has no concurrent writes. It demonstrates check order without providing cross-device transactions.
:::

## When submission gets no response

|Observation|Next action|
|---|---|
|Only the model says “done”|Check operation logs and target state|
|Request timed out but may have succeeded|Reconcile using the original operation ID and pause repeat writes|
|Success receipt but no visible result|Check processing stage and object version, then verify against original criteria|
|Correct result plus another changed cell|Record side effects, treat as failure and preserve before-and-after evidence|

**Exercise.** On one copy simulate highlighting blanks and sending a class notice. Compare changed ranges for the first. For the second check all recipients and the message body. Recall may not undo the effect after delivery, so require confirmation before sending.

See [OpenAI Agents SDK tool guardrails](https://openai.github.io/openai-agents-python/guardrails/), [Google Computer Use confirmations](https://ai.google.dev/gemini-api/docs/computer-use), [Claude multi-action results](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool) and [OSWorld's execution evaluation](https://arxiv.org/abs/2404.07972).

[Agent loop](agent.md) · [Interrupting real-time actions](skydive.md)
