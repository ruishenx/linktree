---
title: 用自己的样本决定是否切换
workflowId: part7
nav: Ⅶ　实验
order: 70
children: list
---

抽取一批真实分布的脱敏样本，单独保留低频高损失案例。固定数据版本和预算后再跑两个候选，逐条看谁修好了什么，又损坏了什么。

## 本节产物

用 [14 个人私有 Benchmark](ch14.md) 做一次盲测，用 [15 能力画像与持续迭代](ch15.md) 决定是否扩大范围。配套 [对照 Notebook](../experiments/nb-eval.ipynb) 可以先用合成样本验证流程。
