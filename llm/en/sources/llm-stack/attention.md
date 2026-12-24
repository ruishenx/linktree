---
title: "04 Attention lets “eat” find the earlier “cat”"
nav: "04 Attention"
order: 40
---

小猫爱吃 (the kitten likes eating) and 小兔爱吃 (the bunny likes eating) share their last two characters. Seeing only 吃 (eat) makes choosing food difficult. Let that position **retrieve some information from earlier text**.

## Read one matrix row at a time

Select 吃 and examine the bottom row. Each cell asks how much weight to give the corresponding source column. Switch to 爱 (like). It cannot yet read 吃, so cells on the right are masked.

|Symbol|Question|Example|
|---|---|---|
|Query Q|What clue does this position seek?|Query for “eat” $[2,0]$|
|Key K|What matching clue does each position offer?|Key for 猫 (cat) $[2,0]$|
|Value V|What content comes back after a match?|Sample value 1 from “cat”|

Three different linear maps produce these vectors. We specify values by hand for verification. They contain no built-in rules of Chinese grammar.

## Compute one row and intervene

1. **Match.** Dot the query with each key to get $[0,4,0,1]$. Divide by $\sqrt 2$ to keep scores from spreading too far as dimensionality grows.
2. **Weight.** Exponentiate visible scores and divide by the sum of exponentials. This is softmax. Subtracting the maximum first preserves ratios and reduces overflow risk.
3. **Read.** Multiply those weights by $[0,1,0.2,0.1]$ respectively and sum. Mask the cat and compare. The remaining weights redistribute, so simply subtracting the original cat contribution would give the wrong result.

[[run:attention]]

:::note dropdown From one row to an entire attention head

The input has shape $T\times d$. After projection, $Q,K$ each have shape $T\times d_k$ and $V$ has shape $T\times d_v$. Row $i$ gives the query position and column $j$ the source. Set $M_{ij}=0$ for $j\le i$ and negative infinity otherwise.

$$Y=\operatorname{softmax}_{\text{row}}\left(\frac{QK^\top}{\sqrt{d_k}}+M\right)V.$$

Each row needs at least one visible position. Setting masked scores to zero before softmax fails because $\exp(0)=1$. Multiple heads use independent projections, concatenate features and apply an output map. Naive attention costs about $O(T^2d)$ operations. Explicit attention weights require $O(T^2)$ space per head.
:::

**Attention weights and answer probabilities differ.** Intervening on one edge might barely change the answer. Other heads, residual paths and layers also carry information. Use repeated masking and replacement controls. [Tiny GPT](tiny.md) lets you try the same experiment with learned weights.

[Original Transformer, section 3.2](https://arxiv.org/abs/1706.03762) · [PyTorch reference definition](https://docs.pytorch.org/docs/stable/generated/torch.nn.functional.scaled_dot_product_attention.html) · [Counterexamples for interpretability](https://arxiv.org/abs/1902.10186)
