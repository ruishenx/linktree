---
title: 画图时，究竟谁在工作
nav: 画图时谁在工作
order: 103
---

用户要“左柱高 80，右柱高 30”。如果这是数据图，最容易核验的方法是先生成两个数，再由程序画矩形。若要一幅自由构图的插画，可以请图像模型生成。看见聊天窗口里有图，还得再查一步才能分清路径。

## 三条路径，共用一个验收问题

|路径|看哪份记录|可以做什么检查|
|---|---|---|
|原生出图|支持图像输出的模型接口和返回内容|同一模型是否接受文字、原图和后续修改请求|
|调用独立模型|工具调用类型、请求参数、状态和图像返回值|禁用外部图像工具后，是否只剩提示词或失败记录|
|输出代码后渲染|生成的 SVG、绘图指令或数据表|读取数值，检查横纵轴、单位、缩放与像素位置|

[OpenAI 介绍的 4o 原生图像生成](https://openai.com/index/introducing-4o-image-generation/)和 [Google Gemini 原生生成示例](https://ai.google.dev/gemini-api/docs/image-generation)都说明可以把图像作为输出。另一条可见路径是 [OpenAI Responses 的图像生成工具](https://developers.openai.com/api/docs/guides/tools-image-generation)，可检查 `image_generation_call` 里的结果。原生接口背后可能还包含编码器、解码器等多个模块。看不到工具日志时，不能据此断言只有一个网络。

如果输出的是下面两条文字指令，真正把几何图形显示出来的是[浏览器 SVG 渲染器](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/rect)。两柱的底边都在 $y=100$，顶点分别位于 20 和 70。

```xml
<svg viewBox="0 0 120 100">
  <rect x="10" y="20" width="40" height="80" fill="#2860cb"/>
  <rect x="70" y="70" width="40" height="30" fill="#2860cb"/>
</svg>
```

## 生成模型怎样把文字变成画面

先分清两个训练目标。[CLIP](https://arxiv.org/abs/2103.00020)让“左边的蓝色柱较高”和匹配图像的表示更接近。给它一组图，可以比较哪张更相符。若要从空白开始造图，还要学会如何从条件产生图像。

- **自回归生成。** [早期 DALL·E](https://arxiv.org/abs/2102.12092)把图像压成一串离散编码，再根据文字和已有图像编码逐个预测后续编码。序列完成后解码成图像。可对照[文本采样](generation.md)。
- **扩散生成。** 从带噪的表示出发，模型反复估计应去掉的噪声。一轮可以同时更新画面中的许多位置。[潜空间扩散](https://arxiv.org/abs/2112.10752)先在压缩表示上做这件事，再解码成像素。条件可经交叉注意力进入去噪网络。
- **接口和算法是两个问题。** 无论原生输出还是外部调用，背后的生成器都可能采用不同算法。这里讲公开的经典实现，不据此猜测某款闭源模型的内部结构。

:::note dropdown 从训练公式追到四步去噪

用 $x_0$ 表示干净图像或压缩表示，$a_t$ 表示累计保留信号的比例，$\epsilon$ 为标准高斯噪声。经典噪声预测训练的做法是抽一张图、一个时刻和一份噪声，人工合成输入。

$$
x_t=\sqrt{a_t}\,x_0+\sqrt{1-a_t}\,\epsilon,\qquad
L=\mathbb E\left[\|\epsilon-\epsilon_\theta(x_t,t,c)\|^2\right].
$$

其中 $c$ 可以由文本编码器给出。已知预测的噪声 $\hat\epsilon$，便能反推干净信号 $\hat x_0$。确定性 [DDIM](https://arxiv.org/abs/2010.02502) 的一种写法是在下一步使用更大的保留比例 $b>a_t$，组合相同的两项估计。

$$
\hat x_0=\frac{x_t-\sqrt{1-a_t}\,\hat\epsilon}{\sqrt{a_t}},\qquad
x_{\mathrm{next}}=\sqrt b\,\hat x_0+\sqrt{1-b}\,\hat\epsilon.
$$

上图只有两种干净图案。把“左高”记为 $+1$，“右高”记为 $-1$。假设文字给出的左高概率是 $p$。在两个候选各自的高斯分布下，根据贝叶斯公式计算后验对数几率。

$$
\ell=\log\frac p{1-p}+\frac{2\sqrt{a_t}\,x_t}{1-a_t},\qquad
\hat x_0=\tanh(\ell/2).
$$

因为只有两种候选，可以直接算出条件均值，不用训练神经网络。把上一组等式反过来求 $\hat\epsilon$，再更新状态。演示采用四个确定性步长，最后根据符号选柱高方向。它演示采样更新和条件的作用，不复现商业模型，也不保证四步就能精确采出理论分布。

查[原始 DDPM 论文](https://arxiv.org/abs/2006.11239)和 [OpenAI 采样代码](https://github.com/openai/guided-diffusion/blob/main/guided_diffusion/gaussian_diffusion.py)中的 `q_sample`、`p_mean_variance`、`ddim_sample`，再看 [CompVis 潜空间扩散实现](https://github.com/CompVis/latent-diffusion)。辨认哪一步提供文本特征，哪一步更新图像状态，哪一步解码。
:::

[[run:denoise]]

把条件保持在 80%，把起点从 −0.2 改成 −2。第二次结果左右颠倒了。**文字给出了偏好，程序才能把“左高 80，右高 30”当作硬约束逐项验证。** 要求数量、坐标或金额精确时，优先使用数据驱动的绘图流程。若必须用生成图，再独立核对关键数字。

[回多模态分工](multi.md) · [追踪一次工具调用](tools.md)
