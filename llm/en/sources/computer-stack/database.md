---
title: "Why can changing index order save several page reads?"
nav: "10 Relational databases and indexes"
order: 100
---

Four classes each have four students with a score on one question. The teacher needs every record from class three. Returning only four rows can still require examining all sixteen. **Measure result size and search work separately.**

## Define one row first

A relational table stores facts of the same kind in rows, with columns defining their meaning. Assume final scores for one exam, one row per student per question. Seat numbers can repeat across classes, so a seat number alone could conflate students. Before selecting a primary key, define the unit of record and the scope of each identifier.

```sql
CREATE TABLE mark (
  class_id integer NOT NULL,
  seat integer NOT NULL,
  task integer NOT NULL,
  score integer CHECK (score BETWEEN 0 AND 100),
  PRIMARY KEY (class_id, seat, task)
);
```

Here `score` may be null. With multiple submissions, this key can still store final scores. Historical attempts need another identifier. Long-term records generally need stable student IDs if students can change classes.

## Two orders, how many page reads?

Upper B-tree levels hold navigation information. Descending through children narrows the search. An ordered composite key compares the first column, then breaks ties with the second. The experiment fixes one question, fits four index entries per page and shows only the leaf pages, omitting upper-level traversal.

- Put class first. The four class-three records are adjacent. Page 3 provides every seat number.
- Put seat first. All four pages contain class three, so finding all its seats requires four leaf pages.
- Search for a single seat number across classes instead. The preferred order reverses.

Each cell displays “class · seat” even under seat-first sorting. Write the four class-three coordinates on paper and compare them with green cells under both orders. If the result set changes, find missing or extra records before celebrating a one-page read.

[[run:database]]

:::note dropdown Do four times the pages imply four times the latency?

This example assumes known page boundaries, regular data and a query answerable from keys alone. Real databases may need table pages to check visibility or retrieve scores. Popular pages may already be in memory. Scanning can be cheaper when results cover most rows. Some engines support skip scans to narrow the search. A second index also adds insertion, deletion and storage costs.
:::

## What should the agent deliver?

First verify identical returned keys with hand-worked samples and an independent full-table filter. Then have the agent compare plans on a copy for small classes, large classes and peak writes. Record changes in page access and writes. People determine uniqueness, tolerable lock waits and maintenance costs. If faster reads slow grade entry, pause rollout and return to the accepted design.

Read PostgreSQL on [multicolumn indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html) and [reading execution plans](https://www.postgresql.org/docs/current/using-explain.html). Next examine [concurrent updates](transaction.md) and [schema migration](migration.md).
