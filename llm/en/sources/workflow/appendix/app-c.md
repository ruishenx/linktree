---
title: "C Local deployment compatibility"
workflowId: app-c
order: 30
---

Verify weights and runtime first, then extend context. This table gives an experimental sequence. Fill in results from your own machine.

|Device|Candidate|Boundary to test|Current evidence|
|---|---|---|---|
|RTX 5070 Ti|Qwen3-8B Q4_K_M|4K, 16K and 32K singly, then two simultaneous requests|File size and KV estimates|
|RTX 5070 Ti|Qwen3-32B Q4_K_M|Offload some layers and time the first token|Weights exceed dedicated VRAM|
|DGX Spark 128 GB|Qwen3-8B / 32B|ARM64 build, GPU backend and peak shared memory|Preliminary specifications|

## Minimum record

Save driver and backend builds, model file checksum, quantization, context, batch size and concurrency. Measure a cold start and several warm runs. If computation falls back to CPU, memory runs out or output becomes invalid, log the conditions and stop raising load.

[Qwen local inference](https://qwen.readthedocs.io/en/latest/run_locally/llama.cpp.html) · [Hardware and estimates](../part4/ch08.md)
