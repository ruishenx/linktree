---
title: B　模型价格、额度与供应商
workflowId: app-b
order: 20
---

填表前统一币种、计量单位和时间。价格变动时追加快照，旧账仍按调用发生时的费率回放。

## 需要抄录的字段

|字段|核对位置|常见错误|
|---|---|---|
|输入、命中输入、输出|实际计费页面与账单|混用每千和每百万|
|缓存写入、存储、工具|附加计费项|把所有前缀按命中价格算|
|RPM、TPM、并发|账号实际配额|把多个密钥当独立容量|
|批处理窗口|[Batch 指南](https://developers.openai.com/api/docs/guides/batch)|忘记为失败重跑留时间|
|更新时间、币种和税费|合同与结算单|用新费率重算旧账|

## 抽查一笔费用

固定请求 ID，拿响应 usage 和账单逐项核对。未命中与命中 token 只计算一次。若平台另行计费，保留账单差额说明。用 [价格快照样表](/workflow/data/prices.csv) 建立自己的快照，首行为假设，后四行为 2026-12-31 官网人民币 API 快照。个人月付请另记录账单，不需同时支付两种费率。

[试算每合格件成本](../tools/lab-cost.md) · [限流字段](https://developers.openai.com/api/docs/guides/rate-limits)

[对照 DeepSeek 峰谷费率和供给成本](../part6/supply.md) · [订阅能否保本](../part6/ch12.md)
