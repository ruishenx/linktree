---
title: "04 Identify the binding rate limit"
workflowId: case-4
order: 40
---

Assume 60 RPM and 90,000 TPM. Ten long requests each consume 6,000 tokens. Another 40 short requests need 1,000 each.

## Procedure

Deduct 60,000 tokens within one metering window. The remaining budget fits only 30 short requests. Queue the other 10 and check the actual window and response headers.

## Acceptance

Even with fewer than 60 requests, you cannot issue all at once. Shorten each long request by 1,000 tokens on average and recalculate the limit.

[OpenAI source](https://developers.openai.com/api/docs/guides/rate-limits) · [Related chapter](../part6/ch13.md) · [Case directory](../appendix/app-f.md)

The situation and sample are adapted for teaching.
