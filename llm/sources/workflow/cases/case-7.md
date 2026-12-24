---
title: 07　处理不完整的 JSON
workflowId: case-7
order: 70
---

需要对象中包含 `category` 和 `evidence`。模拟空字符串、缺字段、截断和合法但类别未知四种结果。

## 操作

对照官方示例设置 JSON 输出并在提示中给出格式样本。分开检查结束原因、非空、解析、枚举、证据。仅对可恢复错误限次重试。

## 验收

四种失败均被识别，日志中能区分解析失败与语义失败。空对象不能进入成功队列。

[DeepSeek 官方材料](https://api-docs.deepseek.com/zh-cn/guides/json_mode/) · [对应章节](../part6/ch13.md) · [案例目录](../appendix/app-f.md)

练习情境与样本为教学改编。
