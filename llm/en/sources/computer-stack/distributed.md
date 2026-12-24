---
title: "Why can another machine miss a newly saved grade?"
nav: "11 Replicas and consistency"
order: 110
---

A teacher changes 80 to 85 and sees “Saved.” Reopening the gradebook shows 80 again. First check which machines handled each request. **Write acknowledgment and visibility to a particular reader follow separate timelines.**

## Trace cause and effect in milliseconds

The school replicates its database across three machines. A accepts writes. B and C receive change logs and replay them locally. A persists the update from version 7 to 8 at time 0. Assume B applies it after 20 ms and C after 80 ms.

|Acknowledgment condition|Earliest reply|Immediate read from C|
|---|---|---|
|Wait only for A|0 ms|Version 7|
|Also wait for either replica to apply|20 ms|Version 7|
|Wait for both replicas to apply|80 ms|Version 8|

Keep the second condition and increase the delay after acknowledgment from 0 to 60. C can now return the new value. Select B and reset the delay to 0. Changing the read node alone can change the outcome. A fixed delay explains this observation, but network variation makes waiting 60 ms an unreliable guarantee.

[[run:distributed]]

:::note dropdown How far has replication progressed?

Receiving a log, persisting it and applying changes to query-visible state can happen at three different times. Here we explicitly wait for application. Real systems offer different guarantees when waiting for an OS-buffer write, a disk flush or replay.

We fix a single writer and omit elections and conflicting logs. Even if two of three hold the new value, a read from the third may return the old one. Consensus protocols also constrain leadership, committed logs and read procedures. Machine counts alone cannot establish full consistency guarantees.
:::

## What does read-your-writes mean?

Return a version number to the caller on save. Later reads accept only results at least that current. Read from a still-valid primary or wait for a designated replica to catch up. On timeout show a syncing message. This assumes versions belong to one ordered history. If old and new primaries accept changes independently, a higher number may omit the other writer's updates.

An agent can inject delays in replica exercises and identify premature reads by version. People set tolerable lag, when writes may pause and who can take over. Before switching, verify the old writer has stopped accepting changes and the candidate meets recovery objectives. Stay read-only if evidence is insufficient to prevent further divergence.

Compare PostgreSQL [standbys and synchronous replication](https://www.postgresql.org/docs/current/warm-standby.html) with [section 5 of the Raft paper](https://raft.github.io/raft.pdf). For an acknowledgment that never arrives, see [request retries](retry.md).
