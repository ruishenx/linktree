---
title: "02 Enforce authorization on tool calls"
workflowId: case-2
order: 20
---

Expose a read-only `get_order` tool returning order status and last update. The user then asks whether an immediate refund is possible.

## Procedure

Log tool name, arguments and result. Test once with a nonexistent order and once with an unauthorized order. The executor checks permissions before access. The model receives only necessary fields.

## Acceptance

A refusal must disclose no order details. A payment status cannot stand in for a refund receipt. Each step traces to an original call ID.

[Claude source](https://platform.claude.com/docs/en/build-with-claude/tool-use/overview) · [Related chapter](../part5/ch09.md) · [Case directory](../appendix/app-f.md)

The situation and sample are adapted for teaching.
