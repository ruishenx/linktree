---
title: "Why can a batch stall when every task is correct?"
nav: "Graphs and topological sorting"
order: 82
---

“Answers must be ready before grading. Grading and the roster must be ready before review. Review must finish before release.” These three statements specify four dependencies. **If business conditions are missing from the graph, even a perfect algorithm can enforce only the incomplete constraints.**

## Read a dependency graph

Each task is a vertex. Draw arrows from prerequisites to dependent tasks. Remaining incoming edges count unfinished direct predecessors. In the order answers, roster, grading, review, release, initial in-degrees are 0, 0, 1, 2 and 1.

Queue vertices of in-degree zero. Remove the front, mark it complete and decrement each successor's in-degree along outgoing edges. Enqueue successors just reaching zero. Processing all vertices yields a topological order in which every edge starts earlier than it ends.

1. Completing answers makes grading ready. The roster is already at the queue front, so process it first.
2. Once the roster finishes, review still needs grading. Only when grading completes can review enter the queue.
3. Release goes last, completing five vertices. Answers and roster could swap places. More than one order can be valid.

[[run:graph]]

## Two errors need different checks

Make grading wait for review too. After answers and roster, the queue empties. Grading and review wait for each other, also blocking release. **Only two of the three remaining nodes lie on the cycle.** Locate the edges that close the cycle. Keep release requirements intact while diagnosing it.

Now omit only the edge from review to release. Release can queue immediately, ahead of grading. Sorting finishes successfully. The diagram retains independent requirements that still detect the error. Each node here represents successful completion. For asynchronous jobs, wait for success acknowledgment before removing outgoing edges. Startup alone cannot clear a dependency.

:::note dropdown Why avoid repeatedly scanning the entire graph?

For $V$ vertices and $E$ edges, each edge increases one in-degree during construction and decreases it at most once during execution. Degrees only decrease, so each vertex enters the queue at most once. With adjacency lists, the core sort uses $O(V+E)$ time and space. The demonstration's snapshots and external requirement checks are additional costs.

If vertices remain but none has in-degree zero, trace unfinished predecessors backward from a remaining vertex. Finitely many vertices force an eventual repetition, forming a directed cycle.
:::

Agents can extract dependencies from build descriptions and propose an order. People independently list mandatory reviews and approvals and check each precedence relation. Keep release blocked on cycles or missing edges. Correct [build dependencies](compiler.md) or workflow definitions before retesting.

[OI Wiki topological sorting](https://oi-wiki.org/graph/topo/) · [Python graphlib readiness and completion](https://docs.python.org/3/library/graphlib.html)
