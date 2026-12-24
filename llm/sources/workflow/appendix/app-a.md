---
title: A　全球可用模型目录
workflowId: app-a
order: 10
---

下表提供发现模型和核对条件的入口。可用性按服务地区、账号和任务分别确认。目录中的出现不代表某一地区或账号有调用权限。

直接查 [17 家机构的 ARC 实测](../part4/ch07.md)、[参数对照与本机容量](../part4/ch08.md) 或 [国际通信中断时的可用范围](../part5/outage.md)。若使用境内端点，单独确认实际推理地域与上游依赖。

## 先查提供方，再登记版本

|候选|可查的能力或交付形态|准入前的核验|
|---|---|---|
|[OpenAI](https://developers.openai.com/api/docs/guides/batch)|闭源托管、批作业|地区、端点、模型支持范围|
|[Anthropic Claude](https://platform.claude.com/docs/en/build-with-claude/tool-use/overview)|闭源托管、工具使用|数据范围与执行工具的边界|
|[Google Gemini](https://ai.google.dev/gemini-api/docs/structured-output)|结构化输出|支持的模式子集、地区|
|[阿里云百炼](https://help.aliyun.com/zh/model-studio/qwen-api-via-openai-chat-completions/)|商业型号及托管开放模型|具体地域、模型 ID、计费计划|
|[DeepSeek](https://api-docs.deepseek.com/zh-cn/)|官方托管服务|速率、缓存、版本映射|
|[Qwen](https://huggingface.co/Qwen)|开放权重、本地加载|许可证、量化版本、模型卡和运行时|

## 维护方式

把模型别名和实测版本分开记录。变更时重新跑同一份小型样本，审批记录到期就退到待验证。可从 [资源登记模板](/workflow/data/resources.json) 开始填写。
