---
title: "D Benchmark catalog"
workflowId: app-d
order: 40
---

Record task, sample version, tools, budget, scoring and how failures enter the denominator for every result. Averaging percentages from different tests obscures the particular capabilities measured.

|Source|Evaluates|Keep this context|
|---|---|---|
|[Official ARC snapshot by setting](../part4/ch07.md)|Three generations and provider adaptations|Date, effort, cost unit and coverage notes|
|[Alternative model results](../part5/outage.md)|Financial reports, spreadsheets, terminal work and migration|Scoring, tools, baseline and new failures|
|[ARC-AGI-2](https://arcprize.org/arc-agi/2)|Rule induction|Task set, attempts and compute per task|
|[SWE-bench](https://www.swebench.com/)|Repository repair systems|Split, environment, tests and scaffolding|
|[OpenAI Evals guide](https://developers.openai.com/api/docs/guides/evals)|Custom evaluations|Inputs, grader and version|
|[Handbook comparison](../experiments/nb-eval.ipynb)|Two classification runs|Four paired counts and regressions|

## Importing results

The [paired sample](/workflow/data/benchmark.csv) contains eight synthetic records. Keep null outputs as failures and align by task ID. For multiple attempts add trial IDs and report results separately for single-attempt and multi-attempt budgets.
