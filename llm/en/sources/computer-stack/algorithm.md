---
title: "Is one grade lookup worth building an index?"
nav: "08 Data structures and complexity"
order: 80
---

Eight students appear in reverse ID order, 7 through 0. Finding the last one takes eight row checks. Organizing all rows by ID and looking up once takes nine steps. **Choose a data structure by weighing recurring operations against preparation costs.**

## Use IDs as array indices

A sequential list stores records consecutively. If you know the position, add the index times a fixed stride to the starting address. With only a student ID and no matching order, you may have to compare every row.

Here a separate direct-address table stores the score for ID `k` in `table[k]`. Unique consecutive IDs allow direct lookup once built. Count inspecting a row, placing a record and checking a slot as one step each. Ignore allocation and differences in actual operation times for now.

|Eight students|Repeated scan|Build and query|
|---|---:|---:|
|Last row once|8|9|
|Last row four times|32|12|
|First row four times|4|12|

Adjust student and query counts to find the break-even point. We deliberately avoid caching repeated answers to fix the target position for every query. If real requests always concern one student, caching only that answer may cost less. Decide when to invalidate it.

[[run:algorithm]]

:::note dropdown Why scale matters more than one timing

For $n$ rows, $q$ queries and $r$ rows inspected per query, building the table saves steps when $n+q<rq$. For $r=1$ this never holds. Worst-case growth is $O(nq)$ for scanning and $O(n+q)$ for indexing.

With largest ID $U-1$, direct addressing reserves $U$ slots. Eight IDs spaced hundreds of millions apart can exceed memory and initialization budgets. Alternatives include sorting by ID for [binary search](search.md) or using a hash table. Hashing maps keys to fewer slots and requires handling collisions.
:::

Another compromise stores only record positions. Read the actual score from the original roster after lookup to avoid two inconsistent copies. Reordering the roster may make an old position refer to another person. Maintain both structures together or use identifiers stable across sorting.

## Which answers might an index change?

Have an agent retain a simple scan as a reference for differential tests covering empty tables, first and last rows, missing IDs, zero scores and duplicates. People decide whether duplicates are rejected, merged or resolved by time. Direct assignment overwrites earlier values and can return wrong answers quickly. Include updates before deployment and measure maintenance cost and peak memory. On discrepancies preserve original records and withdraw indexed reads.

[OI Wiki on complexity](https://oi-wiki.org/basic/complexity/) · [Array operation costs](https://opendatastructures.org/ods-cpp/2_1_Fast_Stack_Operations_U.html) · [Hash tables](https://opendatastructures.org/ods-cpp/5_Hash_Tables.html)
