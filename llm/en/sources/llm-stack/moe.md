---
title: "MoE chooses a subset of computation for each token"
nav: "Mixture of experts"
order: 51
---

Using every weight on every step costs substantial compute. A mixture of experts gives some work to a selection of networks. **These experts are usually internal feed-forward networks.** The name implies neither a human profession nor an independent chatbot.

## Follow a routing decision

The diagram shows four experts and a manually specified score table. Select 狗 (dog) and see which two win. Set the active count to one and watch the winner's combination weight become 100%.

A real router reads the hidden vector $h$ at this position and computes scores with learned weights. Select the top $k$ indices as set $S$. This example normalizes within that set and combines expert outputs by weighted sum.

$$y=\sum_{i\in S}\frac{\exp(s_i)}{\sum_{j\in S}\exp(s_j)} f_i(h).$$

[[run:moe]]

## Three numbers with different meanings

|Term|Tells you|Leaves open|
|---|---|---|
|Total parameters|Approximate weight size|Compute per token|
|Active parameters|How much network one forward pass uses|Total latency on long inputs|
|Experts selected per layer|Routing sparsity|Reliability on your code|

The [Mixtral 8×7B paper](https://arxiv.org/abs/2401.04088) describes 8 feed-forward experts in each relevant layer, selecting 2 per token. Shared parts such as attention still run. The same character in different contexts may follow different routes.

:::note dropdown Why it can still run slowly

When many tokens select one expert, its device queues work. Distribution across devices entails sending activations, batching computation and returning results to original positions. Consider load-balancing losses, capacity limits and batch scheduling. Balance distribution against task quality. Selection is discrete, so unselected experts need not receive equivalent gradients.
:::

**Control experiment.** Disconnect the network and remove all tools. A local MoE can still choose among its internal weights. Conversely, a dense model can ask its host to [call an image generation service](boundary.md). These divisions of labor occur at different levels.

[Google Switch Transformer](https://arxiv.org/abs/2101.03961) · [OpenAI's gpt-oss overview](https://openai.com/index/introducing-gpt-oss/) · [Public code](https://github.com/openai/gpt-oss/blob/main/gpt_oss/torch/model.py)
