---
title: "How long can a longer queue help an overloaded judge?"
nav: "Queues and backpressure"
order: 112
---

During a contest's final six seconds, five programs arrive every second and the judge finishes only three. The front end can immediately say “Queued” while evaluation happens later. A queue decouples intake from processing without increasing completions per second.

## Divide time into six slots

Start empty. At the beginning of each second append new jobs in arrival order. Those processed immediately use no waiting slots. Let $q$ be the previous backlog, $a$ current arrivals, $c$ processing capacity and $B$ maximum waiting jobs.

- Completions this second are $d=\min(q+a,c)$.
- Unfinished jobs total $r=q+a-d$, with next backlog $q'=\min(B,r)$.
- The system explicitly rejects $r-q'$ jobs this second without displacing existing waiters.

Default capacity is 8. Backlogs after each second are 2, 4, 6, 8, 8 and 8. Of 30 arrivals, 18 finish, 8 wait and 4 are rejected. Raising capacity to 12 eliminates rejection but still completes only 18 in six seconds. With no further arrivals, draining takes another four seconds.

Before paying for capacity, calculate how much time it buys. With arrivals exceeding service by two per second, four extra slots buy just two seconds. Keep arrivals fixed and raise completions per second to five. Compare queue length and completed work under each change to distinguish temporary burst absorption from sustained throughput.

[[run:queue]]

:::note dropdown Where does pressure go at capacity?

Backpressure means signaling that intake must pause so upstream senders limit their rate. Moving requests to another unlimited queue merely moves the wait. This experiment fixes arrivals and shows capacity limits and rejection signals without sender slowdown.

Messaging systems can cap each consumer's unacknowledged deliveries to prevent a slow machine holding too many jobs. That prefetch cap differs from global queue length. Interruption after completion but before acknowledgment can cause redelivery. [Deduplicate by task ID](retry.md).

Real programs vary widely in running time. Even with average arrivals below average capacity, bursts and one unusually slow program can impose excessive waits at the tail.
:::

## Who decides fairness in the final minute?

Agents can replay anonymized submission times and measure queue length, oldest wait and rejections. People first decide whether deadlines refer to arrival, durable enqueueing or completed judging, and who may resubmit after failures. Reconcile timestamped receipts individually. If an acknowledged job has neither a result nor a queue entry, preserve logs, pause cleanup and investigate.

See [Google SRE on overload](https://sre.google/sre-book/handling-overload/) and [RabbitMQ consumer prefetch](https://www.rabbitmq.com/docs/consumer-prefetch). For nodes returning different results, see [replicas and consistency](distributed.md).
