---
title: "Quantization, local deployment and inference speed"
nav: "Quantization and serving"
order: 72
---

**First check whether it fits, then whether it meets deadlines.** Select 8B, 4 bits, 8K tokens and one sequence. Keep weights fixed and raise concurrency to eight. Sessions can share weights but independent histories need separate storage.

## Two memory estimates

|Item|One sequence|Example|
|---|---|---:|
|Ideal weight payload|Parameters × average bits ÷ 8|$8\times10^9\times4/8$ bytes, about 3.73 GiB|
|Historical keys and values|K and V × layers × tokens × KV heads × head width × bytes per element|$2\times32\times8192\times8\times128\times2$ bytes, 1 GiB|

Eight independent sequences total about 11.73 GiB. Under the same assumptions a 27B model needs about 12.57 GiB for four-bit weights alone and exceeds 16 GiB with four sequences. Add quantization scales, mixed-precision layers, runtime workspaces, temporary activations and fragmentation. The diagram uses one hypothetical architecture across candidates to isolate variables.

**Replace the assumptions for a real model.** The [official Qwen3-8B configuration](https://huggingface.co/Qwen/Qwen3-8B/raw/main/config.json) uses 36 layers, 8 KV heads and head width 128. A full-length FP16 [KV cache](cache.md) takes 1.125 GiB per 8,192-token sequence. The [Q4_K_M file](https://huggingface.co/Qwen/Qwen3-8B-GGUF/tree/main) is about 5.03 decimal GB or 4.68 GiB. Assuming full residency based on file size gives about 5.81 GiB for these two items. Measure actual peak usage.

## How quantization can change the predicted character

Imagine a coarse ruler with 0.2 per division. Weights 0.11 and 0.18 both round to one division and reconstruct as 0.2.

Let one row of weights be $[0.11,0.18,0.25,1.40]$ and the input $[1,1,0,0]$. This row scores fish. Meat's score stays at 0.34. Work it out by hand.

1. Original dot product 0.29. Meat leads.
2. In this symmetric four-bit example, integers run from $-7$ to $7$ with shared step $1.40/7=0.2$. The first two weights reconstruct as 0.2 and 0.2. Fish leads at 0.4.
3. Group weights in pairs. The first group's step becomes $0.18/7$. The dot product is about 0.2829 and meat leads again.

The last weight multiplies zero. It still changes the other weights' precision through the shared step. Run the code, replace 1.40 with 0.28 and inspect the error for the same four-bit grouping.

[[run:serve]]

:::note dropdown Why four-bit models vary in file size and performance

For weights $w_i$ in a group, let $q_{\max}=2^{b-1}-1$ and $s=\max_i |w_i|/q_{\max}$. Round $w_i/s$ to the nearest integer $q_i$ and reconstruct $\hat w_i=sq_i$ at inference. Write zeros directly for all-zero groups. Smaller groups may fit local ranges better but require more scales.

One 16-bit scale per 32 four-bit weights already yields $4+16/32=4.5$ average bits. Metadata, mixed-precision layers and headers change this further. This symmetric example cannot establish how a particular GGUF file is encoded.

[GPTQ](https://arxiv.org/abs/2210.17323) uses calibration data and approximate second-order information to reduce layer output error. [AWQ](https://arxiv.org/abs/2306.00978) uses activation distributions to identify weight channels to protect. [SmoothQuant](https://arxiv.org/abs/2211.10438) uses equivalent scaling to balance activation and weight quantization difficulty. Compare bits for weights, activations and KV caches separately, then check hardware kernel support.
:::

## A repeatable local experiment

[GGUF](https://huggingface.co/docs/hub/gguf) stores tensors and metadata. [llama.cpp](https://github.com/ggml-org/llama.cpp) loads them and performs computation. A chat template organizes roles, messages and special markers into a familiar input format. Mismatches can cause loading failures, anomalous output or incorrect role boundaries.

Consider an [RTX 5070 Ti](https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5070-family/) with 16 GB of VRAM. With a compatible runtime and those weights ready, start with short input, one sequence and limited output. Run this separate experiment in a terminal. The browser cell only computes vectors and never loads these weights.

```sh
llama-bench -m ./Qwen3-8B-Q4_K_M.gguf -p 512,2048 -n 128 -r 5
```

According to [llama-bench options](https://raw.githubusercontent.com/ggml-org/llama.cpp/master/tools/llama-bench/README.md), `-p` tests prompt processing, `-n` tests token generation and `-r` sets repetitions. This tests both stages separately. Use combined mode or a real request to test input and output together. Record runtime version, actual backend, GPU layer count and cache precision. Confirm the intended device is active.

|Symptom|Check first|Change one thing|
|---|---|---|
|Startup fails|Format, supported operators, free VRAM|Use a compatible version or smaller weights|
|Short inputs work, long ones fail|KV cache and workspace|Reduce context or concurrency|
|Slow first token|Queueing, cold start, prompt processing|Warm up and compare short and long prompts|
|Fast first token, slow continuation|Repeated reads of weights and history, CPU/GPU transfers|Check CPU offloading and vary the layer count|
|Higher total throughput, slower per user|Batch waits and scheduling|At 1, 2 and 4 sequences measure first-token time, completion time and timeouts|

**Measure correctness last.** Compare before and after quantization using identical unseen samples, chat template, decoding policy and output budget. Keep every new error, especially numbers, negations and tool arguments. Record timeouts separately in fixed-answer tests. Device figures here are specifications or capacity estimates. Speed on your hardware remains unmeasured.

[Revisit generation](generation.md) · [Train the model](tiny.md) · [Server cache scheduling](https://arxiv.org/abs/2309.06180)
