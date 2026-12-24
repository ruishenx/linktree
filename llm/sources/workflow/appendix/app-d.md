---
title: D　Benchmark 数据库
workflowId: app-d
order: 40
---

每一条结果都要记录任务、样本版本、使用的工具、预算、评分方法和失败分母。不要把不同测试的百分数求平均后当成通用能力。

|来源|评价对象|应保留的上下文|
|---|---|---|
|[ARC 官榜逐档快照](../part4/ch07.md)|三代测试及厂商适配|日期、推理强度、费用单位与覆盖提示|
|[替代实测](../part5/outage.md)|财报、表格、终端与迁移|评分方法、工具、基线与新增失败|
|[ARC-AGI-2](https://arcprize.org/arc-agi/2)|新规则推断|题集、尝试次数、每题计算预算|
|[SWE-bench](https://www.swebench.com/)|仓库修复系统|分集、执行环境、测试、脚手架|
|[OpenAI Evals 指南](https://developers.openai.com/api/docs/guides/evals)|构建自定义评测|输入结构、评分器、版本|
|[本书对照实验](../experiments/nb-eval.ipynb)|两套分类结果|同题四格计数和退步样本|

## 导入方式

[配对评测样本](/workflow/data/benchmark.csv) 包含八条合成记录。把模型输出中的空值保留为未通过，按任务 ID 对齐。若要比较多次尝试，追加试验编号，分别报告单次和多次预算下的表现。
