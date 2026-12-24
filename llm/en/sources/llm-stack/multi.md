---
title: "09 Connect images, sound and actions"
nav: "09 Multimodality"
order: 90
---

**“Look at the menu and read the first line aloud” has several implementations.** Check the main model's input tensors and outputs, then look for independent services in call logs.

|Implementation|What reaches the main model|Common confusion|
|---|---|---|
|Recognize before generating|Text and layout extracted by OCR|Without color, later stages cannot verify “red specials”|
|Vision encoder connected to language model|Projected patch features entering the language backbone|A distinct module need not make a remote tool request|
|Joint multimodal training|One system receives different modalities and responds according to its training objectives|Image input need not imply image output|
|External call|Main model outputs a structured request. A program sends the image to a separate model or tool|The request, generated file and final display are three separate results|

## How images and words recognize each other

Take a cup image, a bottle image and corresponding captions. Train image and text encoders together to bring correctly paired vectors closer. You can then search images with text. This is central to the [CLIP paper](https://arxiv.org/abs/2103.00020). The two sides **can use different input encodings**.

Normalize image vectors $u_i$ and text vectors $v_j$ by their lengths. Dot products measure similarity. Temperature $\tau>0$ controls sharpness. Compare two captions per image.

$$
s_{ij}=\frac{u_i^\top v_j}{\tau},\qquad
p(j\mid i)=\frac{\exp s_{ij}}{\sum_k\exp s_{ik}}.
$$

Take image vector $(1,0)$, captions $(0.8,0.6)$ and $(0,1)$, and $\tau=0.5$. Scores are 1.6 and 0. The first caption gets probability about 0.832. Lower temperatures increase apparent confidence, including confidence in wrong choices when labels are mismatched.

[[run:pairmatch]]

:::note dropdown From two images to a training batch

A batch of $B$ pairs gives two $B\times d$ matrices $U,V$. Similarity matrix $S=UV^\top/\tau$ has shape $B\times B$. Correctly ordered pairs put targets on the diagonal. Row-wise cross-entropy retrieves text from images and column-wise cross-entropy retrieves images from text. CLIP uses both directions. The code computes only the first.

If two images are both labeled “cup,” other columns may also contain correct text. Treating every off-diagonal entry as negative introduces noise. Set both text vectors equal to obtain two probabilities of 0.5. Lowering temperature cannot separate them.

Compare `encode_image`, `encode_text` and the normalized similarity matrix in [OpenAI's CLIP code](https://github.com/openai/CLIP). A retrieval model can select a candidate caption. This objective alone does not teach free-form long descriptions.
:::

## Pass visual evidence to a completion model

A vision encoder produces $P$ patch vectors of width $d_v$. The text model expects $d_l$ numbers per position. A simple $d_v\times d_l$ connector matrix matches widths before concatenation with text representations.

Take four patches of three numbers each, text width eight and a five-token question. Multiply $4\times3$ by $3\times8$ to get $4\times8$. Append $5\times8$ along the sequence axis to obtain $9\times8$. **Matching dimensions only makes the program runnable.** The connector must learn meaning from image-text pairs. Visual question answering then teaches the model to use those features.

:::tip dropdown Locate the connector in code

- Compare the [LLaVA paper](https://arxiv.org/abs/2304.08485) with its [public implementation](https://github.com/haotian-liu/LLaVA/blob/main/llava/model/llava_arch.py). Find `encode_images`, `mm_projector` and `prepare_inputs_labels_for_multimodal` for extraction, projection and insertion. Track ignored labels. Input patches can participate in attention without each becoming a text prediction target.
- [BLIP‑2](https://arxiv.org/abs/2301.12597) learns queries that select visual features, training a bridge between frozen vision and language models. Fixed query counts bound backbone input length but may lose detail.
- These implementations are available for study. Image support alone cannot identify a commercial product's internal architecture.
:::

## What three vendors' publications establish

|Source|Verifiable fact|Unsupported inference|
|---|---|---|
|[OpenAI's GPT‑4o introduction](https://openai.com/index/hello-gpt-4o/)|An older voice pipeline chained transcription, text and synthesis. GPT‑4o disclosed end-to-end training across text, vision and audio|Every later product tool lives in that network|
|[Google Gemini technical report](https://arxiv.org/abs/2312.11805) and [native image generation examples](https://ai.google.dev/gemini-api/docs/image-generation)|Joint processing across signals and selectable image output for supported models|Every Gemini endpoint supports identical inputs and outputs|
|[Anthropic vision documentation](https://platform.claude.com/docs/en/build-with-claude/vision)|Image submission, resizing effects on localization and counting limitations|Full training pipeline and layer count inferred from the interface|
|[OpenAI image tool documentation](https://developers.openai.com/api/docs/guides/tools-image-generation)|Inspect `image_generation_call` and returned image content|The main model generated every pixel itself|

**Run an ablation.** Send the menu image, then plain text, then text with shuffled lines. Ask for red text, prices and associated dishes. If the last two inputs lost essential information, repair the input before considering a stronger language model.

See [who generates images](boundary.md), then examine [vision](vision.md), [hearing](audio.md), [body and action](body.md) and [chemical sensing](chem.md). Continue the main path to [tool calling](tools.md).
