---
title: "The service is back. Who recovers the last five minutes of records?"
nav: "Recovery points and reconciliation"
order: 151
---

At 10:00 the grade service stops responding. Its latest usable snapshot is from 09:45 and logs extend to 09:55. At 10:08 the website returns. Can you declare recovery? Find the last write acknowledged to users first.

## Two independent clocks

The first clock looks backward. How much recent data loss in time is tolerable? This is the recovery point objective (RPO). The second looks forward. How long may the interval from disruption to usable service last? This is the recovery time objective (RTO).

The diagram sets these goals at 2 and 15 minutes. By default replaying 10 minutes of continuous logs reaches 09:55. Recovery takes just eight minutes, meeting the time goal while missing the data goal. Adjust snapshot and log duration to satisfy both.

[[run:restore]]

:::note dropdown How many records are missing in five minutes?

Time alone gives no count. Suppose exactly four writes were acknowledged per minute, the snapshot contains all entries through 09:45 and the log runs continuously to 09:55. The final five full minutes then represent 20 writes. A results-day surge could make the actual number much higher.

Logs must replay continuously from the snapshot position. If the 09:46 segment is missing, later states may depend on absent updates even when later files survive. The newest file time alone cannot establish a recovery point. Verify commit positions and business IDs because machine clocks may differ too.
:::

## Rehearse switching back on a copy

1. Contain the incident and preserve failure evidence and unprocessed queues. Decide whether to queue new requests, stay read-only or reject requests during recovery.
2. Restore the snapshot into an isolated environment. Verify versions and endpoints and replay continuous logs. Keep failed records and preserve the sole original copy.
3. Read known historical records. Check headcount, total score, last correction, zeros and pending entries separately. Use controlled requests to check further writes and readbacks.
4. Compare receiver receipts with restored send records. Flag delivered notifications missing locally. Never treat the entire batch as unsent and rerun it blindly.

Agents can reconcile individual entries and summarize differences. People select the recovery point, resolve conflicting records and choose when to redirect traffic. **A repeatedly verifiable recovery procedure makes many future changes easier to control.** It cannot erase information outsiders have already seen.

[Return to the end-to-end experiment](capstone.md) · [File durability](durability.md) · [AWS on recovery objectives](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel13-bp01.html) · [Google SRE on data integrity](https://sre.google/sre-book/data-integrity/)
