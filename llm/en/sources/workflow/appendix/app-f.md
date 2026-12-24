---
title: "F Workflow case studies"
workflowId: app-f
order: 60
---

These exercises adapt providers' public methods and API examples. Synthetic data illustrate the procedures and cannot establish actual performance for providers' customers.

## Choose a case by failure

|Problem|Exercise|Criterion|
|---|---|---|
|Mixed intent misclassified|[Anthropic support routing](../cases/case-1.md)|No write triggered|
|Tool arguments exceed permissions|[Claude tool handoff](../cases/case-2.md)|Executor refuses unauthorized access|
|Out-of-order results|[OpenAI batch](../cases/case-3.md)|Reconcile by ID|
|Peak backlog|[OpenAI rate limits](../cases/case-4.md)|Queue by the tightest constraint|
|Long-text costs|[DeepSeek prefix reuse](../cases/case-5.md)|Actual hit count|
|Apparently valid fields|[Gemini structured extraction](../cases/case-6.md)|Source and meaning agree|
|Empty response|[DeepSeek JSON](../cases/case-7.md)|Invalid outputs quarantined|
|Out of memory|[Qwen local loading](../cases/case-8.md)|Peak usage and latency|
|Regression after switching|[OpenAI evaluations](../cases/case-9.md)|Compare new errors|
