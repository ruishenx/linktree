---
title: "What counts as reliable across three deliveries?"
nav: "Measuring reliability"
order: 1
---

Someone says an agent solved four problems. Ask how many tries it got per problem. Each cell above represents one attempt. Select different rounds and see which rows stay green. These **synthetic trial records** say nothing about any particular model or vendor.

## Decide what kind of success matters

For a contest problem with an independent judge, one acceptable solution in three attempts may suffice. For nightly publishing, one mistake could send unconfirmed data. The same model can serve both jobs under different acceptance criteria.

|Task|Try 1|Try 2|Try 3|
|---|---|---|---|
|Format conversion|Pass|Pass|Pass|
|Fix missing values|Pass|Fail|Pass|
|API compatibility|Fail|Pass|Fail|
|Isolation check|Pass|Pass|Critical failure|

Set attempts to 3. Eight of 12 runs pass. All four tasks pass at least once, but only one passes three times in a row. Reclassify the critical failure as ordinary. All three measures stay the same, yet the release decision may change.

[[run:measure]]

:::note dropdown Why it is easy to overestimate the benefit of retries

Assume independent attempts, each with success probability $p$. Across $k$ trials, the chance of at least one success is $1-(1-p)^k$ and the chance of all successes is $p^k$. For $p=0.8$ and three trials, these are 99.2% and 51.2%. That is an idealized model. The diagram counts observed groups directly without assuming independence.

Reading the same outdated API documentation every round can strongly correlate errors. Without a trustworthy checker, the operator may have no way to pick the right output. For irreversible actions such as sending a message, later success cannot undo the first mistake.
:::

## Test your own stack

1. Freeze the tasks, input snapshots, permitted actions, time and costs. Sample routine cases, boundary values, exceptions and permission denials by impact.
2. Start independent runs from the same initial state. Save first results, every attempt and actual side effects. Count timeouts, refusals and startup failures. Correctly refusing an unauthorized request can count as success.
3. Run current and candidate workflows on identical cases. Compare accepted deliveries, minutes of human review, total rework time and critical errors separately. Reserve unseen cases for later to discourage fitting the old tests.
4. Pause automation after any unauthorized action, irrecoverable loss or incorrect external delivery. Narrow the tools' scope, verify the remedy on a copy and retest.

A small sample can expose a specific failure. A few clean runs cannot establish that severe errors are sufficiently rare. The division of labor is conditional engineering advice. Calibrate your confidence on your own tasks.

See [trusting a verifier](oracle.md) or [paired acceptance tests in Part 1](../workflow/part5/ch09.md). [Anthropic on evaluations](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) distinguishes tasks, trials and environmental outcomes. [Google SRE testing principles](https://sre.google/sre-book/testing-reliability/) explains how to organize checks at different levels.
