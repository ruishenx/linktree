---
title: "From random numbers to 1,536 parameters that complete text"
nav: "Train tiny GPT"
order: 71
---

**Start with three experiments.** The four sentences use deliberately assigned pairs. Test whether the model uses context and training material.

1. Train to step 80. Every sentence contains 爱吃 (likes eating). Switch between cat and rabbit and watch the prediction change from fish to grass. Generate one character twice and see how each output feeds back in.
2. Mask the animal. All four now predict meat with identical probabilities. No distinguishing information remains.
3. Swap fish and meat, reset and retrain. Cat now pairs with meat, dog with fish. Initial parameters, character IDs and training steps stayed fixed. Only the training labels changed.

**Four correct answers establish a fit to the training set.** This exercise never tests understanding of animals, food or nutrition. Even 象 (elephant) is outside the vocabulary. To test transfer, reserve unseen combinations and define scoring beforehand.

## Run the complete model on this page

Expand and run. First change only `80` to `20`. Does it already distinguish all four foods? Can loss still fall? The diagram and code share an implementation, but running the independent cell leaves the diagram's model untouched.

[[run:minigpt]]

## What changes in one training step?

In 小猫爱吃鱼。 (the kitten likes fish), each character occupies one position. `▸` marks the start. Shift one position to create six questions.

|Position $t$|0|1|2|3|4|5|
|---|---|---|---|---|---|---|
|Input|▸|小|猫|爱|吃|鱼|
|Next symbol to predict|小|猫|爱|吃|鱼|。|

At position 4, 吃 (eat) can read only the first five positions. During training 鱼 (fish) is in memory, but `rows(t + 1, ...)` enumerates only 0 through 4, excluding position 5. During generation the previous prediction must supply even the input for position 5.

|Source function|Input|Output|
|---|---|---|
|`encode`, `batch`|Four sentences|Four pairs of input and target ID sequences|
|`forward`|One sentence's input IDs|Probabilities for 13 characters per position and intermediates for backpropagation|
|`loss(true)`|24 predictions over four sentences|Mean cross-entropy, calling `backward` to accumulate gradients in `G`|
|`step`|Parameters `W` and fresh gradients|One Adam update, returning loss **before** the update|
|`predict`, `generate`|Current prefix|Last-row probabilities, likeliest character and character-by-character continuation|

Call `loss()` again after updating to get the new plotted point. With seed 42 and the default corpus, one step takes loss from 2.52811 to 2.00427. You can reproduce the following numbers here.

## From the “eat” vector to “fish”

After 80 steps, enter 小猫爱吃. `forward` adds character and position vectors. Apply RMS normalization at each position, then three matrices to obtain queries, keys and values. Dot the position-4 query with the first five keys and divide by $\sqrt{12}$.

|Source|▸|小|猫|爱|吃|
|---|---:|---:|---:|---:|---:|
|Scaled dot product|0.241|0.018|0.716|−1.088|−0.828|
|Normalized weight|24.9%|19.9%|40.0%|6.6%|8.6%|

猫 (cat) contributes **its value vector times 0.400**. Add the other four contributions and pass through the output projection, two residual additions and feed-forward network before scoring all 13 candidates. Fish gets about 98.95%. **40.0% describes where to read. 98.95% describes what to write.**

:::note dropdown Why exactly 1,536 parameters?

We use column vectors. Dot a row of matrix `W` with the input to produce one output component.

|Part|Shape|Parameters|
|---|---|---:|
|Character vectors|$13\times12$|156|
|Position vectors|$6\times12$|72|
|Query, key, value and attention output|$4\times12\times12$|576|
|Feed-forward expansion and contraction|$24\times12+12\times24$|576|
|Independent output head|$13\times12$|156|

There are no biases, learnable normalization gains or shared weights here. Gradient store `G` and optimizer states `M` and `V2` are excluded. Inference needs none of them.

For length $T$, width $D$, vocabulary size $C$ and feed-forward width $H$, attention pairs cost $O(T^2D)$, projections and feed-forward layers $O(TD^2+TDH)$ and the output head $O(TDC)$. We recompute the prefix each generation step to expose data flow. Large models typically reuse keys and values.
:::

:::note dropdown Why masking makes all four predictions identical

`hide=2` sets attention scores in the animal column to negative infinity, giving zero weight after softmax. The four remaining inputs match. So do the query, residual and visible keys and values at position 4. Normalization and feed-forward operations act independently per position. All four outputs must match.

This depends on one layer and equal-length prefixes ending in 吃. In deeper models, earlier layers may already have sent animal information to 爱 or 吃. Masking one final-layer key cannot exclude other paths. Attention maps suggest hypotheses. Interventions test them.
:::

## Why loss never quite reaches zero

At position 1 every input is ▸小, but targets are cat, dog, rabbit and chicken. Giving cat 100% would severely penalize the other three sentences. For these equally frequent targets, mean log loss is lowest at $1/4$ each. The other five positions have unique targets and can approach zero loss.

$$
L \ge \frac{4\ln 4}{4\times6}\approx 0.23105.
$$

Measured loss at step 80 is 0.23654. Even with all four foods correct, increasing the correct characters' probabilities can lower mean loss. [Revisit cross-entropy](train.md)

:::note dropdown Find errors in backpropagation

For each weight $w$, hold everything else fixed, calculate loss twice and compare with the handwritten gradient.

$$
g_{\rm num}=\frac{L(w+h)-L(w-h)}{2h},\qquad h=10^{-6}.
$$

At seed 42 initialization, `W.head[5][0]` is about 0.079329 and its gradient about 0.011403. Run `node check/tiny.mjs` in the project to check all 1,536 parameters with maximum absolute error tolerance $10^{-7}$. The default example's maximum observed error is about $8.7\times10^{-10}$. If changing seeds increases the error, check whether the perturbation crossed ReLU's corner at zero.

Also truncate a sentence and compare probabilities at the cut. Removing later inputs should preserve that row for the same prefix. This catches many causal mask failures that loss alone hides. [Backpropagation and Adam](gradient.md)
:::

## Compare classic implementations

- [Original Transformer sections 3.2 and 3.3](https://arxiv.org/pdf/1706.03762) describe scaled dot-product attention and position-wise feed-forward layers. Here we retain only causal self-attention.
- Compare `attention_mask`, `attn`, `mlp` and `block` in [OpenAI GPT-2's model.py](https://github.com/openai/gpt-2/blob/master/src/model.py). We use [simplified RMSNorm without learnable gain](https://arxiv.org/abs/1910.07467), ReLU and an independent output head.
- [Karpathy's microgpt](https://karpathy.github.io/2026/02/12/microgpt/) demonstrates the full training flow with Python scalar autodiff. [nanoGPT](https://github.com/karpathy/nanoGPT/blob/master/model.py) shows batched tensors. This page uses independently written JavaScript arrays and explicit backpropagation.
- [Jain and Wallace](https://arxiv.org/abs/1902.10186) examine limits of attention weights as explanations of decisions.

[Back to generation strategies](generation.md) · [Next, teach the model to follow instructions](align.md)
