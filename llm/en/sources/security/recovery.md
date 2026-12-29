---
title: "The fence is fixed. Is the flock back?"
nav: "12  Verified recovery"
order: 42
---

> **Riverbend · 12**　The carpenter fixed the west gate. I took the morning tag list to find the animal that was still missing.

## Service, data and external effects

The service stops at 10:00. The page returns at 10:08. The targets allow 15 minutes of interruption and two minutes of lost updates. The log reaches 09:55. A five-minute gap remains.

The interruption target is commonly called RTO. The permissible recovery window for data is RPO. Meeting both still leaves any earlier misdelivery to investigate.

## Try it

Change downtime and the data gap. Add recipient reconciliation. When is the page merely reachable?

---

## Make recovery claims testable

Reconcile completed, missing and duplicate actions using business records. A five-minute gap does not imply five lost records. A rollback cannot take back information somebody has read. Address those consequences separately.

[Recalculate the two windows](../computer-stack/restore.md)

### Further reading

[NIST CSF 2.0](https://www.nist.gov/cyberframework/faqs) · [ASD · Essential Eight](https://www.cyber.gov.au/essential-eight)
