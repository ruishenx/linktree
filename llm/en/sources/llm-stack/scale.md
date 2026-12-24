---
title: "With fixed compute, add parameters or read more data?"
nav: "Scale and parallelism"
order: 62
---

**Parameters count weights to update. Training tokens count how often they are used.** Under a fixed budget, doubling a dense model from 2 billion to 4 billion parameters roughly halves the tokens it can read. Select two bars to see why equal budgets yield different illustrative losses.

## Estimate the operation count

For a dense Transformer dominated by large matrix multiplications, a common approximation is

$$
C\approx 6ND.
$$

$N$ counts parameters in the main matrix operations. $D$ counts tokens processed throughout training. $C$ counts total floating-point operations. Counting multiplication and addition separately gives roughly two operations per weight in the forward pass. Backpropagation calculates input and weight gradients, bringing the total to about six.

Here $N=2\times10^9$ and $D=40\times10^9$. Multiply by each other and by 6 to get about $4.8\times10^{20}$ floating-point operations. Distinguish three quantities.

|Quantity|Answers|Common misreading|
|---|---|---|
|Parameters $N$|How many values can change?|Inferring accuracy on one question|
|Training FLOP|How many operations accumulated over the run?|Treating it as a data center's current operations per second|
|Throughput in FLOP/s|How many operations finish per second?|Using peak chip specifications as actual training speed|

:::warning When this approximation breaks down

Attention's quadratic position-pair term may dominate for long contexts. Each token in a [mixture of experts](moe.md) uses only some experts, so counting every expert's weights as active would overstate work. Recomputing intermediates to save memory adds operations. Use the equation for order of magnitude, then plan precisely with layer-level counts and measurements.
:::

## Why a fixed-budget curve can have a minimum

Empirical power laws approximate how data and model size affect validation loss. One common fit is

$$
L(N,D)=E+\frac{A}{N^\alpha}+\frac{B}{D^\beta}.
$$

$E$ represents the fitted loss floor. Estimate other coefficients from actual training runs. At fixed $D$, raising $N$ reduces the parameter term. **At fixed budget, raising $N$ squeezes $D$ and increases the data term.**

For illustration the diagram measures both in billions, sets $L=1+1/\sqrt{N}+\sqrt{20/D}$ and holds $ND=80$. The minimum occurs at 2B parameters and 40B tokens. Replace 20 with 5 in the code and locate the new minimum. These coefficients illustrate a trade-off and have no predictive calibration for real models.

[[run:scale]]

:::note dropdown Derive budget allocation from a power law

Use consistent units and fix $K=ND$. Substitute $D=K/N$ and differentiate with respect to $\ln N$. At the optimum, marginal benefits match.

$$
\alpha A N^{-\alpha}=\beta B(N/K)^\beta.
$$

With positive coefficients and exponents the two sides decrease and increase monotonically respectively as $N$ grows, giving one intersection. Thus

$$
N_*=\left(\frac{\alpha A}{\beta B}\right)^{1/(\alpha+\beta)}
K^{\beta/(\alpha+\beta)},\qquad D_*=K/N_*.
$$

For roughly equal exponents, quadrupling the budget tends to double both optimal parameters and training tokens. Revalidate fitted coefficients after changing the data distribution, architecture or objective.

[OpenAI's scaling laws research](https://arxiv.org/abs/2001.08361) examined loss versus data, compute and parameters. [DeepMind's Chinchilla experiments](https://arxiv.org/pdf/2203.15556) revisited fixed-compute allocation with a validation run of roughly 70 billion parameters and 1.4 trillion tokens. Their ratio of about 20 is specific to the example. A large future user base also makes inference costs important.
:::

## How long will training take?

Suppose one card sustains 100 TFLOP/s on this workload. Four cards retaining 75% of ideal linear scaling give 300 TFLOP/s together. Estimated time is

$$
\frac{4.8\times10^{20}}{4\times10^{14}\times0.75}
=1.6\times10^6\text{ s}\approx18.52\text{ days}.
$$

Reduce efficiency to 25% and four cards deliver one card's throughput. Starting from a measured single-card rate, efficiency accounts only for multi-card losses. If actual cluster throughput is known, divide total work by it directly. Applying efficiency again would double-count the loss.

## Divide work across four cards

|Method|Split|Exchange per step|
|---|---|---|
|Data parallelism|A training batch|Process different examples and aggregate parameter gradients|
|Tensor parallelism|Large matrices inside one layer|Concatenate partial outputs or reduce partial sums depending on partition|
|Pipeline parallelism|Consecutive layers|Forward activations to the next stage and return gradients to the previous one|

:::note dropdown Three questions in a four-card training log

**How do we average data-parallel gradients?** Two cards have 2 and 6 valid tokens with mean gradients 0.4 and 0.8. Token weighting gives $(2\times0.4+6\times0.8)/8=0.7$. Equal card weights give 0.6. Check denominators especially with unequal microbatch lengths or heavy padding.

**How do we reassemble split matrices?** For $y=Wx$, row partitions of $W$ produce consecutive pieces of $y$. Column partitions produce partial sums to add. For $[2,3]\cdot[4,5]=8+15=23$, two column-partitioned cards return 8 and 15.

**Why do devices wait?** With a single microbatch and four stages, only one stage processes it at a time. For equal-duration forward stages alone, $m$ microbatches through $s$ stages take $m+s-1$ slots, yielding mean utilization $m/(m+s-1)$. Real training also schedules backward passes, activation sends and gradient receives. This simplification cannot substitute for cluster measurements.

Even when weights fit, training may exhaust memory. Gradients, optimizer states, activations and workspaces also need storage. [ZeRO](https://arxiv.org/abs/1910.02054) progressively shards optimizer states, gradients and parameters across devices. See [DeepSpeed](https://github.com/deepspeedai/DeepSpeed) for implementation.
:::

## Original sources

[Deriving the 6N estimate](https://arxiv.org/pdf/2001.08361#page=7) · [Megatron-LM's model parallel paper](https://arxiv.org/abs/1909.08053) and [code](https://github.com/NVIDIA/Megatron-LM) · [GPipe microbatch pipelines](https://arxiv.org/abs/1811.06965) · [Repeating data when examples are scarce](https://arxiv.org/abs/2305.16264).

[Back to training](train.md) · [Train tiny GPT locally](tiny.md) · [Inference capacity](serve.md)
