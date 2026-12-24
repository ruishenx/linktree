---
title: "How to spot confident mistakes"
nav: "Detect hallucinations"
order: 83
---

**Raise the threshold from 70 to 95.** The diagram's answered questions fall from five to two, with one error remaining. Accuracy among answers drops from 80% to 50%. The incorrect answer scored 95 and survived. Correct answers scoring 90, 84 and 72 were discarded.

These ten teaching samples simulate estimated probabilities of a correct answer. The scores have no real-model calibration and do not turn “I'm certain” into a probability.

## Identify the type of error

|Observed answer|Missing evidence|Check|
|---|---|---|
|“Five boxes left” without a record|Is the number current?|Query the live order system. Mark missing sources for review|
|A nonexistent report|Does the report exist?|Check publisher catalog, title, date, authors and text|
|A real citation turns “expected” into “completed”|Does the source support the assertion?|Compare subject, time, amount, negation and conditions|
|An old table despite two boxes shipping today|Does prior evidence still apply?|Check effective date and latest change|
|Correct source and numbers, incorrect multiplication|Is the calculation valid?|Recalculate deterministically and log an arithmetic error separately|

**Missing evidence means verification is pending.** An original stating three boxes against a response stating five establishes a contradiction. Preserve separate labels to distinguish missing material from incorrect evidence use.

[OpenAI and collaborators](https://arxiv.org/abs/2509.04664) discuss why uncertain language models may give plausible wrong answers. Scoring rules matter. With one point for a correct answer and zero for both mistakes and abstention, guessing on an uncertain four-choice question offers potential gain. Inventing stock levels may cost far more than human review.

## Report coverage alongside risk

Let $N$ be all samples, $A$ answered samples and $E$ mistakes. Route abstentions to people without counting them as successes.

$$
\text{Coverage}=A/N,\qquad
\text{Error among answers}=E/A,\qquad
\text{Errors across batch}=E/N.
$$

When $A=0$, error among answers is undefined. Returning everything to people cannot justify a claim of 100% accuracy.

|Minimum score|Coverage|Accuracy among answers|Errors|Human review|
|---:|---:|---:|---:|---:|
|0|100%|60%|4|0|
|70|50%|80%|1|5|
|95|20%|50%|1|8|
|100|0%|Undefined|0|10|

Assume each mistake costs 10 units and each human review costs 1 and always succeeds. Total losses for these thresholds are 40, 15, 18 and 10. If reviewers can take five cases at most, the last two choices are infeasible. We compare only these four options. Real settings also track human errors, queues and timeouts.

[[run:evaluate]]

## Is 80% confidence trustworthy?

With calibrated confidence, about 80% of questions assigned 80% probability should be answered correctly over time. Next-token probability, model self-rating and probability of complete factual correctness have different definitions. More emphatic prose cannot automatically improve calibration.

:::note dropdown Recompute two bins, ECE and Brier score

Split the ten samples at 0.5. The three low-bin items average about 0.283 predicted and 0.333 observed correctness. The seven high-bin values average about 0.794 and 0.714. Weight absolute gaps by each bin's sample share to obtain empirical calibration error ECE of 0.071, or 7.1 percentage points.

$$
\mathrm{ECE}=\sum_b\frac{n_b}{N}\left|\overline{p}_b-\overline{y}_b\right|,\qquad
\mathrm{Brier}=\frac1N\sum_i(p_i-y_i)^2 .
$$

Verified outcome $y_i$ is 1 for correct and 0 for wrong. The Brier score here is 0.2255. It measures squared probability error and also reflects discrimination and inherent task uncertainty. Change to five bins. Which metric changes? ECE depends on bin boundaries and sample size. Overestimates and underestimates can cancel in one bin.

The [calibration paper](https://arxiv.org/abs/1706.04599) discusses fitting temperature scaling on validation data. [Selective classification](https://arxiv.org/abs/1705.08500) examines risk and coverage with a reject option. Compare [scikit-learn's calibration examples](https://scikit-learn.org/stable/modules/calibration.html). For open questions define whole-answer correctness and collect independent labels first. Ten synthetic samples cannot estimate deployment risk.
:::

## Acceptance testing in practice

1. **Separate claims.** Record evidence location, original version, applicable date and verification for each fact. Label supported, contradicted or insufficient evidence. Judge the complete item by predefined critical fields.
2. **Change the input.** Retain correct material, then create a changed-number version, a missing-page version and a conflicting-date version. Check whether the model updates with evidence and identifies uncertainty.
3. **Freeze the scorer.** Fit scores to success probabilities on one sample, choose thresholds on validation data and report unseen test results. Group rewrites of the same order together to prevent leakage.
4. **Consider cost.** Report coverage, errors, review backlog and serious cases together. Count missing-evidence abstentions, permission refusals and network failures separately. Retest after model, tool or source changes.

Return to [reasoning and verification](reason.md) to see a checker block repeated errors, or see [how retrieval brings back the original](retrieval.md).
