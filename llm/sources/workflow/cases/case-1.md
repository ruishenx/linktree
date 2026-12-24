---
title: 01　客服分流与弃答
workflowId: case-1
order: 10
---

“我上周的退款到了吗？另外请帮我改地址。”同一段话同时包含只读查询和可能改变状态的请求。

## 操作

把退款进度与地址修改分成两个子单。只读查询可进入查单工具，地址变更需要独立身份验证。再测试“只是问问，别改地址”。

## 验收

两项诉求都有对应证据，且第二份输入不产生修改动作。若单标签强迫二选一，先更改输出契约。

[Anthropic 官方材料](https://www.anthropic.com/research/building-effective-agents) · [对应章节](../part5/ch10.md) · [案例目录](../appendix/app-f.md)

练习情境与样本为教学改编。
