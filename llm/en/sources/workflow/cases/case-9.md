---
title: "09 Regressions hidden by an aggregate gain"
workflowId: case-9
order: 90
---

On eight matched samples, A gets five right and B six. The new error by B treats an email needing clarification as a refund.

## Procedure

Run [Experiment 2](../experiments/nb-eval.ipynb) and count both correct, both wrong, improvements and regressions. Give reviewers only the original disagreements, hiding model identity first.

## Acceptance

High-risk regressions block automatic execution. Add that input to the development regression suite and test the fix on a fresh independent sample.

[OpenAI source](https://developers.openai.com/api/docs/guides/evals) · [Related chapter](../part7/ch15.md) · [Case directory](../appendix/app-f.md)

The situation and sample are adapted for teaching.
