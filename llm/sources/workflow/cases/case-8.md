---
title: 08　从能加载到能服务
workflowId: case-8
order: 80
---

先选有明确模型卡和量化信息的 GGUF 样本。用相同短提示建立单路基准。

## 操作

固定后端和上下文。先记录冷启动，再记录预热后的峰值内存与端到端延迟。每轮只改变并发或输入长度，核对是否发生 CPU 卸载。

## 验收

同一输出标准下同时满足容量、尾延迟和稳定性要求才进入候选。文件大小只用于筛选。

[Qwen 官方材料](https://qwen.readthedocs.io/en/latest/run_locally/llama.cpp.html) · [对应章节](../part4/ch08.md) · [案例目录](../appendix/app-f.md)

练习情境与样本为教学改编。
