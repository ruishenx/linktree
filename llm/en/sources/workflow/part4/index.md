---
title: "Which route should you test first?"
workflowId: part4
nav: "IV Model selection"
lab: picker
order: 40
date: "2026-12-29"
description: "Select a branch. Fit scores set a trial order. Check reliability on a matched batch."
---

## Match the required capability before comparing costs

Blue estimates fit for the whole job. Green covers a limited step. **The two bars measure different deliverables.** Each route uses its first candidate. Pick a branch to change it. Blocked routes are hypothetical. Nothing here sends your material.

|From III|First test|When to upgrade|
|---|---|---|
|I Induction|Held-out examples, distractors and abstention|Still relying on superficial cues after seeing distinguishing cases|
|II Composition|Conflicting constraints with a context change|Still confusing exceptions after checking the source|
|III Feedback|Two real returns requiring different next actions|Repeating a failed action despite adequate tools and permissions|
|T5 Human screening|Generate varied candidates cheaply|Duplication or review time offsets savings|
|T6 Human decision|Compare consequences under different preferences|Separate T3 checks and T4 investigation. Retain the decision|

Start human-screened T5 ideas at M2. When experiments must change a proposal, prioritize adaptive candidates. Recompute T0 in code. Solo T6 decisions score zero. Gather missing evidence for R0–1. All combinations include a limited support task.

**Pay for a demonstrated gap.** Give both setups the same batch. Reject scope violations, insufficient passes and missed deadlines. Then compare cost per accepted result including retries, tools, review and monthly allocations. [07 Scores and formulas](ch07.md) · [09 Enter matched results](../part5/ch09.md)

## Selecting effort

Keep a low setting if it passes. Raise effort when the evidence is complete and reasoning still fails. Tools, file access and publication require separate approval.

|Brief|GPT-6 Luna|GPT-6.2 Sol|GPT-6.3 Astra|Check first|
|---|---|---|---|---|
|T1 R3 A1|None or Low for quotes|Low for fields|Low for ambiguous wording|Negation and changed numbers|
|T2 R2 A1|Medium for labels, High for edge cases|Medium for labels|Medium for counterexamples|Missing distinguishing cases|
|T3 R3 A2|XHigh for clauses, MAX for conflicts|High for rule intersections|High for exceptions|Wrong source version|
|T4 R2 A2|Extract logs and errors only|XHigh for a next step|XHigh to interpret logs|Reproduction and real feedback|
|T4 R3 A3 or iterative T5|Organize evidence for human review|MAX for bounded trials|MAX to challenge a proposal|Hidden tests, independent experiments and stop budget|

[GPT-6 Luna settings](https://developers.openai.com/api/docs/models/gpt-6-luna) include None with reasoning off and Medium as the default. Check omissions on a small sample before raising effort. Access to the listed settings depends on the product.

**Read the two cards together.** Conserve quota starts with a lighter setup. Reduce rework brings a further alternative into the pair. Check actual usage in your account. You can compare adjacent settings on one model. Harder tasks, thinner evidence and wider discretion call for clearer checks at each step. Both trials use the narrowest limit across the task, evidence and candidates.

## Mainland consumer products

|Direct entry|First trial|When to switch|
|---|---|---|
|[Kimi](https://www.kimi.com/help/others/model-mode-selection)|Instant Standard or High for quick questions. K3.2 Flash Standard for batch extraction.|Flash High for negative cases, Max for difficult reviews. K3.1 Pro Standard for drafts, High for troubleshooting and Max for bounded research.|
|[DeepSeek](https://www.deepseek.com/) or WorkBuddy|Built-in V4.1 Flash for T1–T2. Record actual effort.|Compare [V4 Pro Expert](https://api-docs.deepseek.com/zh-cn/news/news260813/) for T3. An evaluation at Max does not establish a matching web control.|
|[WorkBuddy built-ins](https://www.workbuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Model)|Select Qwen4-Max for long citations. Kimi K3, K3.1 Pro and K3.2 Flash are alternatives.|Lock the model before changing effort, where available. Fast, Balanced and Extreme are platform modes. Log any automatic substitution.|

Use free access or built-in personal monthly plans. Availability and allowances vary by account. Replace unavailable models. [Kimi recurring monthly plans](https://www.kimi.com/help/membership/membership-pricing) Go, Plus, Pro, Max and Ultra cost CNY 49, 99, 199, 699 and 1,399. [WorkBuddy](https://www.workbuddy.cn/docs/workbuddy/Pricing) offers a free trial and monthly tiers at CNY 99, 199 and 999 with separate renewal discounts. Check real monthly volume before upgrading. Record plan, effort and model separately.

## Keeping data local

- **16 GB GPU**. Start with Qwen3-8B Q4_K_M. Compare a trusted quantization of [DeepSeek-R1-Distill-Qwen-14B](https://huggingface.co/deepseek-ai/DeepSeek-R1-Distill-Qwen-14B) on classification. With MXFP4 support try [gpt-oss-20b](https://openai.com/index/introducing-gpt-oss/) at Low, Medium and High on a single rule. Record latency and review time.
- **128 GB unified memory**. Add quantized Qwen3.8-27B and gpt-oss-120b. Try the latter at Low for citations, Medium for rules and High for conflict review. Check weights, template, cache and peak usage. Keep a human in control of T4–T5 actions.

[ARC scores and gaps](ch07.md) · [Local memory](ch08.md) · [Three-part brief](../part3/index.md)
