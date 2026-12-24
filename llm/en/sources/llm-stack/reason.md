---
title: "More attempts, learned reasoning and answer verification"
nav: "Reasoning and verification"
order: 82
---

**Solve $3x+2=23$.** Start with candidates 9, 9, 7. Majority vote chooses 9. Checking only for positive numbers can also select 9. Substitute it and the left side becomes 29. Only 7 passes. Reduce the candidate count to two. A correct verifier should return “none found.”

Three often-confused abilities separate here. **Proposal** determines whether 7 appears. **Search strategy** determines the number of chances to spend. **Verification** determines whether the system recognizes 7.

## Three possible sources of stronger reasoning

|Where|What changes|Isolate the effect|
|---|---|---|
|Training|Examples or rewards adjust weights to make effective strategies likelier|Hold inference budget fixed and compare unseen tasks before and after|
|Generation|Spend more compute on alternatives or revisions with the same model|Fix version and tools, compare success and cost for single and repeated attempts|
|External system|Connect retrieval, programs, tests or other graders|Fix candidate order, vary filters and record false accepts and rejects|

[OpenAI's o1 technical overview](https://openai.com/index/learning-to-reason-with-llms/) separately reports effects of increased reinforcement learning and increased answer-time compute. Both can improve specific tests. The overview gives no completely reproducible training recipe and cannot establish that every question warrants a larger budget.

## Use the same candidates twice

First have the verifier select an answer. Then label passes 1 and failures 0 and see how the records could supply training signals. This example keeps two additional candidates. Change 23 on the right to 29, then 26. Watch which answers survive as the problem changes under a fixed verification rule.

[[run:reason]]

When the right side is 26, the unique root is 8. No candidate equals 8. **Even a perfect filter cannot select an absent solution.** Request fresh candidates, solve directly with algebra software or stop. A filter-only verifier should never silently rewrite candidates.

:::note dropdown From rewards to training in DeepSeek-R1

The [DeepSeek-R1 paper](https://arxiv.org/abs/2501.12948) distinguishes two experiments. R1-Zero applied reinforcement learning to a pretrained base without first fine-tuning on reasoning demonstrations. Rewards included checkable correctness and formatting. Outputs had readability and language-mixing issues. R1 combined cold-start examples, reasoning-focused reinforcement learning, supervised fine-tuning on filtered samples and later reinforcement learning over more tasks. “Zero” still presupposes a pretrained model.

The paper uses GRPO. Intuitively, sample a group of responses to one question and compare each performance relative to the group. Here rewards are $[0,0,1,0,1]$ with mean 0.4. For hand calculation the program uses population standard deviation $\sqrt{0.24}$, giving

$$
A_i=\frac{r_i-\bar r}{\sigma_r}.
$$

Passing candidates get about 1.225 and failures about −0.816. Signs indicate relative direction. If all fail or all pass, standard deviation is zero and the exercise assigns zero relative scores. **Group outcomes alone cannot rank these candidates.**

Actual training also computes probabilities of generated tokens and probability ratios between new and old policies, limits update size, constrains deviation from a reference as prescribed, then backpropagates and updates parameters. The demonstration computes only relative scores. Compare [sections 2 and 3](https://arxiv.org/pdf/2501.12948) and the [official repository](https://github.com/deepseek-ai/DeepSeek-R1) to distinguish base models, training stages and distilled versions.
:::

:::tip dropdown Why five samples may not give five independent chances

Assume independent attempts with fixed success probability $p$ and a perfect verifier. The chance of at least one success in $n$ attempts is $1-(1-p)^n$. This describes whether a correct solution appears. Majority voting also depends on which answers repeat. Verifier errors lose some successes.

The [self-consistency paper](https://arxiv.org/abs/2203.11171) examines aggregating final answers from multiple paths. If all consult one outdated inventory table, unanimous agreement on “five boxes left” can still be wrong. Changing information sources may help more than more votes.

[OpenAI's process supervision study](https://arxiv.org/abs/2305.20050) compares checking final answers alone with evaluating intermediate steps. See [PRM800K data and examples](https://github.com/openai/prm800k). Checking each equation can eliminate lucky conclusions early. Learned step graders also make mistakes and need independent verification.
:::

## Keep auditable evidence

[Anthropic's study](https://www.anthropic.com/research/reasoning-models-dont-say-think) varies hints in questions and compares changes in responses with the model's explanations. Some hints influenced answers without appearing in explanations. The [paper](https://arxiv.org/abs/2505.05410) details the models, hint types and limits. A written explanation cannot be assumed to record the entire internal process.

Retain the original question version, checkable derivation, candidates, retrieved originals, verification program and return values. Then run a counterfactual test. When 23 becomes 26, does the system reject the old solution? After removing evidence, does it still claim verification?

[Alignment and training](align.md) · [Count errors and abstentions](evaluate.md) · [From verification to action](agent.md)
