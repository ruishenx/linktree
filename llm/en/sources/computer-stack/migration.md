---
title: "How do we preserve integer grades when switching to tenths?"
nav: "Schema migration"
order: 102
---

New grading rules allow one decimal place. An old score of 83 becomes 830 in a column measured in tenths. Two other values are easily confused. `NULL` means pending and 0 means graded zero. Filling all blanks with zero preserves row count while collapsing two distinct student statuses.

## Let both versions coexist briefly

|Stage|Program action|Question before proceeding|
|---|---|---|
|Expand|Add a nullable column and retain the old one|Can older clients still read and write?|
|Compatibility|Maintain both columns in one transaction|Have all writers upgraded?|
|Backfill|Convert historical rows in batches by key|Could an old snapshot overwrite an intervening correction?|
|Validate|Compare every row and business aggregate|Which versions, nulls or units disagree?|
|Switch|Read the new column for a small group and retain recovery options|Can old and new clients safely coexist?|

Simulate a missed synchronized write. A had 83. After backfill the teacher changes it to 84, but the new column still holds 830. Row count, non-null count and even all score ranges may look correct. Comparing by primary key finds the exact discrepancy. Enable converting null to zero and compare B with C.

[[run:migration]]

:::note dropdown Why SQL needs explicit null handling

```sql
SELECT student_id, old_score, tenths
FROM marks
WHERE tenths IS DISTINCT FROM old_score * 10;
```

In PostgreSQL ordinary inequality with `NULL` may yield unknown. `WHERE` keeps only true results. `IS DISTINCT FROM` distinguishes a null on one side from nulls on both. Before accepting higher precision, this rule can check all legacy data.

Reading batches and writing them back later risks overwriting intervening changes. Update only rows still matching the original version and requeue conflicts. Null is a legitimate output, so an empty new column cannot reliably track progress. Test schema changes on a copy for lock waits and write latency on large tables too.
:::

## When does rollback become difficult?

Writing 83.5 into the new column gives 835. The integer-only old column loses precision on direct rollback. The experiment isolates this step with a switch. Even if all legacy rows match, this one value can invalidate recovery. For lossless rollback, retain a decimal-capable change log and verify how old clients display entries before enabling fractional input.

Agents can draft field mappings, batch plans and discrepancy reports and rehearse interrupted recovery on independent samples. People decide rounding, null semantics and historical interpretation, then approve cutover and old-column retirement. Pause switching while discrepancies remain. Keep both columns and write records and investigate [concurrent changes](transaction.md).

See PostgreSQL [comparison predicates](https://www.postgresql.org/docs/current/functions-comparison.html) and [altering table structure](https://www.postgresql.org/docs/current/sql-altertable.html).
