---
title: 05　重复长文与前缀缓存
workflowId: case-5
order: 50
---

对同一份公开财报分别询问营收、现金流和附注。把相同原文反复发送，观察每次实际计量。

## 操作

A 组固定指令与原文，只改末尾问题。B 组把变化的问题移至最前。交错运行并记录 `prompt_cache_hit_tokens`、`prompt_cache_miss_tokens` 和总耗时。

## 验收

按总命中数除以总输入数计算。一次未命中不能判定功能失效，费用和回答正确性分别验证。

[DeepSeek 官方材料](https://api-docs.deepseek.com/zh-cn/guides/kv_cache/) · [对应章节](../part6/ch12.md) · [案例目录](../appendix/app-f.md)

练习情境与样本为教学改编。
