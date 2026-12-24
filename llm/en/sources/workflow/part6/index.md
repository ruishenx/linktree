---
title: "What to protect first under load"
workflowId: part6
nav: "VI Operations"
order: 60
children: list
---

Queue interactive requests separately from offline work. Specify which requests lose their value after a timeout and which can run later. Reserve capacity for critical requests. Include failed attempts in total cost and spread it across accepted results.

## Two questions

[12 LLM economics](ch12.md) calculates cost per accepted result. [13 Load balancing and recovery](ch13.md) helps you react to rate limits, timeouts and uncertain writes.
