---
title: "03 Reconcile out-of-order batch results"
workflowId: case-3
order: 30
---

The request table contains A, B and C. The success file lists C then A. B appears in the failure file. Joining by position would silently mismatch records.

## Procedure

Verify that `custom_id` is unique before submission. Left join by ID after download. Check separately for duplicates and unknown IDs. Confirm terminal job state. Resend B only if its failure is retryable.

## Acceptance

Every original ID has exactly one final state. Reruns retain new attempt IDs while each business event counts once.

[OpenAI source](https://developers.openai.com/api/docs/guides/batch) · [Related chapter](../part6/ch12.md) · [Case directory](../appendix/app-f.md)

The situation and sample are adapted for teaching.
