---
title: "Why fine-tune just two small matrices?"
nav: "Fine-tuning and LoRA"
order: 81
---

**Teach a customer service agent a consistent three-column format through examples. Check today's table for today's inventory.** Fine-tuning changes recurring behavior patterns. For changing facts preserve the source, timestamp and lookup method.

## Decide which parameters can change

[Demonstration fine-tuning](align.md) involves two separate choices. Which strong answers become prediction targets? Which weights may adjust to those errors? Full fine-tuning can change all weights. LoRA freezes selected original weights and learns a narrow correction path. The same demonstrations work with either method.

Set projection width to 4096 and rank to 8. The original matrix has $4096^2=16\,777\,216$ parameters. The additions total $2\times4096\times8=65\,536$, about **0.39%** of the original. This describes added parameters in one layer. Total training memory and time need separate estimates.

## Compute A, then B

Suppose a linear layer maps $n$ numbers to $m$. Use column vectors and omit bias. The diagram arranges matrices as written. Computation starts at the right.

|Step|Matrix size|Result|
|---|---|---|
|Original path $Wx$|$W$ is $m\times n$|Original $m$ outputs|
|Compress $h=Ax$|$A$ is $r\times n$|Extract $r$ correction features|
|Expand $Bh$|$B$ is $m\times r$|Combine them into $m$ corrections|

The result is $y=Wx+sB(Ax)$. A common choice in the [LoRA paper](https://arxiv.org/abs/2106.09685) is $s=\alpha/r$. Low rank means $BA$ has rank at most $r$. Even with wide output, corrections combine only the limited column directions of $B$. The original $W$ has no such constraint.

## Update by hand

Take $W$ as the two-dimensional identity, $x=(2,-1)^\top$ and desired output $(3,1)^\top$. Set $A=[1,0]$, $B=(0,0)^\top$, $s=1$. Initially $Ax=2$ with zero correction, preserving original output. Error is $(-1,-2)^\top$. Half the squared error gives initial loss 2.5.

At learning rate 0.05 the first step changes only $B$ to $(0.1,0.2)^\top$. Correction becomes $(0.2,0.4)^\top$, output $(2.2,-0.6)^\top$ and loss 1.6. Inspect the second step below. Try initializing $A$ to zero as well.

[[run:tune]]

:::note dropdown Why both matrices cannot start at zero

For target $t$, error $e=y-t$ and loss $L=e^\top e/2$, [backpropagate](gradient.md) through $B$ then $A$.

$$
\nabla_B L=s\,e(Ax)^\top,\qquad
\nabla_A L=s\,(B^\top e)x^\top.
$$

When $B=0$ and $Ax\ne0$, $A$ initially gets zero gradient but $B$ can move. With both zero, both gradients vanish. Compute both gradients before updating either matrix so the new $B$ cannot influence the same step's $A$ update.

This small example permits hand calculation. Rank 1 here adds exactly as many parameters as the original matrix. Saving trainable parameters generally requires $r(m+n)<mn$. Real language models often use token cross-entropy. We isolate a linear layer and easily verified squared loss.

In [Microsoft's Linear implementation](https://github.com/microsoft/LoRA/blob/main/loralib/layers.py) find `lora_A`, `lora_B`, `scaling` and `requires_grad`. Row-oriented batch inputs explain the $A^\top$ and $B^\top$ terms. Disable dropout and fix the adapter to merge $sBA$ into $W$. The last line checks equivalent outputs before and after merging, allowing small finite-precision errors.
:::

## Save more memory with QLoRA

LoRA reduces updated parameters, their gradients and optimizer states. Each forward pass still reads original weights. [QLoRA](https://arxiv.org/abs/2305.14314) stores frozen base weights in four-bit form and restores compute precision as needed. Gradients pass through these operations to update higher-precision adapters.

:::tip dropdown Find three sources of savings in the code

1. **NF4** represents groups with nonuniform levels suited to approximately normal weight distributions. Four bits choose 16 codes. Group scales and metadata still take space.
2. **Double quantization** further compresses those scaling constants.
3. **Paged optimizers** help absorb temporary memory peaks. Transfers still take time. Activations, long sequences and large batches can still exhaust memory.

Check `bnb_4bit_quant_type`, `bnb_4bit_use_double_quant` and `bnb_4bit_compute_dtype` in the [QLoRA repository](https://github.com/artidoro/qlora), then inspect target layers in [PEFT's LoRA guide](https://huggingface.co/docs/peft/developer_guides/lora). Record base model version, quantization settings, rank, scaling and targets. Revalidate when changing bases. Requantizing after merging can introduce new errors.
:::

**Compare three conditions.** Test the original model, original plus examples and original plus adapter on identical unseen orders. Check format compliance, changes to source text and regressions on older tasks. If outputs look tidier but invent stock on new orders, prioritize [retrieval and evidence](retrieval.md), then [measure hallucinations](evaluate.md).
