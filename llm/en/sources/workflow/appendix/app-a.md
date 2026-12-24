---
title: "A Global model directory"
workflowId: app-a
order: 10
---

Use these starting points to discover models and verify requirements by service region, account and task. A listing does not grant access for a particular region or account.

Go directly to [ARC results for 17 organizations](../part4/ch07.md), [parameters and local capacity](../part4/ch08.md) or [availability during international outages](../part5/outage.md). For mainland endpoints, separately confirm the actual inference region and upstream dependencies.

## Check the provider, then register the version

|Candidate|Capability or delivery|Before approval|
|---|---|---|
|[OpenAI](https://developers.openai.com/api/docs/guides/batch)|Proprietary hosting, batch jobs|Region, endpoint and model support|
|[Anthropic Claude](https://platform.claude.com/docs/en/build-with-claude/tool-use/overview)|Proprietary hosting and tool use|Data and execution boundaries|
|[Google Gemini](https://ai.google.dev/gemini-api/docs/structured-output)|Structured output|Supported schema subset and regions|
|[Alibaba Cloud Model Studio](https://help.aliyun.com/zh/model-studio/qwen-api-via-openai-chat-completions/)|Commercial and hosted open models|Region, model ID and billing plan|
|[DeepSeek](https://api-docs.deepseek.com/zh-cn/)|Official hosting|Rate, cache and version mapping|
|[Qwen](https://huggingface.co/Qwen)|Open weights, local loading|License, quantization, model card and runtime|

## Maintenance

Record the alias and tested version separately. Rerun a fixed small sample after changes. Return expired approvals to pending verification. Start with this [resource template](/workflow/data/resources.json).
