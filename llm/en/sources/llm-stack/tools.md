---
title: "10 How a model reads a spreadsheet through tools"
nav: "10 Tool calling"
order: 100
---

Ask twice, “Does B4 contain a score?” First the teacher leaves it blank. Then the teacher enters 76. Supply neither the sheet nor a reading interface. **The model receives identical information and cannot reliably distinguish these situations.** A correct guess once gives no evidence it read the sheet.

## Four steps in a function call

1. **Define.** The application describes `read_cell`, which reads a cell from the current grade sheet. It specifies name, purpose and allowed arguments. The application holds the actual function.
2. **Propose.** The model generates a structured request such as `read_cell({"cell":"B4"})`. No one has read the sheet yet.
3. **Execute.** The host application checks current user, sheet, read permission and arguments before running code. Vendor-hosted tools may execute server-side.
4. **Return.** The result carries a call ID. The application pairs it with the request and sends it to the model for explanation. A program can display a single requested field directly.

## Write a local tool

This example represents an empty cell with `null`. Replace `B4` with `B3` and then `B0`. A zero score, a blank and a read failure are mutually exclusive outcomes.

[[run:action-tools]]

::: tip dropdown Why a correctly formatted request can still fail

JSON Schema constrains field types and values. Scores occupy B2 through B5, so regex `^B[2-5]$` restricts addresses. Old and new sheets may have identical addresses. A request for the wrong term can still pass validation.

The host should bind the file from the authorized session and limit file selection. Identify the read by file ID, version, worksheet and address. Return concurrent results by call ID because network completion order can differ from request order. Preserve failures as errors to avoid interpreting them as “student did not fill this in.”

More tools mean more similar descriptions to distinguish. Start with a few mutually exclusive tools or load candidates for the task. The host tracks calls, timeouts and fees.
:::

## Who computes what when a user asks for a chart?

|What the user sees|Model responsibility here|Component that does the work|
|---|---|---|
|One-sentence explanation of a bar chart|Phrase information from available data|Text model|
|Find a chart on screen|Understand the supplied image|Native vision-language model or detector passing coordinates|
|Plot grades as bars|Choose columns, chart type and units|Charting library draws from numbers|
|Generate an illustration|Compose prompt and decide when to call|OpenAI's [image generation tool](https://developers.openai.com/api/docs/guides/tools-image-generation), for example, can invoke a separate GPT Image model|
|Edit a chart on a computer|Choose action and target|Authorized execution software controls the application|

**Identify the architecture** through inputs, weights and execution records. One chat interface can connect several models or send an image to a single multimodal model. A visible reply alone cannot reveal the architecture.

::: note dropdown How a model learns to call tools

[Toolformer](https://arxiv.org/abs/2302.04761) explores self-supervision. The model proposes call locations and arguments in text. Tools execute. Compare loss predicting later text with the result available. Retain helpful calls for continued training. This measures prediction benefit and leaves authorization of real operations to separate checks.

For interfaces see [OpenAI function calling](https://developers.openai.com/api/docs/guides/function-calling), [Google Gemini function calling](https://ai.google.dev/gemini-api/docs/function-calling) and [Claude client and server tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview). For the same sheet-reading task locate the tool declaration, model request and return value in each.
:::

Read directly when the address is known. With only a natural-language question, first learn [how to find the original](retrieval.md). To connect the same tools to multiple applications, see [MCP](mcp.md).
