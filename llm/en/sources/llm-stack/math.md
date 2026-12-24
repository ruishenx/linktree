---
title: "Compare two signals with multiplication and addition"
nav: "Vectors and matrices"
order: 22
---

Make the diagram's two inputs equal. Row two should output exactly zero. **One row of weights can test how two numbers differ.** A matrix runs many such tests together.

## From a row of numbers to a table

A vector is an ordered sequence of numbers. Let $x=[1,0.5]$ be an input and $w=[1,2]$ give its multipliers. Summing corresponding products gives $1\times1+2\times0.5=2$. This is an inner product, often called a dot product. Change $w$ while fixing $x$ and you ask a different question.

Stack two weight rows to get two output components. They share the input but use different weights. The diagram shows one linear transformation. A model changes many such numbers to alter the final prediction.

[[run:math]]

:::note dropdown Track dimensions to avoid transposing by mistake

Our tiny GPT stores weights by output row. With input width $d$ and output width $m$, $W$ has shape $m\times d$ and a single column vector gives $y=Wx$. Stack $T$ inputs into $X$ of shape $T\times d$ and write $Y=XW^\top$, with shape $T\times m$. The multiply-adds are identical.

Each position needs about $md$ multiplications and $m(d-1)$ additions. Batching preserves the definition of the answer and lets hardware process many rows together.
:::

**Counterexample.** A larger dot product need not mean closer directions. The dot product of $(1,0)$ with $(10,10)$ exceeds its dot product with itself. To compare directions alone, divide by both lengths. A zero vector has no direction. [Attention's](attention.md) scaled dot product skips this normalization.

See [PyTorch Linear definitions and shapes](https://docs.pytorch.org/docs/stable/generated/torch.nn.Linear.html) and [Dive into Deep Learning on linear algebra](https://zh.d2l.ai/chapter_preliminaries/linear-algebra.html).
