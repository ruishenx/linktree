---
title: "13 How low could long-run token costs go?"
nav: "13 Long-run token costs"
workflowId: supply
order: 10
economics: supply
date: "2026-12-31"
description: "Estimate sustainable supply cost for DeepSeek V4 Pro FP4 on GB200 NVL72. Each request has 8,192 new input and 1,024 output tokens. Capital earns a normal return."
---

## Read the estimate and vary its assumptions

At the balanced service point with 70% saleable load, **one million blended tokens cost about USD 0.17831**. IT and facility capital recovery account for about 79.6%, electricity about 5.8%. One thousand requests use 9.216 million tokens at about USD 1.64. At USD 50 per hour, saving two minutes of review nearly covers this entire supply cost.

|Scenario|Change from baseline|USD per million blended|
|---|---|---:|
|Underused|35% load|0.35072|
|Baseline|Measured operating point|0.17831|
|Free power|Electricity price zero|0.16797|
|Stable demand|3× throughput|0.05947|
|Costly and underused|10× throughput, 150% IT price, 210 kW, 35% load|0.05161|
|Stable demand|10× throughput|0.01788|
|Cheaper and busy|10× throughput, 60% IT price, 120 kW, 90% load|0.00947|
|Distant sensitivity|30× throughput|0.00600|

**What a terminal estimate means.** At constant quality, user speed, procurement, power and utilization, a 3–10× throughput gain gives **USD 0.018–0.059 per million** for this workload. There is no target year or probability interval. Longer reasoning, more calls or larger models can raise per-job spending. [Historical research](https://arxiv.org/abs/2511.23455) separates the price of a fixed capability from the cost of running frontier models.

**Short and long horizons.** Switching a powered, idle rack to active work adds about USD 0.00590 per million in electricity and egress. This excludes capacity opportunity cost, wear and congestion. Pricing at that level cannot fund replacement. With infinite throughput and all else fixed, the formula tends to egress alone, about USD 0.000056 per million. Infinite compute and unconstrained bandwidth are unrealistic. This limit has no standing as a physical floor.

## Rebuild the estimate from a rack

- **Volume.** Annual saleable output in millions of total tokens is $Q=72qgu\times31\,536\,000/10^6$. Here $q$ counts both input and output per GPU-second, $g$ scales throughput at fixed speed and quality, and $u$ counts equivalent years operating at the test point. Concurrency is already included. Baseline volume is about 9.594 trillion tokens a year.
- **Capital.** Multiply purchases by $r/[1-(1+r)^{-n}]$. At zero interest use $1/n$. Assume zero salvage and lifetimes of 4 and 15 years for IT and buildings. The annuity includes the return. Avoid double counting depreciation or capital charges.
- **Energy.** Annual kWh equals $8760\,P\,\mathrm{PUE}\,[u+(1-u)i]$ with IT power $P$ in kW and idle share $i$. Multiply by the power tariff. Maintenance uses each asset's purchase value.
- **Allocation.** Divide annual capital, electricity, maintenance and model overhead by $Q$ for common cost $C$. Let $s$ be the prefill GPU share. Egress $e$ per million output tokens equals bytes per token times price per GB divided by 1,000. Input costs $9Cs/8$ and output $9C(1-s)+e$. The 8:1 blend recovers $C+e/9$. Other price schedules could recover the same cost.

## Measurements and estimates

|Source|Use and limits|
|---|---|
|[InferenceX tables](https://inferencex.semianalysis.com/blog/gb300-nvl72-vs-gb200-nvl72-dsv4-pro-vllm-fp4)|The three points report 8,153.1, 6,036.2 and 1,613.8 total tokens/s/GPU. The middle uses eight prefill and eight decode GPUs at 21.60 output tokens/s/user. Linear scaling to 72 GPUs ignores topology losses. We recalculate ownership costs independently of the published prices.|
|[SemiAnalysis procurement](https://newsletter.semianalysis.com/p/h100-vs-gb200-nvl72-training-benchmarks) · [JLL facility forecast](https://www.jll.com/en-us/insights/market-outlook/data-center-outlook)|USD 3.1m per rack or 3.9m with networking and storage. Facilities at USD 11.3m/MW of IT capacity. Hardware includes supplier margins. Raw wafer, HBM and packaging costs cannot be isolated.|
|[EIA Table 5.3](https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_3) · [Google data centers](https://www.datacenters.google/efficiency/)|US industrial average, Jan–Oct 2026, 9.14 cents/kWh. Google reported 1.09 fleet PUE in 2025. The worksheet uses 1.10. Other facilities may be higher.|
|Assumptions|140 kW, 8% cost of capital, 35% idle draw, 3% and 2% upkeep, USD 100k annual overhead, USD 0.05/GB egress, ten bytes per output token. Pre-tax. Provider power contracts, training ledgers, land and grid costs are unavailable.|

## From supply costs to a customer bill

[DeepSeek pricing](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/) in CNY per million for new input, cache reads and output is 1 / 0.02 / 4 for Flash and 4.5 / 0.15 / 13.5 for Pro. Peak rates double on weekdays 09:00–12:00 and 14:00–18:00 Beijing time outside Chinese public holidays. Measure usage and hits again after switching. A cached trace cannot stand in for a fresh-input benchmark.

For 10 million input tokens, 90% cached, and one million output tokens, off-peak costs are CNY 5.18 and 19.35. At CNY 60 per hour, about 14 minutes 10 seconds of saved review offsets the CNY 14.17 difference if other costs, delivery and collection match. For **free or monthly plans**, enter actual allocations and overage fees. API rates are a separate comparison.

[Itemize calls](../tools/lab-cost.md) · [Choose candidates in IV](../part4/index.md) · [Evaluate whole jobs in 14](ch12.md)
