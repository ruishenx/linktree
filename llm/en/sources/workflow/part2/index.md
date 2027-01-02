---
title: "Classify the task first"
workflowId: part2
tool: grade
nav: "II Tasks"
order: 20
children: list
---

Break “handle my support email” into separately testable actions. Use the wizard to identify the hardest unresolved step. Specify how you will verify it and who owns the result.

Before assigning a level, check [computability](../part1/ch01.md#limit-a) and [resource cost](../part1/ch01.md#limit-b). T0–T6 describes the remaining judgment. It does not measure computational complexity.

## Split one input into tasks

|Action|Available information|Starting point|
|---|---|---|
|Validate the order number|Precise rules|T0 Program|
|Extract the refund reason|Fixed fields and definitions|T1 Candidate model|
|Detect an emerging implicit intent|A few labeled examples|T2 Induction and review|
|Apply several refund terms|Priorities and exceptions|T3 Combining constraints|
|Decide whether to change the policy|Customers, fairness and cost|T6 Accountable owner|

## Complete a task brief

[03 Cognitive task levels](ch03.md) explains the criteria. [04 Task attributes](ch04.md) adds data boundaries, acceptance and costs. Export JSON from [Appendix E](../appendix/app-e.md).
