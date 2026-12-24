---
title: "Why can one merge affect every user?"
nav: "14 Builds and releases"
order: 140
---

Merging a line into the main branch and exposing ten thousand users to that line can happen separately. Between them lie builds, tests, version selection, traffic allocation and stopping mechanisms. **During rollout, people should control exposure and stopping criteria.**

The diagram splits ten thousand requests across two versions. Assume the old one fails once per hundred requests and the new one five times. Route only 1% to the new version and compare sitewide metrics with each group's.

## Trace the evidence behind a change

|Stage|Question|Evidence to retain|
|---|---|---|
|Source|Which change was reviewed?|Baseline, candidate diff and independent acceptance rules|
|Build|Which inputs produced the deployed program?|Source version, dependency lock, toolchain and artifact ID|
|Test|Which artifact actually ran?|Run records, failing examples and artifact ID|
|Release|Who uses it first?|Traffic list, grouping rules, stopping criteria and owner|
|Rollback|Can the old version still read today's data?|Compatibility tests for reads and writes, recovery drills and reconciliation|

Ideally expand access to the same tested artifact in stages. Rebuilding over the network for every batch requires extra evidence that builds agree. Configuration and default switches can also change user experience.

[[run:release]]

:::note dropdown Calculate a failure hidden by the aggregate

The first 100 requests use the new version and five fail. Of 9,900 remaining requests on the old version, 99 fail. The sitewide failure rate is $104/10000=1.04\%$, just 0.04 percentage points above the original. The new version alone is four percentage points worse.

Here groups contain whole hundreds of simulated requests and use a preset demonstration threshold. If the real first group contains only internal staff, fast devices or small files, even a clean run may poorly represent everyone. Make groups comparable. With too little data, observe longer or pause. Very rare severe failures also require advance checks.
:::

## What can you roll back?

Agents can summarize changes, build in isolation, compare failures and recommend stopping or expanding. People set the initial audience, observation time, unacceptable events and final rollout scope. A deterministic deployment system can automatically pause on preapproved conditions without waiting for chat.

`git revert` can undo code changes through a new commit. It cannot recall delivered mail or automatically convert newly written data to an old format. For a [database migration](migration.md), test coexistence of old and new programs before selecting a [recovery](restore.md) path.

[Google SRE release engineering](https://sre.google/sre-book/release-engineering/) · [Canary rollout practice](https://sre.google/workbook/canarying-releases/) · [Git revert](https://git-scm.com/docs/git-revert)
