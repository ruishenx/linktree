---
title: "08 From text completion to instruction following"
nav: "08 Post-training"
order: 80
---

“The warehouse still has…” could end with “five boxes” or “a broken door.” Now ask, “Use the inventory table to report how many boxes remain. Say you don't know if the number is missing.” The user expects a bounded task. How do we teach different behavior?

## Three training signals

**Pretraining** supplies many contexts and actual continuations. The model can learn linguistic structure, knowledge associations and problem-solving patterns, along with quotation, imitation and fiction.

**Supervised fine-tuning (SFT)** pairs instructions and context with selected responses. A common approach feeds both question and answer but scores loss only on answer positions. Attention still sees the question. Add an example with a missing table page to demonstrate stopping when evidence runs out.

**Preference learning** gives an annotator or evaluator two candidates for one question and asks which is better. Rankings can train a reward model or update a policy directly. This changes response habits. If annotators favor certainty, confident errors may also gain appeal.

[[run:align]]

## Compare technical approaches

|Approach|Feedback|Easily missed condition|
|---|---|---|
|[OpenAI InstructGPT](https://arxiv.org/abs/2203.02155)|Fine-tune on demonstrations, train a reward model from rankings, update the policy with PPO|Reward approximates human preferences. Training also constrains policy drift|
|[Anthropic Constitutional AI](https://www.anthropic.com/research/constitutional-ai-harmlessness-from-ai-feedback)|Critique and rewrite using principles, then incorporate AI feedback|Choice of principles and evaluator blind spots influence results|
|[DPO](https://arxiv.org/abs/2305.18290)|Train directly from preference pairs and relative probabilities against a reference policy|Still needs reliable preferred and rejected samples in comparable contexts|
|[DeepSeek-R1](https://arxiv.org/abs/2501.12948)|Use rule-based outcome checks for reinforcement signals on selected tasks|Precisely scorable tasks differ from open problems|

These approaches appear in published research. The papers cannot reveal every current closed service's training recipe.

:::note dropdown Write a loss for one preference pair

For request $x$, denote the preferred answer by $y_w$ and the other by $y_l$. Calculate the log probability difference for the same answer under current and reference policies, $r(y)=\log\pi_\theta(y\mid x)-\log\pi_{\rm ref}(y\mid x)$. The pair's DPO loss is

$$-\log \sigma(\beta[r(y_w)-r(y_l)]).$$

Here $\sigma$ is sigmoid and $\beta$ a positive scale. Matching the reference gives $\log 2$. Favoring the preferred answer more lowers loss. Sum sequence log probabilities over actual generated tokens. The JS cell only computes forward loss on one pair, without fine-tuning.
:::

## Exercise. Detect a memorized response

Prepare four tables showing 5, 0, blank and conflicting records. If the model always says five boxes, inspect prompts and examples. If it treats zero as missing, add boundary demonstrations. Live inventory still requires [reading the inventory service](tools.md), regardless of example count.

[TRL preference training code](https://github.com/huggingface/trl/blob/main/trl/trainer/dpo_trainer.py) · [LoRA for fewer updates](tune.md) · [Verification at inference](reason.md)
