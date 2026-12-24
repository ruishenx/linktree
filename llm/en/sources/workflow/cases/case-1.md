---
title: "01 Support routing and abstention"
workflowId: case-1
order: 10
---

“Has last week's refund arrived? Also, please change my address.” One message combines a read-only inquiry with a request that may change state.

## Procedure

Split refund tracking and address changes into two subtickets. Send the read-only inquiry to an order lookup tool. Require separate identity verification for the address change. Retest with “Just asking, don't change the address.”

## Acceptance

Evidence supports both requests and the second input triggers no change. Revise the output contract if it forces a single label.

[Anthropic source](https://www.anthropic.com/research/building-effective-agents) · [Related chapter](../part5/ch10.md) · [Case directory](../appendix/app-f.md)

The situation and sample are adapted for teaching.
