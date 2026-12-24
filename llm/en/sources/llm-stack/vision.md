---
title: "How an image becomes a sequence of vectors"
nav: "Vision and patches"
order: 91
---

**Discarding within-patch positions can erase the direction of a diagonal.** The first two patches each have two bright points in four cells. Both average 0.5. Add a feature with positive top-left and bottom-right weights and negative top-right and bottom-left weights. The first patch scores 2 and the second −2. Now the machine can distinguish directions.

## Cut pixels into patches

An image has height $H$, width $W$ and $C$ channels, usually one for grayscale and three for RGB. Use square patches of side $P$, assuming both dimensions divide evenly by $P$.

1. Extract non-overlapping patches left to right, top to bottom. There are $N=(H/P)(W/P)$.
2. Flatten each into $P^2 C$ numbers. Map every patch to a width-$d$ vector with one shared matrix.
3. Add position information to describe relative layout. Feed the sequence to a [Transformer](block.md).

[[run:patches]]

The second weight vector is $[1,-1,-1,1]$. Remove it and check which patches become difficult to distinguish. Move a diagonal sample to the lower half. Can the **unordered set** of four patch features locate it?

:::note dropdown Calculate realistic dimensions and cost

For a typical [Vision Transformer](https://arxiv.org/abs/2010.11929) input $224\times224\times3$, choose $P=16$ and $d=768$. There are $14\times14=196$ patches of $16\times16\times3=768$ numbers each. The matching widths of 768 come from independent choices. Changing the output width changes the projection's other dimension.

Multiply $196\times768$ by $768\times768$ to get 196 rows of visual features. Classic classification adds a summary vector. In [Google's ViT implementation](https://github.com/google-research/vision_transformer/blob/main/vit_jax/models_vit.py) inspect `VisionTransformer` for a convolution with stride equal to patch size, sequence reshaping and learned positions. That convolution is equivalent to projecting every non-overlapping patch with a shared linear map.

At fixed resolution, reducing patch side from 16 to 8 raises patch count from 196 to 784. Ignoring extra positions and holding width fixed, full self-attention contains about 16 times as many pair similarities. Real multimodal services can compress patches or resolution, so this calculation cannot predict API billing.
:::

## Where will a coordinate mistake send the mouse?

Suppose the screenshot is 1200 wide by 800 high with origin at top left. [Gemini's detection example](https://ai.google.dev/gemini-api/docs/image-understanding) returns normalized coordinates from 0 to 1000 in `[y_min, x_min, y_max, x_max]` order. For `[250, 500, 350, 700]` the center's horizontal and vertical coordinates are 600 and 300, yielding $(720,240)$ pixels. Treating the first value as horizontal misdirects the mouse.

[Claude's vision documentation](https://platform.claude.com/docs/en/build-with-claude/vision) explains pixel coordinates relative to processed image dimensions. If the image is proportionally reduced to $600\times400$ without padding, cropping or screen scaling, $(360,120)$ also maps to original $(720,240)$. Check return format before handling scale, padding, window offsets and device pixel ratio. Verify the window has not moved before acting.

## From vision to screen control

Draw a target rectangle on the screenshot for human review. Change only button color, font size and position, then localize again. Once a button moves in the next screenshot, old coordinates expire. Description, localization, clicking and outcome verification each require distinct evidence. Return to the [multimodal connector](multi.md) or watch [Skydive in action](skydive.md).
