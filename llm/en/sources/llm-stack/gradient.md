---
title: "How gradients reach the earliest weights"
nav: "Backpropagation and Adam"
order: 61
---

**A gradient tells you which way loss moves when a weight increases slightly.** Select fish, start at weight 0 with learning rate 0.25 and update once. The weight rises to 0.25 and fish probability climbs from 50% to about 62.2%. Choose meat to reverse the direction.

## One weight, three multiplications

Keep two candidates, labeling fish 1 and meat 0. Compress context into a fixed feature $x=2$. Weight $w$ determines its influence.

|Quantity|Formula|Initial value|
|---|---|---:|
|Score|$z=wx$|0|
|Probability of fish|$p=1/(1+e^{-z})$|0.5|
|Loss when fish is correct|$L=-\ln p$|0.6931|

Now go backward. **At each operation multiply by its derivative with respect to its input.** The derivative measures how much output changes for a small input change.

1. Loss to probability. $dL/dp=-1/p=-2$.
2. Probability to score. $dp/dz=p(1-p)=0.25$. Thus $dL/dz=-2\times0.25=-0.5$.
3. Score to weight. $dz/dw=x=2$. Thus $dL/dw=-0.5\times2=-1$.

Ordinary gradient descent subtracts the gradient times learning rate $\eta$ from the current weight.

$$
w_{\text{new}}=w-\eta\frac{dL}{dw}=0-0.25\times(-1)=0.25.
$$

This is a local direction on the loss curve. A long step can reach a region where the direction has changed. One update cannot guarantee improvement on the next batch.

## Check the arithmetic

Nudge $w$ by $h$ in either direction and compare the losses. If $h$ is small enough and the curve smooth nearby, the difference divided by $2h$ should approximate the derivative. This code checks every step. Try reversing the sign of `g` and run again.

[[run:gradient]]

Numerical differences help catch bugs. Checking $P$ independent parameters separately takes $2P$ forward passes. Training uses backpropagation to share intermediate results. The packaged [tiny GPT](tiny.md) test checks all 1,536 parameters individually.

:::note dropdown Why softmax with cross-entropy gives p − y

Let $c$ be the correct class. For one position's logits $z$, cross-entropy is

$$
L=\ln\sum_j e^{z_j}-z_c.
$$

The first term's partial derivative with respect to $z_i$ is $p_i$. The second contributes $-1$ only when $i=c$. With a one-hot target $y$, this gives $\partial L/\partial z_i=p_i-y_i$. If fish is correct and gets probability 0.7, its gradient is $-0.3$. Other candidates' positive gradients sum to 0.3.

Fixing meat's score at 0 and fish's at $z$ gives the diagram's sigmoid and $(p-y)x$. Averaging across positions adds the factor $1/(\text{valid position count})$.
:::

:::note dropdown Backpropagating through matrices, branches and attention

Write $g_a$ for the final loss gradient with respect to $a$. Each operation passes incoming gradients to its inputs. Process dependencies in reverse order and wait for all downstream contributions before propagating an input's gradient further.

|Forward operation|Backward rule|
|---|---|
|$u=Wx$|$g_x=W^\top g_u$, $g_W=g_u x^\top$|
|$u=a+b$|Both inputs receive $g_u$|
|$u=x+f(x)$|Add the direct $g_u$ to the gradient through $f$|
|$u_i=\max(0,x_i)$|Pass the gradient for positive values, zero for negative values. Here we choose zero at the origin|
|$x=E[k]$|Add $g_x$ only to row $k$ of the vocabulary matrix. Accumulate repeated characters|

For an attention row, let $a=\operatorname{softmax}(s)$ and $u=\sum_j a_jv_j$. Backpropagate through the weighted sum, then softmax.

$$
g_{v_j}=a_jg_u,\qquad
g_{a_j}=g_u^\top v_j,\qquad
g_{s_j}=a_j\left(g_{a_j}-\sum_i a_i g_{a_i}\right).
$$

If $s_j=q^\top k_j/\sqrt d$, the query gradient is $\sum_j g_{s_j}k_j/\sqrt d$. Each key receives $g_{s_j}q/\sqrt d$ from this row. Multiple queries can share keys and values, so sum their contributions across query rows. Find `dQ`, `dK` and `dV` in the [full implementation](tiny.md) to compare line by line.
:::

## What else does Adam remember?

Switch to Adam. The first step almost matches ordinary gradient descent because the initial gradient happens to be $-1$. Compare several more steps. Adam keeps two extra histories per parameter, tracking recent average gradient direction and squared magnitude. For persistently large gradients, dividing by the root mean square reduces relative step size.

:::note dropdown Moments and initial bias correction

Let $m_0=v_0=0$ and the current gradient be $g_t$. Here $\beta_1=0.9,\ \beta_2=0.999$.

$$
m_t=\beta_1 m_{t-1}+(1-\beta_1)g_t,\quad
v_t=\beta_2 v_{t-1}+(1-\beta_2)g_t^2.
$$

Zero initialization biases early estimates downward. Divide by accumulated effective weights.

$$
\hat m_t=\frac{m_t}{1-\beta_1^t},\quad
\hat v_t=\frac{v_t}{1-\beta_2^t},\quad
w_t=w_{t-1}-\eta\frac{\hat m_t}{\sqrt{\hat v_t}+10^{-8}}.
$$

Set the initial weight to 1 and keep fish as the target. Ordinary gradient descent moves about 0.0596 on step one, Adam about 0.25. These examples illustrate update rules without establishing universal superiority.
:::

## Reading order

[Classic backpropagation work](https://www.nature.com/articles/323533a0) → [micrograd's scalar graph](https://github.com/karpathy/micrograd/blob/master/micrograd/engine.py) → [Algorithm 1 in the Adam paper](https://arxiv.org/pdf/1412.6980) → [Manual backpropagation in single-head GPT](tiny.md).

[Back to training](train.md) · [Estimate the compute budget](scale.md)
