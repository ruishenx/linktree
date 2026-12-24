---
title: 09　总体提升掩盖的退步
workflowId: case-9
order: 90
---

八条同题样本，A 答对五条，B 答对六条。B 新错的那一条把需要澄清的邮件当成退款。

## 操作

运行 [实验 2](../experiments/nb-eval.ipynb)，分别输出同时正确、同时错误、改善和退步的数量。让评审只看分歧原文，先隐藏模型来源。

## 验收

高风险退步要阻止自动执行。把该输入加入开发回归集，再采新的独立样本验证修复。

[OpenAI 官方材料](https://developers.openai.com/api/docs/guides/evals) · [对应章节](../part7/ch15.md) · [案例目录](../appendix/app-f.md)

练习情境与样本为教学改编。
