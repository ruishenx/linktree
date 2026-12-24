---
title: "05 Build a Transformer layer and stack copies"
nav: "05 Transformer layers"
order: 50
---

Imagine everyone holding a note. First they consult one another, then each processes their own information. After each step they add the result to their note. **Attention moves information between positions. The feed-forward network combines features within a position.** Each note is a row of numbers.

## Two paths around the operations

Start with $[1,-1]$. Attention returns $[0.5,0.5]$, giving $[1.5,-0.5]$ after addition. A minimal feed-forward network clips negatives to zero, producing $[1.5,0]$. Add again to get $[3,-0.5]$. Disable a branch and check whether the original input still has a way through.

|Step|Reads|Writes|
|---|---|---|
|Normalization|Components at one position|A vector with more stable scale|
|Causal self-attention|Current and earlier representations|Information gathered from context|
|Residual addition|Original input and branch output|A same-width vector retaining both paths|
|Feed-forward MLP|Each position's own vector|Nonlinear feature combinations|
|Second addition|Current representation and MLP output|Input to the next layer|

## Why repeated matrix multiplication alone falls short

Two linear maps without a nonlinearity combine into one linear map. Inserting `ReLU(x)=max(0,x)` lets different inputs activate different components. This example maps two dimensions to three and back. Change one weight and see which outputs change together.

[[run:block]]

:::note dropdown From diagram to tiny GPT source

We use pre-normalization. For an input sequence $X$, one layer is

$$U=X+\operatorname{Attn}(\operatorname{RMSNorm}(X)),$$
$$Y=U+\operatorname{MLP}(\operatorname{RMSNorm}(U)).$$

RMSNorm divides each component by the square root of the mean squared components plus a small $\epsilon$, then applies learned per-dimension scales. LayerNorm also subtracts the mean first. Normalization here does not produce probabilities.

Our small model has a single head of width 12. Q, K, V and output projections have $4\times12^2=576$ parameters. The feed-forward network goes from 12 to 24 and back for $2\times12\times24=576$ more. Two sets of normalization scales bring the layer total to 1,176. Layers can share shape while using distinct parameters. Final normalization and a vocabulary projection produce next-token scores.
:::

**Historical context.** The [original Transformer](https://arxiv.org/abs/1706.03762) paired an encoder and decoder for translation. We follow the decoder-only language modeling route with causal self-attention. Later implementations vary in positional encoding, normalization placement and activation functions. Compare the [RMSNorm paper](https://arxiv.org/abs/1910.07467), [nanoGPT's Block](https://github.com/karpathy/nanoGPT/blob/master/model.py) and [OpenAI's gpt-oss implementation](https://github.com/openai/gpt-oss/blob/main/gpt_oss/torch/model.py) line by line.

[Train one layer yourself](tiny.md) · [Explore Transformer Explainer](https://poloclub.github.io/transformer-explainer/)
