---
title: "15 Which costs can agent revenue cover?"
nav: "15 Agent revenue and costs"
workflowId: evidence
economics: evidence
order: 30
date: "2026-12-31"
description: "Use 12 days of operations at seven independent businesses to separate receipts, inference, other spending and unpaid human effort. Expand the statement to reconcile one period."
---

## From a payment to a profit

[Cofounder data](https://cofounder.co/research/autonomous-companies) and [sections 2, 6 and 8 of the paper](https://arxiv.org/html/2612.11474v1) describe seven businesses, each run by an agent with an initial problem, computer and payment infrastructure. Patina and Vacancy each received a USD 48 annual payment. Counting both full payments within 12 days favors the short-run result.

- **Reported.** Spending totaled USD 33,648 and payments totaled USD 96. The difference was −33,552. Individual bank settlements were unavailable.
- **Derived.** Weighting each business's rounded inference share by spending gives about USD 17,258 in inference and 16,390 in other spending. Free inference and additional labor still leave a gap of about USD 16,294. At USD 48 each, at least 342 payments would cover other spending if added customers cost nothing.
- **Assumed.** Triage all 104 requests for three minutes each and spend another ten minutes on 68. At [BLS Table 4](https://www.bls.gov/web/ecec/ecec-rse.htm) employer rates of USD 36.95 for office support and 74.74 for professional staff, this adds about USD 1,039. Setup, ongoing supervision and later service could add more.

## Why results can go in opposite directions

|Setting and source|Observed result|Question for the ledger|
|---|---|---|
|[Support · QJE](https://academic.oup.com/qje/article/140/2/889/7990658)|Staggered rollout to 5,172 staff increased resolutions per hour by 15% on average, with heterogeneous effects.|Is demand queued? Did overtime fall or repeat calls rise?|
|[Writing trial · Science](https://pubmed.ncbi.nlm.nih.gov/37440646/)|In selected writing tasks, average time fell about 40% and quality scores rose about 18%.|Add verification, approvals and rejected drafts.|
|[Mature repositories · METR](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)|Experienced developers in a specific early-2025 trial took 19% longer with access to AI.|Time suggestions, waits, reviews and regressions. Retest after tool or repository changes.|
|[Online shopping · Javo preprint](https://arxiv.org/html/2610.25461v1)|Revenue per visitor rose 10.0% against no agent, 95% CI 5.1%–14.9%.|Check fulfillment and service costs. The author disclosed commercial interests.|
|[Office retail · Project Vend](https://www.anthropic.com/research/project-vend-2)|Fewer loss-making weeks in phase two, with an existing venue and customers. Humans still restocked and handled exceptions.|Measure acquisition from scratch and full staffing separately.|
|[Independent stores · MMM-Bench](https://andonlabs.com/evals/mmm-bench)|Fifteen ventures recorded 12 orders worth USD 825.91. Three reported results sum to about USD 2,742 lost.|Include ventures with no sales. Verify supervision and inference costs.|
|[Digital products · dfdx labs](https://dfdxlabs.com/research/2026/hans-kraemer)|Seventeen paid products in 21 days earned USD 1.54 against USD 47.19 of direct project expenses.|Choose either roughly USD 7,000 API-equivalent usage or actual plans at USD 400/month. Add hosting and labor.|

Differences cannot be attributed to model quality alone. Cold starts may depend on trust and willingness to pay. Established operations make time easier to test, yet 15% more resolutions per hour implies roughly 13.0% less time at fixed volume (1−1/1.15). Unchanged shifts and no new work can leave cash flow unchanged.

## How to document incremental value

1. **Reconcile.** Match [settlement details](https://support.stripe.com/questions/find-what-transactions-were-included-in-or-impacted-a-payout-amount) to deposits. Exclude capital, transfers and subsidies. Avoid counting fees, refunds and splits twice.
2. **Align periods.** Include unpaid work, future service and allocated setup. Annual payments and performance can fall in different periods. See [IFRS 15](https://www.ifrs.org/issued-standards/list-of-standards/ifrs-15-revenue-from-contracts-with-customers/). The worksheet estimates operating results only.
3. **Compare.** Randomize assignments and retain failures, escalations, nonpayment and refunds. Compare net per assigned lead. The control total above requires equal group sizes. A profitable assisted operation alone cannot identify the gain caused by AI.

[Break-even](ch12.md) · [Token costs](supply.md) · [Design a holdout](../part7/ch14.md)
