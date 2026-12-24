---
title: "Capstone — send each result to the right person once"
nav: "15 The whole system"
order: 150
---

“Send each confirmed grade to its student. Leave pending ones alone.” Turn the request into a hand-checkable table. A has 90, B has 0 and C awaits entry. Expect two separate messages. B must receive numeric 0 and C must receive nothing.

All notifications in this diagram go only to an in-memory array. **Select a fault, then disable safeguards for comparison.** Observe how green internal steps can still produce incorrect external results.

## Four faults and where to catch them

|Fault|Without checks|Where to intervene|
|---|---|---|
|Truthiness filter|B gets no message|App checks status and independently compares the roster|
|Someone corrects a score after reading|A receives the old score|Bind approval to data version and check before committing|
|B's message goes to A|A sees another student's record|Validate the recipient for each record|
|Message arrives but receipt disappears|Retry gives A two messages|Receiver durably stores a deduplication ID for the business action|

Choose drafts only. Even when all calculations are correct, external send count should be zero. Preview, permission to send and delivery are separate states. Each needs its own evidence.

[[run:capstone]]

## From circuits to real consequences

1. Numeric `0` can use all-zero bits. A blank represents another state. Store status and value in separate fields to distinguish them on readback. [Review representation](bits.md)
2. The CPU executes comparisons and branches while the OS supplies process and file access. A machine following every instruction exactly can still execute the wrong rule. [Review instructions](cpu.md)
3. Others may change records after reading. Include version and correct recipient among commit conditions. On stale data reread and reconfirm instead of silently reusing approval. [Review transactions](transaction.md)
4. Networks can lose receipts. Check sender queues, receiver records and operation IDs, retaining the same ID on retry. [Review retries](retry.md)
5. Agents can summarize differences and failed examples. The business owner decides who may see each result and whether to start the first batch. The executor triggers sending. Final acceptance examines actual receiver records.

:::note dropdown Production problems omitted here

The example checks current version and grants permission to send in one synchronous step. Online systems can record the approved version and pending event together in a database transaction for background delivery. That transaction cannot commit for an external mail provider. A crash after sending but before persisting the receipt can still leave the sender uncertain.

We assume receivers durably deduplicate by batch, student and version. Otherwise query receipt status, reconcile manually or suspend resending. An in-memory set cannot guarantee deduplication across restarts. This program also measures no real network latencies, authorization services or model capabilities.
:::

## One last question before delivery

Lose the receipt and disable checks. Once A receives two copies, even restoring the previous program leaves that action intact. Stop further delivery, preserve receipts and respond according to impact. Next [rehearse recovery](restore.md) or [set boundaries for your task](handoff.md).

[AWS idempotent API design](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) · [Transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)
