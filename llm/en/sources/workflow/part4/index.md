---
title: "Choose two setups and test them on identical tasks"
workflowId: part4
nav: "IV Choosing a model"
lab: picker
order: 40
children: list
date: "2026-12-23"
---

## Which job can a new model take?

|Ask first|Check|Act|
|---|---|---|
|Can it receive this input?|Data permissions, actual service region, modality, usable context and device headroom|If any condition fails, switch routes or split the input|
|What capability does it need?|For extraction look for omissions, for induction use counterexamples, for combinations test exceptions, for exploration check feedback and for research demand a falsifiable claim|Find a similar public test. Choose one new setup and one known baseline|
|Will the switch help?|Use identical originals, tools and time. Compare hard limits, acceptance, the slowest requests and human review costs|Inspect each new error before deciding which jobs to switch|

**Start with the bottleneck.** In contract review, finding a date in one document is T1. Deciding which of two addenda takes precedence is T3. Searching an unfamiliar system for the effective version takes retrieval up to T4. Supplying a verified current version removes that exploration.

**State the scope of the assessment.** Record “model version + reasoning level + tools + task family + acceptance date.” M1–M5 are capability requirements to verify. Even after an M4 repository repair, separately test whether the model can classify a complaint.

[Classify the task](../part2/ch03.md) · [Models and reasoning levels](ch07.md) · [Can it run locally?](ch08.md) · [Simulate a cross-border outage](../part5/outage.md)
