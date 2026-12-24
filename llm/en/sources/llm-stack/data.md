---
title: "01 Turn a line of text into prediction problems"
nav: "01 Corpus and objective"
order: 10
---

Give a computer that knows addition and multiplication four sentences. A kitten likes fish. A puppy likes meat. A bunny likes grass. A chick likes rice. Hide “fish” and you can guess it from common sense. **The computer first needs a definition of a correct guess.**

## Where answers come from

The example uses Chinese so each symbol fits one cell. Copy the original, then shift the copy left one position. Yellow marks the last known character and green marks the target. Vary the visible length from zero to five.

- `▸` is an artificial start marker. The first target is 小 (little).
- After 小, the four continuations all differ. Even an ideal learner cannot tell which sentence we sampled.
- After 小猫爱吃 (the kitten likes to eat), the corpus always gives 鱼 (fish). Replace 小猫 (kitten) with 小兔 (bunny) and the answer becomes 草 (grass).

In **self-supervised learning**, the original provides the answers. Training can process many labeled positions together. For new text, future answers are missing, so append each selected fragment to the input.

[[run:data]]

## Design a test the model can fail

Replace 猫 (cat) with 狗 (dog), holding everything else constant. Does the prediction change? Now try 大猫爱吃 (the big cat likes to eat). If 大 (big) is outside the vocabulary, encoding fails first. Investigate context and training data when encoding succeeds but the answer is wrong. This sequence helps diagnose the cause before blaming intelligence.

:::note dropdown Definition and array shapes

Split the sentence into $x_1,\ldots,x_T$ with start marker $x_0$. The chain rule gives

$$P(x_1,\ldots,x_T\mid x_0)=\prod_{t=1}^{T} P(x_t\mid x_0,\ldots,x_{t-1}).$$

The factorization requires no neural network. We approximate the conditional distributions with shared parameters. For $B$ sentences with $T$ targets each, inputs and targets are integer matrices of shape $B\times T$. Output scores have shape $B\times T\times V$, where $V$ is vocabulary size. Here the three shapes are $4\times6$, $4\times6$ and $4\times6\times13$. A [causal mask](attention.md) keeps future answers hidden.
:::

## Why useful patterns can emerge

For code completion it helps to track paired brackets. For pronouns it helps to remember who appeared earlier. Many sentences share parameters, so patterns that reduce errors across tasks may persist. A sentence can sound exactly like the corpus while describing an event that never happened. The objective directly rewards corpus prediction.

Build a [counting baseline](bigram.md) and then [train all 1,536 parameters](tiny.md). The [GPT-3 paper](https://arxiv.org/abs/2005.14165) shows how scaling this objective supports learning from prompt examples. Find the shifted slices in `get_batch` in [nanoGPT's training loop](https://github.com/karpathy/nanoGPT/blob/master/train.py).
