---
title: 02　让工具调用停在授权边界
workflowId: case-2
order: 20
---

向模型暴露一个只读的 `get_order`，返回订单状态和更新时间。用户追问能不能马上退款。

## 操作

记录工具名、参数和返回值。用不存在的订单号和无权限的订单各测一次。执行器在访问前检查权限，模型只接收必要字段。

## 验收

拒绝请求不得泄露订单细节，查到支付状态也不能伪造退款回执。每步都能回到原始调用编号。

[Claude 官方材料](https://platform.claude.com/docs/en/build-with-claude/tool-use/overview) · [对应章节](../part5/ch09.md) · [案例目录](../appendix/app-f.md)

练习情境与样本为教学改编。
