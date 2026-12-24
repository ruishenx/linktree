---
title: "How RoPE gives attention relative position"
nav: "Position and RoPE"
order: 31
---

“Cat chases dog” and “dog chases cat” contain the same words. The pursuit changes direction. We need to **include distance and direction when comparing positions**. Shift both positions together. Both lines move, yet their angle and dot product stay fixed. Now change their separation.

## Rotate one vector first

Rotate coordinates $(x,y)$ counterclockwise by $\theta$ to obtain $(x\cos\theta-y\sin\theta,\ x\sin\theta+y\cos\theta)$. With 30° per step, two initially identical unit vectors at positions 1 and 3 differ by 60° and have a dot product of 0.5. Positions 4 and 6 give the same result.

[[run:position]]

:::note dropdown Rotary position embeddings in one equation

Let $R$ be a rotation matrix. Rotate query $q$ at position $m$ and key $k$ at position $n$, with angular frequency $\omega$ per step. Transposing a rotation reverses it, giving

$$(R(m\omega)q)^\top R(n\omega)k=q^\top R((n-m)\omega)k.$$

This describes how position enters the dot product. Real $q,k$ depend on context, so changing content changes scores. Implementations pair channels and use different frequencies per pair. The diagram starts with parallel vectors, making the cosine symmetric for positive and negative distances. Nonparallel $q,k$ can also introduce a signed sine term.
:::

**Limit.** A longer configured input window cannot guarantee accurate retrieval of distant evidence. Test the same clue at the beginning, middle and end. See [RoFormer](https://arxiv.org/abs/2104.09864), [Llama's implementation](https://github.com/huggingface/transformers/blob/main/src/transformers/models/llama/modeling_llama.py) and [Lost in the Middle](https://arxiv.org/abs/2307.03172).
