---
title: "08 From loading to serving"
workflowId: case-8
order: 80
---

Choose a GGUF sample with a clear model card and quantization details. Establish a single-request baseline with a fixed short prompt.

## Procedure

Fix backend and context. Record cold start, then warm peak memory and end-to-end latency. Change only concurrency or input length per round and check for CPU offloading.

## Acceptance

Shortlist only configurations meeting capacity, tail latency and stability targets under one output standard. File size is a preliminary filter.

[Qwen source](https://qwen.readthedocs.io/en/latest/run_locally/llama.cpp.html) · [Related chapter](../part4/ch08.md) · [Case directory](../appendix/app-f.md)

The situation and sample are adapted for teaching.
