---
title: "Compare three public approaches to a single click"
nav: "Three implementations"
order: 121
---

A chat window rarely reveals how an action happened. Ask who supplied the screen, who proposed the action, who executed it and who returned the result. These questions travel across products.

## Read three implementations with one task

Use the same goal, “Mark blank scores in a copy without changing any grades.” Start by observing a static copy without touching a real desktop. The following integration patterns come from public materials and cover only some product forms.

|Source|Find input and action|Find execution and feedback|
|---|---|---|
|[OpenAI computer use API](https://developers.openai.com/api/docs/guides/tools-computer-use)|Check the chosen tool. Distinguish structured actions from code for a controlled environment|Trace the execution loop, screenshot return timing, environment ownership and stopping conditions|
|[Google Gemini Computer Use](https://ai.google.dev/gemini-api/docs/computer-use)|Find the screenshot in the request and `function_call` plus possible safety decisions in the reply|The client handles confirmation, executes and returns `function_result` and the updated interface|
|[Anthropic Claude Computer Use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool)|Read each `tool_use` and verify arguments and action ID|The application executes and provides `tool_result` per request. Several actions may share one turn|

[Skydive](skydive.md) publicly describes continuous video and audio in a desktop product. Screenshot-based API examples cannot establish that this product observes only after each action.

## What separates a paper from a product?

**Interface understanding.** [Anthropic's early training description](https://www.anthropic.com/news/developing-computer-use) discusses mapping controls in screenshots to clickable pixel coordinates. Reading “Save” still leaves the task of locating the right button. Window scaling and duplicate labels can break localization.

**Learning from consequences.** [OpenAI's early CUA](https://openai.com/index/computer-using-agent/) combined vision with reinforcement learning to study GUI actions and self-correction. [Google's Gemini 2.5 Computer Use introduction](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/gemini-computer-use-model/) demonstrates tasks handled through interfaces without direct business APIs. These historical materials explain design motivations. Test current deployments separately.

**Execution environment.** This program converts three styles of teaching messages to one marking request. Simplified fields are illustrative and cannot be submitted directly to vendor APIs. Change `cell` in one request to see the common check block an incorrect target.

[[run:action-compare]]

::: tip dropdown Where to start in each repository

- [OpenAI's CUA example](https://github.com/openai/openai-cua-sample-app) offers historical references for several computer environments. Find implementations for screenshots and clicks, then trace model requests. Follow current integration guidance if interfaces have changed.
- [Google Gemini's computer use example](https://github.com/google-gemini/computer-use-preview) lets you compare declared actions, browser execution and resulting screen state. Read [Google ADK](https://github.com/google/adk-python) to see how session and event management are separated from actions.
- In [Anthropic Quickstarts](https://github.com/anthropics/claude-quickstarts), `computer-use-demo` separates environment, tools and loop. Inspect fields received by tools and then how the invocation loop handles results and failures.

Imagine replacing each tool implementation with a function that only logs arguments. If the model can still say “I finished” after removing execution, you can see why acceptance requires inspecting the environment.
:::

## Evaluate a new product claim

1. **Fix inputs.** Match starting file, screen size and available time. Restore the copy per run to avoid leaking answers from earlier edits.
2. **Separate variables.** Hold the model fixed and change execution framework to test integration. Then fix framework and vary the model. When both change, attribute results only to the complete system.
3. **Report all outcomes.** Track successful completions, time, human takeovers and erroneous edits by task. Report unfinished work and timeouts separately. Include failures alongside successful recordings.
4. **Create counterexamples.** Reverse order before marking, introduce a popup or change the instruction. Check whether stale targets are discarded. Add a direct API control if the application provides reliable reads and writes.

The [original OSWorld paper](https://arxiv.org/abs/2404.07972) and [later version](https://osworld-v2.xlang.ai/) illustrate real-environment verification. Match task set version, operating system, step budget and acceptance scripts before comparing numbers. Cross-version scores cannot directly quantify model improvement.

[Back to real-time desktop operation](skydive.md) · [Start the path again](index.md)
