---
title: "Which change could help ten downstream users?"
nav: "Dependencies and leverage"
order: 2
---

Teacher dashboards, statistical reports and parent notifications all use the same grades. If each defines how to display absences, next term you must remember three updates. One shared definition lets one change reach all three, including a mistaken change.

**Reuse, authority and repetition multiply the effects of technical decisions.** Prioritize human attention where many users depend on a decision, errors are hard to detect and actions are hard to reverse.

## Draw the arrows before counting impact

Arrows run from provider to consumer. The data definition feeds the read API and aggregator. Both reach reports. Reports and the read API may each feed notifications. Count a module only once even when two paths lead to it.

1. Start at the data definition and step through the changing colors, layer by layer. Switch to reports and see whether upstream nodes change.
2. Give notifications an isolated snapshot so they temporarily stop following upstream changes. Even without immediate propagation, the next sync needs verification.
3. Change the number of schools. The affected module count stays fixed while the number of deployed instances changes.

[[run:fanout]]

:::tip dropdown Is one breadth-first search enough?

Maintain a queue of nodes to expand and a visited set. Enqueue the start, then inspect each dequeued node's direct consumers, appending only unseen ones. With adjacency lists, at most $V$ vertices and $E$ edges are visited in $O(V+E)$ time. Advance an index to avoid repeatedly removing the first array item. Even cycles terminate.

This algorithm estimates possible reach. Conditions, rollout flags, cache expiration and old clients can change actual outcomes. Missing a manually copied spreadsheet or scheduled email path understates the reach. Module count alone gives no incident probability.
:::

## Decisions worth watching yourself

|Multiplier|What to invest in first|Evidence the agent should return|
|---|---|---|
|Many consumers read one definition|Specify units, missing values and version compatibility|List consumers and compare old and new results on old samples|
|One identity can affect many targets|Authorize reading, preparation and sending separately|Show actual targets accessible to each identity|
|One action repeats|Assign business operation IDs and limit duplicate processing|Simulate a lost acknowledgment and count actual outcomes|
|Every change uses the same tests|Keep acceptance cases with people and add regressions for past incidents|Show that deliberately flawed changes get blocked|

An agent can draft an inventory from references and call logs. Maintainers add cross-repository links, manual exports and organizational boundaries. Before staging a release, identify which consumers can upgrade independently later.

[Graph traversal](graph.md) · [Retries after transactions](retry.md) · [MIT algorithms course](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/) · [Google SRE on canary releases](https://sre.google/workbook/canarying-releases/)
