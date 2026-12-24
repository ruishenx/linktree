---
title: "11 Let the last result determine the next action"
nav: "11 Agent loop"
order: 110
---

Read the sheet, reverse the order temporarily, then ask the system to mark a cell. B4 was blank and now contains 0. **A correct observation can still lead to a wrong next action.** For systems that change their environment, this problem goes beyond generating a list of steps.

## From an answer to a loop

To identify blanks row by row, loop over `value === null`. For “find out why this student has no grade and flag pending items,” you cannot know beforehand whether to consult absence forms, makeup exam schedules or a teacher.

[ReAct](https://arxiv.org/abs/2210.03629) proposed alternating reasoning with external actions. In practice each round can be represented by four observable objects.

|Object|Example|Provider|
|---|---|---|
|Observation $o_t$|B4 blank, version 7|Sheet interface or vision system|
|State $s_t$|Never change scores, one read used|Host-held task constraints and history|
|Candidate action $a_t$|Highlight B4 yellow|Model or rule-based policy|
|Feedback $o_{t+1}$|Version changed, old address invalid|Environment receipt or next read|

A **policy** chooses a next step from available information. Rules, a model or both can implement it. The host controls invocation, permission and exit. Once the task is complete, feedback should end the loop.

## Write an executor that recovers

The diagram substitutes explicit rules for the model so you can predict every step. This code also checks versions. Replace the action source inside `choose` to see which checks still belong in the program.

[[run:action-agent]]

Set `sortEveryTime` to `true`. Even with a correct observer and cell selector, the system exhausts its budget. **Stopping can be the right outcome.** Reporting successful delivery in this case would be wrong.

::: tip dropdown Connect a real model and multiple tools

1. Supply the goal, allowed tools, necessary recent observations and reliable external state. Fix system constraints and distinguish document content from user commands.
2. For a proposed read, the host checks identity, object and budget. Validate multiple operations individually and run dependent ones in sequence.
3. Return each result by call ID. When a write is uncertain, check the original business ID first. Another request could duplicate an action.
4. When the model gives final text, independently inspect the environment. Check that blank cells changed color, other cells stayed unchanged and the file was saved. Matching “done” is inadequate.

See [OpenAI Agents SDK](https://github.com/openai/openai-agents-python), [Google ADK](https://github.com/google/adk-python) and [Anthropic's agent design notes](https://www.anthropic.com/research/building-effective-agents). Locate the main loop, action dispatch and stopping conditions before studying how a framework wraps models.
:::

::: note dropdown How much do extra attempts help?

Assume independent restarts on separate copies with fixed single-attempt success $p$. At least one success in $k$ attempts has probability $1-(1-p)^k$. Success on all $k$ attempts has probability $p^k$. At $p=0.8,k=3$, these are 99.2% and 51.2%.

The first measure suits reliable graders that can select the correct candidate. The second tests consistency across repeated deliveries. A missing dependency can break every retry. Agents sharing faulty material can repeat the same mistake. Record success criteria, independent samples, budget and additional errors. Attempt counts alone say little about capability. See [Anthropic's evaluation methods](https://www.anthropic.com/research/demystifying-evals-for-ai-agents).
:::

## Next steps

Longer loops increase the need to [remember key constraints](memory.md). Greater permissions increase the importance of [blocking mistakes before execution](guard.md). Replace the sheet interface with a screen and cursor to explore [real-time desktop agents](skydive.md).
