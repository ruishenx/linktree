---
title: "Cost per accepted job"
workflowId: lab-cost
tool: cost
order: 70
---

Track a task from initial submission to acceptance or termination. Each model call, retry, tool execution and human check adds cost. The illustrative rates below use Chinese yuan. Substitute real prices from one date and billing region.

## Use a common denominator

Total cost = uncached input + cached input + output + allocated tool and device costs + human review. For each token category, divide the count by one million and multiply by its rate. Include all attempts and divide by distinct accepted tasks. If none pass, report only losses and causes of failure.

In the default example, 100 tasks take 110 attempts. Each uses 2,000 input tokens with half cached, plus 500 output tokens. Assume rates of CNY 2, 0.5 and 8 per million uncached input, cached input and output tokens. Inference costs CNY 0.715, plus CNY 10 for review, totaling CNY 10.715. With 90 accepted tasks, each costs about CNY 0.1191.

## Verify caching gains

Following [DeepSeek prefix caching](https://api-docs.deepseek.com/zh-cn/guides/kv_cache/), put stable system instructions and the same document first, then the question. Change the start for the control group. Measure actual cached tokens and latency. Aggregate hits by token count. Averaging request percentages directly misweights them. Reusing the cache also leaves room for different outputs.

## Local versus cloud break-even

Let monthly local fixed costs be F, variable cost per job v and cloud cost per job of equal quality c. If c exceeds v, break-even is roughly F ÷ (c−v). If the machine saturates before reaching that volume, hardware amortization alone offers no advantage. Include idle periods, maintenance, human review and cloud fallback. When data cannot leave the device, compare only permitted routes.

## Opportunity cost of batching

[OpenAI Batch](https://developers.openai.com/api/docs/guides/batch) offers asynchronous processing and separate limits. Use it when the deadline allows queueing, execution and reruns. Reconcile by business ID and mark late results to avoid counting one job twice.

[Recalculate the example](../experiments/nb-cost.ipynb) · [Procurement checklist](../appendix/app-b.md)

[Model token supply](../part6/supply.md) · [Evaluate break-even](../part6/ch12.md)
