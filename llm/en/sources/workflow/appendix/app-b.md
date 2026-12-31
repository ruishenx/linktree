---
title: "B Prices, quotas and providers"
workflowId: app-b
order: 20
---

Align currencies, units and dates before entering values. Append snapshots as prices change. Replay old bills using rates in force when the calls occurred.

## Fields to capture

|Field|Check against|Common mistake|
|---|---|---|
|Input, cached input, output|Billing page and invoice|Mixing per-thousand and per-million rates|
|Cache writes, storage and tools|Additional charges|Billing every prefix as a cache hit|
|RPM, TPM, concurrency|Actual account quota|Counting different keys as independent capacity|
|Batch window|[Batch guide](https://developers.openai.com/api/docs/guides/batch)|Leaving no time to rerun failures|
|Update time, currency and taxes|Contract and statement|Repricing old usage at new rates|

## Audit one charge

Pick a request ID and compare response usage with the bill item by item. Count each cached and uncached token once. Document any differences from separate platform charges. Use the [sample price snapshot](/workflow/data/prices.csv) as a template. The first row is illustrative. The remaining four record official CNY API prices on Dec 31, 2026. Account for monthly plans separately.

[Calculate cost per accepted job](../tools/lab-cost.md) · [Rate-limit fields](https://developers.openai.com/api/docs/guides/rate-limits)

[Compare peak rates and supply costs](../part6/supply.md) · [Subscription break-even](../part6/ch12.md)
