---
title: "How did one of two teachers' score corrections disappear?"
nav: "Transactions and concurrent updates"
order: 101
---

A score starts at 80. Teacher A verifies a missing item worth 2 and B another worth 3. Both independent corrections are valid, so expect 85. If both open pages showing 80, the last save might leave only 83.

## How can both commits succeed and lose points?

A transaction commits or rolls back a group of operations together. Atomicity prevents partial completion. Isolation governs what concurrent operations can observe and depends on the database and isolation level. We model a simplified Read Committed sequence with two successive writes based on earlier application reads.

|Step|A|B|Database|
|---|---|---|---|
|1|Reads 80|Reads 80|80|
|2|Computes 82 and commits|Has not saved yet|82|
|3|Finished|Writes 83 from stale value|83|

Both writes take full effect. The second expresses the wrong intent. Choose adding to the current value so the database calculates `score + delta` during the actual update. Then choose version checking. A's update increments the version too, so B's stale submission affects zero rows.

Have B commit first. Overwriting from an old value leaves 82. Adding to the current value still gives 85. Version checking keeps B's 83 and prompts A to review. Disable simultaneous stale reads and all three methods can yield 85. Sequential single-user tests easily miss timing-specific errors.

[[run:transaction]]

:::note dropdown Two update statements solve different problems

```sql
UPDATE mark SET score = score + 3
WHERE class_id = 3 AND seat = 1 AND task = 1;

UPDATE mark SET score = 83, version = version + 1
WHERE class_id = 3 AND seat = 1 AND task = 1 AND version = 7;
```

Use these snippets in separate scenarios. The second table needs a non-null version column updated by every write path. Perform check and change in one statement, then inspect affected row count in the application. PostgreSQL Read Committed can recheck a condition after waiting for another update. Stronger isolation may abort a transaction and require retrying the entire unit.

If both teachers correct the same missing item, blindly adding counts it twice. Deduplicate by correction ID before deciding whether to merge. Constraints spanning several rows also require cross-row coordination. Single-row versions cover only some invariants.
:::

## How to test conflicts

Have an agent fix both teachers' read times, reverse commit order and replay independent and duplicate items. People list acceptable outcomes in advance. Independent corrections may merge to 85 or one may be explicitly blocked for review. If both pages claim success while a correction is missing, pause affected writes and reconstruct each change from original correction slips and logs.

Read PostgreSQL's [transaction introduction](https://www.postgresql.org/docs/current/tutorial-transactions.html) and [transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html). Continue to [duplicate submissions after timeout](retry.md) and [relational keys](database.md).
