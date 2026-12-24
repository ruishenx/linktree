---
title: "Who actually draws the image?"
nav: "Who draws it?"
order: 103
---

A user asks for “left bar 80 high, right bar 30.” For a data chart, the simplest checkable method outputs two numbers and lets a program draw rectangles. A free-form illustration can use an image model. A picture in chat leaves the implementation open.

## Three routes, one verification question

|Route|Record to inspect|Possible check|
|---|---|---|
|Native image output|Image-capable model interface and returned content|Can one model accept text, original image and follow-up edits?|
|Separate model call|Tool call type, arguments, status and returned image|Does disabling the external image tool leave only a prompt or failure record?|
|Render generated code|SVG, drawing instructions or data table|Read values and check axes, units, scale and pixel positions|

[OpenAI's native 4o image generation](https://openai.com/index/introducing-4o-image-generation/) and [Google Gemini native generation examples](https://ai.google.dev/gemini-api/docs/image-generation) demonstrate image output. Another visible route is the [OpenAI Responses image generation tool](https://developers.openai.com/api/docs/guides/tools-image-generation), where you can inspect `image_generation_call` results. Native interfaces may hide multiple modules such as encoders and decoders. Missing tool logs cannot establish a single network.

If the output is the following two drawing instructions, the [browser SVG renderer](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/rect) displays the geometry. Both bars end at $y=100$ and their tops are at 20 and 70.

```xml
<svg viewBox="0 0 120 100">
  <rect x="10" y="20" width="40" height="80" fill="#2860cb"/>
  <rect x="70" y="70" width="40" height="30" fill="#2860cb"/>
</svg>
```

## How text becomes an image

Distinguish two objectives. [CLIP](https://arxiv.org/abs/2103.00020) brings “the blue bar on the left is taller” closer to matching image representations. Given candidate images it can compare matches. Creating a new image requires learning how to generate from conditions.

- **Autoregressive generation.** [Early DALL·E](https://arxiv.org/abs/2102.12092) compressed images into discrete codes and predicted successive codes from text and existing image codes. Decode the completed sequence into an image. Compare [text sampling](generation.md).
- **Diffusion generation.** Starting with a noisy representation, a model repeatedly estimates noise to remove. Each round can update many locations simultaneously. [Latent diffusion](https://arxiv.org/abs/2112.10752) does this in compressed space before decoding pixels. Cross-attention can inject conditions into the denoising network.
- **Interface and algorithm are separate questions.** Native and external generators may use different algorithms. These public classic implementations give no basis for inferring a specific closed model's internals.

:::note dropdown From training equations to four denoising steps

Let $x_0$ be a clean image or compressed representation, $a_t$ the cumulative retained signal fraction and $\epsilon$ standard Gaussian noise. Classic noise prediction training samples an image, a time and noise, then synthesizes the input.

$$
x_t=\sqrt{a_t}\,x_0+\sqrt{1-a_t}\,\epsilon,\qquad
L=\mathbb E\left[\|\epsilon-\epsilon_\theta(x_t,t,c)\|^2\right].
$$

A text encoder may supply $c$. Predicted noise $\hat\epsilon$ lets us recover an estimate $\hat x_0$. One deterministic [DDIM](https://arxiv.org/abs/2010.02502) formulation uses a larger retained fraction $b>a_t$ next and recombines these same estimates.

$$
\hat x_0=\frac{x_t-\sqrt{1-a_t}\,\hat\epsilon}{\sqrt{a_t}},\qquad
x_{\mathrm{next}}=\sqrt b\,\hat x_0+\sqrt{1-b}\,\hat\epsilon.
$$

The diagram has two clean patterns, left higher as $+1$ and right higher as $-1$. Suppose text assigns probability $p$ to left higher. Use Bayes' rule under both Gaussian candidates to obtain posterior log odds.

$$
\ell=\log\frac p{1-p}+\frac{2\sqrt{a_t}\,x_t}{1-a_t},\qquad
\hat x_0=\tanh(\ell/2).
$$

With only two candidates we can compute the conditional mean directly without training a neural network. Invert the preceding equations to obtain $\hat\epsilon$, then update the state. The demonstration uses four deterministic steps and chooses bar orientation by final sign. It illustrates sampling updates and conditioning without reproducing commercial models or guaranteeing exact sampling in four steps.

Check the [original DDPM paper](https://arxiv.org/abs/2006.11239), then `q_sample`, `p_mean_variance` and `ddim_sample` in [OpenAI's sampling code](https://github.com/openai/guided-diffusion/blob/main/guided_diffusion/gaussian_diffusion.py) and the [CompVis latent diffusion implementation](https://github.com/CompVis/latent-diffusion). Locate the text features, image state updates and decoding.
:::

[[run:denoise]]

Keep conditioning at 80% and change the starting point from −0.2 to −2. The second result reverses the bars. **Text expresses a preference. A program can check “left 80, right 30” as hard constraints.** Prefer data-driven plotting for exact counts, coordinates and amounts. Independently verify critical numbers in generated illustrations.

[Back to multimodal roles](multi.md) · [Trace a tool call](tools.md)
