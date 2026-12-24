---
title: 同一次点击，三家的公开实现怎样对照
nav: 三家公开实现
order: 121
---

只看聊天窗口，很难判断一个动作来自哪种技术。把问题改成「谁提供画面，谁给出动作，谁执行，谁返回结果」，就能跨产品读懂实现。

## 用同一道题读三份代码

统一目标是「在副本里标出空白分数，不改变任何成绩」。先用一份静态副本，只观察，不触发真实桌面操作。以下是按公开资料整理的接入方式，并不穷举所有产品形态。

|资料|找输入和动作|找执行和反馈|
|---|---|---|
|[OpenAI 电脑操作 API](https://developers.openai.com/api/docs/guides/tools-computer-use)|查看选用的工具，分清模型是在给结构化动作，还是给受控环境执行代码|追到执行循环，核对截图何时返回、谁维持环境、何时停止|
|[Google Gemini Computer Use](https://ai.google.dev/gemini-api/docs/computer-use)|在请求中找界面截图，在回复中找 `function_call` 与可能出现的安全判定|客户端处理确认、执行动作、送回 `function_result` 和更新后的界面|
|[Anthropic Claude Computer Use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool)|逐个读 `tool_use`，核对参数与动作标识|应用执行并按请求提供 `tool_result`。同轮可能有多个动作|

[Skydive](skydive.md) 公开披露的是桌面产品的连续视频和音频路径。API 文档里的截图示例不能用来证明这款产品只在每个动作后才观察一次。

## 从论文到产品，中间还缺什么

**界面理解。** [Anthropic 早期训练说明](https://www.anthropic.com/news/developing-computer-use)提到，要把截图中的控件位置对应到可点击的像素坐标。能读出「保存」两个字，还得在具体界面中找对按钮。窗口缩放和多个同名控件都可能让定位失效。

**利用后果学习。** [OpenAI 的早期 CUA](https://openai.com/index/computer-using-agent/) 将视觉能力与强化学习结合，研究图形界面中的动作和自我纠错。[Google 的 Gemini 2.5 Computer Use 介绍](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/gemini-computer-use-model/)展示了通过界面动作处理没有直接业务 API 的任务。历史资料解释设计出发点，不能替代今天部署配置的实测。

**执行环境。** 下面的程序把三种风格的教学消息转换为同一条标记请求。这里的字段是简化样例，不构成可直接提交给厂商的 API 数据。改动其中一条的 `cell`，看统一检查怎样拦住错误的目标。

[[run:action-compare]]

::: tip dropdown 打开代码仓库以后从哪里读

- [OpenAI CUA 示例](https://github.com/openai/openai-cua-sample-app)提供多种电脑环境的历史参考。先找负责截图和点击的环境实现，再追踪模型请求。若接口与最新指南不符，以当前接入文档为准。
- [Google Gemini 桌面操作示例](https://github.com/google-gemini/computer-use-preview)可对照声明的动作、浏览器执行和返回后的界面。再读 [Google ADK](https://github.com/google/adk-python)，看会话和事件管理如何独立于动作本身。
- [Anthropic Quickstarts](https://github.com/anthropics/claude-quickstarts)中的 `computer-use-demo` 将电脑环境、工具和循环分开。先看工具接收的字段，再看调用循环如何处理结果与失败。

阅读时把工具实现临时想象成一个只记录参数的函数。若移除执行器后模型仍能输出完全相同的「我完成了」，就知道为什么验收必须查看环境。
:::

## 如何检验一条新发布的宣传

1. **锁定输入。** 同一个初始文件，同一屏幕尺寸，同一可用时间。每轮恢复副本，防止上次修改泄漏答案。
2. **拆开自变量。** 同一个模型换执行框架，检验接入方式的影响。保持框架不动换模型，再看模型差异。若两者一起变，只能归因于整套系统。
3. **报告完整结果。** 按任务统计正确完成比例、耗时、中途接管次数，以及错误修改。单独记录未完成或超时，不能只选成功录像。
4. **制造反例。** 在标记前倒序、插入弹窗、要求改口。检查它是否丢弃过期目标。若应用提供可靠读写接口，再加一组直接调用接口的对照。

[OSWorld 原论文](https://arxiv.org/abs/2404.07972)与[后续版本](https://osworld-v2.xlang.ai/)展示了如何在实际环境中核验任务。比较数字前要对齐题集版本、操作系统、步数和验收脚本。跨版本分数无法直接说明模型进步幅度。

[回到实时桌面](skydive.md) · [从第一步重新走一遍](index.md)
