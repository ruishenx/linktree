---
title: "Memory and context across turns"
nav: "Memory and context"
order: 111
---

The diagram compresses one input to ten slots. History needs 22. Keep the tail, then pin key items. With the same ten slots the second approach retains one more key constraint. Now set B4 to 76. **Perfect recall can still lead to a mistake** when facts have changed.

## Four meanings of remembering

|Medium|Where change happens|Question it can answer|
|---|---|---|
|Model parameters|Training updates weights from loss|How does one usually write a notice?|
|Current context|The model receives text, images and tool results for this turn|What did the teacher just request?|
|Program state|The application maintains task IDs, progress and confirmed actions|Which sheet was saved? Is there a receipt?|
|Cross-session records|Authorized retrieval of historical facts and preferences from external storage|Which color scheme was confirmed last time?|

An assistant remembering a preference may simply have received a retrieved record in the new request. Check training procedures and actual update logs to establish whether model training occurred. Reusing computed keys and values during inference (KV caching) mainly saves work and cannot directly replace cross-session storage.

## Budget context like finite memory

Suppose input and output share total window $C$. Reserve $R$ for output and $S$ for essential tool descriptions and stable constraints. History and material get at most $C-R-S$. Real endpoints may separately cap input and output.

Place the goal, mandatory constraints and latest trusted state first. Then choose useful passages. Compress older actions into summaries, retaining originals externally for retrieval by ID. Never reduce the only authorization record to a model paraphrase.

[[run:action-memory]]

Set `liveVersion` to 8 and then `capacity` to 7. Reread stale information. Stop or split the task if capacity is insufficient. Never silently discard a key constraint to fit more history.

::: note dropdown What complex tasks should preserve

For a sheet with 100,000 grades the model may need only current filtered results, exception IDs and rules. A program can check the full table for blanks. After each batch save file version, row range, summary, failed rows and save receipt. On recovery verify processed ranges by version to avoid treating sorted row numbers as original student IDs.

Summaries lose information. Compressing “mark only, leave values unchanged” into “process grades” changes authorization. Structured constraints and individually verified state can coexist with natural-language summaries.

[MemGPT](https://arxiv.org/abs/2310.08560) uses a storage hierarchy to discuss moving context. Compare [Google ADK sessions, state and memory](https://adk.dev/sessions/), [OpenAI Agents SDK sessions](https://openai.github.io/openai-agents-python/sessions/) and [Anthropic on context arrangement and compaction](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents).
:::

## Counterexample. Does fitting guarantee retrieval?

Put a uniquely numbered rule at the beginning, middle and end of otherwise identical materials. Fix model, budget and question. Compare whether the model cites the right clause and handles exceptions. Add a similar obsolete rule and test whether it can distinguish them.

[Lost in the Middle](https://arxiv.org/abs/2307.03172) observed position-dependent differences for specific tasks and models. The [Gemini 1.5 technical report](https://arxiv.org/abs/2403.05530) presents other long-context experiments. Older observations cannot be generalized to every later model. Parameter count alone also fails to establish an endpoint's usable context length.

[Find external evidence](retrieval.md) · [Back to the agent loop](agent.md)
