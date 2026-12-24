---
title: "06 Make the next prediction more accurate"
nav: "06 Training and loss"
order: 60
---

**Use the article itself as practice material.** Give the model 小猫爱吃 (the kitten likes to eat), with 鱼 (fish) from the original as the answer. Check how much probability it assigned to fish and use that number to measure room for improvement. Repeat many times for basic language model pretraining.

## Step 1. Shift by one

Select 吃 (eat) in the diagram. Feed it and everything to its left. The next cell is the target. Select 小 (little) and the prefix becomes ▸小. Even 猫 (cat) must remain hidden.

Two array slices create the questions. `▸` marks the start. The full stop is also a target. We use one Chinese character per token to keep each step visible.

```js
const ids = [...'▸小猫爱吃鱼。'];
const input = ids.slice(0, -1);  // ▸ 小 猫 爱 吃 鱼
const target = ids.slice(1);     // 小 猫 爱 吃 鱼 。
```

During training, the entire sentence is in memory. [Causal attention](attention.md) hides later text from each position, so one forward pass can score six questions. At inference, each token must be generated before the next can use it.

## Step 2. Score the prediction

Giving fish 51% or 99% might both get full credit under simple accuracy. Measure the distance still to go using the **negative log probability** assigned to the target $y$.

$$
\ell=-\ln p_y
$$

|Probability of the correct token|Loss|Interpretation|
|---|---:|---|
|99%|0.0101|Almost no adjustment needed|
|70%|0.3567|Some probability went elsewhere|
|25%|1.3863|Like four equally likely choices|
|1%|4.6052|The model nearly ruled out the original, incurring a large penalty|

**Confidence can amplify a mistake.** Set fish to 99%, leaving about 0.33% for each of the three alternatives. If the target is 肉 (meat), loss rises to about 5.70. High model probability cannot establish real-world truth.

:::note dropdown Why logs? What is cross-entropy?

Given a prefix, two consecutive tokens have joint probability equal to the product of conditional probabilities. Give fish probability 0.7 and the following period 0.9. The sequence gets 0.63. Negative logs turn this product into a sum of losses.

$$
-\ln(0.7\times0.9)=-\ln 0.7-\ln 0.9\approx 0.4620.
$$

For target distribution $q$ and prediction $p$, cross-entropy is $-\sum_i q_i\ln p_i$. With one labeled target, $q_y=1$ and all other entries are zero, yielding the formula above. Averaging over valid positions gives the mean loss often seen in training logs.

Natural logarithms measure loss in nats. Exponentiating mean loss $L$ gives perplexity $e^L$. If each step splits probability equally over four candidates including the target, perplexity is 4. Comparisons across vocabularies and corpora can mislead because tokenization changes what each question means.
:::

## Step 3. Convert scores to probabilities

The [preceding network](block.md) produces unnormalized scores called logits. Softmax converts them to probabilities. Scores $\ln 7,0,0,0$ exponentiate to $7,1,1,1$. Divide by 10 and the first candidate gets 70%.

$$
p_i=\frac{e^{z_i}}{\sum_j e^{z_j}},\qquad
\ell=\ln\left(\sum_j e^{z_j-m}\right)-(z_y-m),\quad m=\max_j z_j.
$$

Subtracting the maximum from all scores preserves probabilities and avoids exponentiating large positive numbers. Try `p` values 0.25 and 0.99 and compare the single question with the four-sentence average.

[[run:train]]

## One input can have four correct answers

Select 小. In [tiny GPT's](tiny.md) four sentences, ▸小 precedes cat, dog, rabbit and chicken once each. Without future context the model must assign the same distribution to all four questions.

|Cat probability|Each other animal|Mean loss|
|---:|---:|---:|
|25%|25%|1.3863|
|70%|10%|1.8161|
|99%|about 0.33%|about 4.2803|

The model learns **the distribution of corpus answers under the same conditions**. If you intend to write about a rabbit, adding context often helps more than demanding confidence.

:::note dropdown Edge cases in a complete training loop

1. Split by source and near-duplicate family before cutting windows for training, validation and test samples. Adjacent sliding windows overlap, so random window splits can leak answers.
2. Exclude padding from loss. Decide whether concatenated unrelated documents may attend across boundaries. A separator alone cannot block information flow.
3. Average over valid targets. For shards with different valid token counts, sum shard losses and divide by the total valid count. Skip all-padding batches.
4. After the forward pass clear old gradients, backpropagate and let the optimizer update parameters. For intentional gradient accumulation, clear only at the start of each group of microbatches.
5. Evaluate periodically on a fixed validation set without updating. If training loss falls while validation loss keeps rising, check overfitting and distribution differences. Reserve final testing until the approach is fixed.
:::

## Read the classic implementations

See how the output head produces logits in [OpenAI GPT-2](https://github.com/openai/gpt-2/blob/master/src/model.py). Search [llm.c's CPU training code](https://github.com/karpathy/llm.c/blob/master/train_gpt2.c) for `crossentropy_forward` and `crossentropy_softmax_backward` to compare the equations here and in the next chapter. They tell you how much was wrong and which way to adjust.

[Differentiate step by step](gradient.md) · [Scale training](scale.md) · [Generate from a learned distribution](generation.md)
