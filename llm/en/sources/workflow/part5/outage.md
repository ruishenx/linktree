---
title: "How much work can continue during an international outage?"
workflowId: outage
lab: outage
order: 40
nav: "Stress test · International outage"
date: "2026-12-23"
---

## When mainland cloud services still work, switch by task

| Vals AI benchmark | MiniMax-M4 | GPT-6.3 Astra | First minus second (percentage points) |
| --- | ---: | ---: | ---: |
| [Financial research v2.1](https://www.vals.ai/benchmarks/fabv2-1) | 66.67% | 65.95% | +0.72 |
| [Excel modeling v1.1](https://www.vals.ai/benchmarks/emb-v1-1) | 72.83% | 78.23% | −5.40 |
| [Terminal operations 4.1](https://www.vals.ai/benchmarks/terminal-bench-4-1) | 44.95% | 71.72% | −26.77 |
| [Code migration v1.1](https://www.vals.ai/benchmarks/code-migration-v1-1) | 56.52% | 91.83% | −35.31 |

**Try M4 for financial reports and Kimi K3.1 Pro for terminal work first.** Kimi scored 64.14% on the same [terminal leaderboard](https://www.vals.ai/benchmarks/terminal-bench-4-1), narrowing the gap with GPT-6.3 Astra to 7.58 percentage points. Run separate hidden tests for code migration. Terminal scores do not transfer.

These leaderboard figures are from 2026-12-22. Compare within a row only. Financial research and Excel allow partial credit. Terminal results average first-attempt pass rates over three rounds. Migration averages hidden behavior test pass rates with equal weight per source repository. There is no common dollar budget. Tiny differences cannot establish a winner.

**Check formatting even on simple tasks.** On [IFBench](https://artificialanalysis.ai/evaluations/ifbench), MiniMax-M3 scored 82.9% and Grok 4.3 Medium scored 83.3%. On [MortgageTax](https://www.vals.ai/benchmarks/mortgage_tax) US tax form recognition and calculations, MiniMax-M3 scored 68.36% and GPT 5.5 scored 68.76%. The former uses [lenient scoring](https://artificialanalysis.ai/methodology/intelligence-benchmarking). The latter allows regular expressions for answer matching. For Chinese receipts, parse the raw JSON strictly and verify each amount and year.

## Retest the whole tool setup in unfamiliar environments

| ARC Prize semi-private set | [DeepSeek V4.1 Flash 1214](https://arcprize.org/results/deepseek-v4-1-flash-1214) | [GPT-6.3 Astra](https://arcprize.org/results/openai-gpt-6-3-astra) | [Claude Opus 5.6](https://arcprize.org/results/anthropic-claude-opus-5-6) |
| --- | ---: | ---: | ---: |
| ARC-AGI-2 rule composition | 80.83% | 95.83% | 95.42% |
| ARC-AGI-3 standard | 1.23% | 82.96% | 81.42% |
| ARC-AGI-3 provider adaptation | 16.12% | 100% | 100% |

All use Max, with different actual reasoning budgets. GPT-6.3 Astra carries a partial coverage note at this level. ARC-2 measures task accuracy and ARC-3 measures action efficiency relative to humans. **For the same DeepSeek version, provider context management changed the score from 1.23% to 16.12%.** Rehearse with available tools, history and retries together. These game scores cannot be converted into job success rates.

## With one local machine, how far can you get?

|Ready-to-run model|Provider-reported reference|Tasks to preserve first|
|---|---|---|
|[Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B)|IFEval 91.5, IFBench 64.5, LongBench v2 55.2|Short extraction, classification and quote retrieval. Split long text into evidence segments with page numbers|
|[Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B)|73.0% on Terminal Bench 2.1 versus 78.2% for Opus 4.6 Max in the same table, a 5.2-point gap|Try repairs in repositories with all dependencies. Keep human confirmation and hidden regression tests|

These are provider tests. Avoid subtracting scores across different versions, graders and reasoning budgets. In particular, the 5.2-point gap cannot transfer to Terminal-Bench 4.1 or predict completion rates on your computer. **A credible local gap requires matched results from this machine.**

**Consider 16 GB of VRAM.** If Qwen3-8B Q4_K_M is available, start with one short request. Even four bits per weight put 27B at about 13.5 GB before quantization metadata, caches and workspace. Time layer offloading end to end if necessary. Without weights or a runtime, use programs and people. A download after disconnection is no contingency plan. [Estimate local capacity](../part4/ch08.md)

## Which jobs can still be delivered?

Disable international connections in an isolated rehearsal environment and simulate expired logins and cold starts. [Check service regions](https://help.aliyun.com/zh/model-studio/regions/), authenticate again and run a complete job with nonsensitive data. A mainland endpoint may still rely on inference or upstream services in other regions.

1. **Can you call it?** Check name resolution, authentication, balance, authorization and rate limits. If mainland services fail, move to a verified local setup. Data previously barred from external processing stay local.
2. **Can you finish?** Clear temporary sessions and verify weights, tokenizers, vision components, vector indexes, embedding models, repositories, dependency mirrors and tests. Keep working offline copies.
3. **Can you deliver?** Verify the date and version of originals and confirm receipts. If a mandatory current overseas source has no mainland copy, postpone delivery or explicitly change the standard. After write timeouts, check receipts first when service resumes to avoid duplicate actions.

| Task | Mainland cloud available | Local only | When to stop |
| --- | --- | --- | --- |
| T0 Arithmetic | Recompute with original program | Recompute with same program version | Stop if current inputs are missing |
| T1 Extraction | DeepSeek V4.1 Flash 1214, thinking off | Qwen3-8B locates quotations by field | Leave fields blank for missing pages |
| T2 Classification | Same DeepSeek version at High with counterexamples | Qwen3.5-9B with labeled examples | Escalate conflicting labels |
| T3 Multiple rules | Qwen4-Max finds evidence, M4 checks | Small model quotes, program decides | Defer without effective terms |
| T4 Multi-step exploration | Kimi K3.1 Pro repairs and runs hidden tests | Human applies patch and retests | Draft only if build dependencies are missing |
| T5 Open-ended solutions | Kimi and Qwen independently seek counterexamples | Cross-check archived literature | Give a cutoff date and retain hypotheses if fresh evidence is unavailable |
| T6 Goals and values | Owner sets priorities | Sign under the offline plan | No action without authority |

## Calculate the ceiling, then measure how much survives

**Under unchanged standards, the delivery rate cannot exceed the fraction with all required dependencies.** Suppose 20 of 100 repositories require overseas downloads and have no usable copies. Even if every runnable repository passes, you can deliver at most 80.

Select T4 and “Some jobs lack dependencies” above. Suppose there are five checks, each conditional on passing all earlier checks. Normally dependencies are complete and each check passes 98% of the time, giving 0.98⁵ ≈ **90.4%**. For the alternative, 80% have all dependencies and each check passes 96% of the time, giving 0.80 × 0.96⁵ ≈ **65.2%**, a **25.2-point** gap. Switching models with all dependencies leaves a gap of **8.9** points. Missing dependencies cost about **16.3** more. Check counts and rates are assumptions.

Before switching, run “Matched results” on identical private jobs under one deadline and acceptance standard. Count timeouts, missing material and downtime as failures. **Baseline success retention = jobs that both complete ÷ jobs the baseline completes.** Report new successes separately to expose previously deliverable jobs that now fail.

**Net gap in percentage points = (baseline-only successes − alternative-only successes) ÷ all jobs × 100.** In 100 jobs, suppose 72 succeed on both, 18 only on the baseline, 3 only on the alternative and 7 on neither. Delivery falls from 90% to 75%, the net gap is 15 points and baseline success retention is 80%. These figures tell you how much you can deliver, how much less you deliver and how much of the original work survives.

[Choose two candidates again](../part4/index.md) · [Check cost and latency](ch09.md) · [Handle unconfirmed actions after recovery](../part6/ch13.md)
