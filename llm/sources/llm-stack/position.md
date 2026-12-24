---
title: RoPE 怎样让注意力读出相对位置
nav: 位置与 RoPE
order: 31
---

“猫追狗”和“狗追猫”包含相同的字，谁在追谁却不同。这里要解决的是**如何在比较两个位置时带上距离和方向**。拖动“共同平移”，两条线都在动，夹角和点积不变。再拖动“相隔位置”。

## 先把一个向量转过角度

把二维坐标 $(x,y)$ 逆时针转 $\theta$，新坐标是 $(x\cos\theta-y\sin\theta,\ x\sin\theta+y\cos\theta)$。设每步转 30°，位置 1 和 3 的两个相同单位向量相差 60°，点积是 0.5。换成位置 4 和 6，答案相同。

[[run:position]]

:::note dropdown 用一行式子看懂旋转位置嵌入

记旋转矩阵为 $R$。在位置 $m$ 旋转查询 $q$，在位置 $n$ 旋转键 $k$，每步角频率为 $\omega$。利用旋转的转置恰为反向旋转，有

$$(R(m\omega)q)^\top R(n\omega)k=q^\top R((n-m)\omega)k.$$

这只是位置进入点积的方式。真实的 $q,k$ 由上下文计算，内容一变，分数也会变。真实实现将通道配对，对不同对使用不同频率。上图刻意取同方向的初始向量，所以余弦对正负距离对称。非平行的 $q,k$ 还会出现带符号的正弦项。
:::

**边界。** 改配置使模型能接受更长输入，不保证它能准确找出远处证据。要做位置对照，把完全同一条线索放在开头、中间和末尾验证。参考 [RoFormer](https://arxiv.org/abs/2104.09864)、[Llama 的实现](https://github.com/huggingface/transformers/blob/main/src/transformers/models/llama/modeling_llama.py)和 [Lost in the Middle](https://arxiv.org/abs/2307.03172)。
