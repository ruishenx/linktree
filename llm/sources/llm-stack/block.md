---
title: 05　搭起一层 Transformer，再把它叠起来
nav: 05　Transformer 层
order: 50
---

假设每个人手里有一张纸条。第一步互相参考，第二步各自加工，两次都把新的结果写回自己的纸条。**注意力负责在不同位置之间传信息，前馈网络负责在同一位置组合特征。** 每张纸条都是一排数字。

## 一层里有两条旁路

上图让输入为 $[1,-1]$。注意力带回 $[0.5,0.5]$，相加得到 $[1.5,-0.5]$。再让极简前馈网络把负数截到零，得到 $[1.5,0]$。第二次相加得到 $[3,-0.5]$。试着关闭一条分支，检查原输入是否还有路能传下去。

|步骤|每次读什么|每次写什么|
|---|---|---|
|归一化|同一位置各分量|尺度更稳定的向量|
|因果自注意力|当前及更早位置的表示|从前文汇入的信息|
|残差相加|原输入与分支输出|保留两条路径的同宽向量|
|前馈网络 MLP|每个位置自己的向量|非线性组合后的特征|
|再次相加|已有表示与 MLP 输出|交给下一层的输入|

## 为什么不只做很多次矩阵乘法

连续做两个没有非线性的线性变换，结果仍能合并成一次线性变换。中间插入 `ReLU(x)=max(0,x)` 后，不同输入会激活不同分量。下例先把二维向量映到三维，再回到二维。修改其中一个权重，看哪些输出同时改变。

[[run:block]]

:::note dropdown 从示意图走到小 GPT 源码

本书用前置归一化。对整段输入 $X$，一层可写作

$$U=X+\operatorname{Attn}(\operatorname{RMSNorm}(X)),$$
$$Y=U+\operatorname{MLP}(\operatorname{RMSNorm}(U)).$$

RMSNorm 先求向量分量的平方均值，加很小的 $\epsilon$，开根号作为除数，再逐维乘可学习的缩放参数。与 LayerNorm 不同，这一步不先减均值。归一化并不会把整排数变成概率。

本书小模型单头宽度为 12。Q、K、V 和输出投影共有 $4\times12^2=576$ 个参数。前馈层从 12 到 24 再回 12，共 $2\times12\times24=576$ 个。再加这一层的两组归一化缩放，合计 1,176 个。不同层可以同形而不共享参数。最后再归一化、映到词表维度，才有下一词元的分数。
:::

**历史上的差别。** [原始 Transformer](https://arxiv.org/abs/1706.03762) 是编码器与解码器配合的翻译架构。这里选取仅解码器、因果自注意力的语言模型路线。原论文的正弦位置编码、归一化位置及激活函数不等于所有后续实现。可以沿 [RMSNorm 论文](https://arxiv.org/abs/1910.07467)、[nanoGPT 的 Block](https://github.com/karpathy/nanoGPT/blob/master/model.py)、[OpenAI gpt-oss 的实现](https://github.com/openai/gpt-oss/blob/main/gpt_oss/torch/model.py) 逐行比较。

[亲手训练一层](tiny.md) · [可视化阅读 Transformer Explainer](https://poloclub.github.io/transformer-explainer/)
