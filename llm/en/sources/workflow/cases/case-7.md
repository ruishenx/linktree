---
title: "07 Handle incomplete JSON"
workflowId: case-7
order: 70
---

Require `category` and `evidence` in an object. Simulate an empty string, missing field, truncation and valid output with an unknown category.

## Procedure

Configure JSON output from the official example and show the format in the prompt. Check finish reason, nonempty output, parsing, allowed values and evidence separately. Limit retries to recoverable errors and cap their number.

## Acceptance

Detect all four failures, distinguishing parsing from semantic failures in logs. Keep empty objects out of the success queue.

[DeepSeek source](https://api-docs.deepseek.com/zh-cn/guides/json_mode/) · [Related chapter](../part6/ch13.md) · [Case directory](../appendix/app-f.md)

The situation and sample are adapted for teaching.
