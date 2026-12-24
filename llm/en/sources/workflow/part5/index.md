---
title: "How to delegate a task safely"
workflowId: part5
tool: route
lab: route
nav: "V Workflows"
order: 50
children: list
date: "2026-12-23"
---

## Rehearse an entire refund

1. **Find an available route.** Select T1 to extract an order number and request. Set the local test result to “Failed or unknown” and see if the task can continue. Keep human handling if data cannot leave the device.
2. **Try two setups first.** Select T3 and give both candidates identical refund terms, orders and counterexamples. Inspect new errors in the [matched trial](ch09.md). Use a program for amounts and dates you can verify.
3. **Allow writes last.** Switch to “Irreversible write.” Stop if human approval, an executor or a payment receipt is missing. Reconcile after a timeout.
4. **Cut international connections.** Choose “Local and mainland China cloud.” In the [outage exercise](outage.md), set required dependencies to “Some jobs lack dependencies” and see how much on-time delivery drops.

If changing models repeatedly fails, return to [task decomposition](ch11.md). If each substep can be checked independently, choose a handoff method from the [six workflows](ch10.md).
