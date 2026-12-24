---
title: "07 From a row of scores to a passage"
nav: "07 Generation and sampling"
order: 70
---

The model scores candidate tokens. A decoder chooses one and appends it to the input. The loop ends at an end marker, stop condition or budget limit. **Streaming sends completed fragments to the interface as soon as possible.**

## Sample by hand

The diagram uses illustrative probabilities 70%, 20%, 7% and 3%, independent of tiny GPT's measured output. Move random number $u$ to 0.76. It falls in the second interval $[0.7,0.9)$, selecting meat. Keep $u$ fixed and lower temperature.

|Control|Effect|Extreme case|
|---|---|---|
|Temperature $T$|Divide scores by positive $T$ before softmax|Near zero favors the maximum. For greedy selection take the maximum directly without dividing by zero|
|Top-k|Keep the k highest scores|k of 1 keeps only the favorite|
|Top-p|Accumulate probability in descending order until reaching the threshold|At 0.70 with initial settings, the first candidate suffices|
|Random number $u$|Chooses the interval this time|A fixed distribution can produce different picks|

[[run:generation]]

## Choosing when there is no single answer

Keep alternatives when writing three distinct titles. For order IDs, verify against the original, constrain the format and allow missing values when evidence is absent. Lower temperature reduces some variation but can make an incorrect top choice more consistent. Inference engines, versions and parallel execution can also produce differences.

:::note dropdown Reproducible sampling from logits

For scores $z_i$, let $m=\max_i z_i$. Then

$$p_i=\frac{\exp((z_i-m)/T)}{\sum_j\exp((z_j-m)/T)}.$$

Here we apply temperature, take Top-k, renormalize and select the shortest ranked prefix with cumulative mass at least p. Set p to 0.75 and k to 2. The favorite now gets $0.7/0.9\approx0.778$, enough on its own. The order can change the retained set. Services may differ in order, tie-breaking and minimum candidate count.

Greedy selection can miss the likeliest complete sequence. Suppose A starts at 0.6 and B at 0.4. If the best next step following A is 0.5 and following B is 0.9, the best two-step sequence via B gets 0.36, beating 0.30 via A.
:::

[Nucleus sampling paper](https://arxiv.org/abs/1904.09751) · [Transformers sampling code](https://github.com/huggingface/transformers/blob/main/src/transformers/generation/logits_process.py) · [Generate with tiny GPT](tiny.md)
