---
title: "Three small experiments for reading AI news"
nav: "News and terminology"
order: 122
---

“One model can read screens, write code and fix its own mistakes.” Ask **what information each stage received, who changed the environment and who verified the final effect**. A smooth demonstration video leaves those questions unanswered.

## Experiment 1. Remove information

Train [tiny GPT](tiny.md) for 80 steps and complete the four sentences in turn. Mask the animal and predictions collapse to one result. Remove the mask, swap fish and meat demonstrations and retrain. Results follow the training material. Under these conditions the model uses animal information and learns the demonstrated associations.

This cannot establish that the model can care for pets. **Learning predictive patterns and acquiring current facts are separate abilities.** Counting bags of cat food left today needs at least a current inventory record.

## Experiment 2. Take the interface apart

One chat window may support poetry, images, music and weather through several paths. Check published input and output descriptions, available tools and call receipts. A specialized model can itself be wrapped as a tool.

|Observation|Discriminating test|Limit|
|---|---|---|
|Understands tone|Submit [audio](audio.md) and an exact transcript separately|Subtitles alone lose acoustic evidence|
|Draws a picture|Trace the [image generator](boundary.md) and inspect separate calls|A shared button cannot establish model count|
|Reports fresh news|Remove the [retrieval source](retrieval.md) and ask about specific details|Fluency without a source cannot guarantee accuracy|
|Clicks the target|[Move the row before execution](agent.md) and check relocalization|Recognizing a screen and achieving an effect require separate checks|

## Experiment 3. Change the denominator

Suppose coding time falls from 40 to 10 minutes but human review rises from 10 to 50 minutes. Coding saves 75%, yet the entire job grows from 50 to 60 minutes. Substitute your own review time below.

[[run:claims]]

Real studies can show similar differences. A [controlled Copilot experiment](https://arxiv.org/abs/2302.06590) asked developers to implement a JavaScript HTTP service and reported 55.8% faster completion with the tool. A [METR study of early 2025 tools](https://arxiv.org/abs/2507.09089) assigned experienced maintainers real issues in familiar projects. Tasks allowing those tools took 19% longer on average. Participants, tools and acceptance requirements differed. Averaging these figures or using them to forecast any current team's performance would mislead.

:::note dropdown Four frequently conflated claims

|Claim|Separate these quantities|Primary source|
|---|---|---|
|Long context equals long-term memory|Single-input length, evidence recall, cross-session storage|[Lost in the Middle](https://arxiv.org/abs/2307.03172)|
|Larger models are stronger|Total parameters, active parameters per step, training tokens, test budget|[Chinchilla](https://arxiv.org/abs/2203.15556) and [Mixtral](https://arxiv.org/abs/2401.04088)|
|Longer explanations deserve more trust|Stated reasons, actual influences, external verification|[Anthropic intervention study](https://www.anthropic.com/research/reasoning-models-dont-say-think)|
|Faster actions mean faster work|Single reaction, end-to-end time, accepted delivery|[Skydive comparisons](https://openai.com/index/meet-skydive/)|

Ask again, “If this conclusion were wrong, what observation would change my mind?” Without an answer, treat it as a claim pending evidence.
:::

## Apply this method at work

Define an acceptable deliverable first. Then choose text completion, sensors, tools or a verified workflow. Reserve an unseen counterexample for the hardest step. Even when terminology changes, the same tasks can reveal where improvement occurred.

[Back to the stack](index.md) · [Choose a model by task in Part 1](../workflow/part4/index.md) · [Compare on identical tasks](../workflow/part5/ch09.md)
