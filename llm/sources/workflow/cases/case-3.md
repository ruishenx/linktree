---
title: 03　批量结果的乱序对账
workflowId: case-3
order: 30
---

请求表含 A、B、C，成功文件按 C、A 排列，失败文件中出现 B。顺序拼接会静默错配。

## 操作

提交前验证 `custom_id` 唯一。下载后按 ID 左连接，另查重复和未知 ID。确认作业终态，按可重试原因只补发 B。

## 验收

每个原始 ID 恰有一个最终状态。补跑记录保留新尝试号，同一业务事件不会被计算两次。

[OpenAI 官方材料](https://developers.openai.com/api/docs/guides/batch) · [对应章节](../part6/ch12.md) · [案例目录](../appendix/app-f.md)

练习情境与样本为教学改编。
