---
title: C　本地部署兼容性矩阵
workflowId: app-c
order: 30
---

先确定权重和运行时，再扩展到长上下文。下表是试验顺序，所有结果都要由实机补录。

|设备|候选|要验证的边界|当前证据|
|---|---|---|---|
|RTX 5070 Ti|Qwen3-8B Q4_K_M|4K、16K、32K 单路，再做双路|文件大小及 KV 估算|
|RTX 5070 Ti|Qwen3-32B Q4_K_M|部分层卸载，记录首 token 延迟|独显无法完整容纳权重|
|DGX Spark 128 GB|Qwen3-8B / 32B|ARM64 构建、GPU 后端、共享内存峰值|规格初筛|

## 最小记录

保留驱动、后端构建号、模型文件校验值、量化、上下文、批大小和并发。各做一次冷启动与多次预热测量。出现回退到 CPU、内存不足或错误输出时，记录该条件并停止扩大负载。

[Qwen 本地推理文档](https://qwen.readthedocs.io/en/latest/run_locally/llama.cpp.html) · [硬件与估算过程](../part4/ch08.md)
