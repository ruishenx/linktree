---
title: 04　找出真正的限流项
workflowId: case-4
order: 40
---

假设 60 RPM、90,000 TPM。10 个长请求各占 6,000 token，后面还有 40 个各占 1,000 的短请求。

## 操作

同一计量窗口中先扣去 60,000 token，剩余只能容纳 30 个短请求。给其余 10 个排队，同时检查实际窗口与响应头。

## 验收

总请求数虽低于 60，仍不能一次全部发出。把长请求平均缩短 1,000 token 后再计算边界。

[OpenAI 官方材料](https://developers.openai.com/api/docs/guides/rate-limits) · [对应章节](../part6/ch13.md) · [案例目录](../appendix/app-f.md)

练习情境与样本为教学改编。
