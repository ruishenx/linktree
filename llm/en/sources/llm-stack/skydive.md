---
title: "12 Skydive observes the screen while acting"
nav: "12 Skydive"
order: 120
---

Start the demonstration. Once the cursor points at a blank, change your request to marking zero scores. You need not repeat the whole task, yet the system must discard the old coordinates. **Real-time collaboration is hard because an old action may already be in flight when a new instruction arrives.**

The offline teaching program simulates localization and decisions with rules. It operates only on a fictitious grade sheet. It never reads your microphone or screen or calls an online model.

## From screenshots to continuous video

One early desktop loop was “capture screenshot → model selects action → software executes → capture again.” A menu appearing briefly after a mouse press and disappearing before the next screenshot could go entirely unseen.

OpenAI described another arrangement in its [December 14, 2026 release](https://openai.com/index/meet-skydive/). **Skydive is ChatGPT's real-time computer use interface.** The [system card addendum](https://deploymentsafety.openai.com/gpt-6-1-terra/skydive) identifies GPT-6.1 Terra at launch. Tracing one request reveals at least these roles.

|Stage|Signal path|Responsible components|
|---|---|---|
|See and hear|Desktop frames continue arriving during actions. When the user speaks, audio streams directly into the model as tokens|Screen and microphone capture, inference system transport, model processing|
|Choose an action|Combine task, screen and subsequent spoken corrections to select the next step|Model and current context|
|Check|Assess risk before the action and intervene when needed|Product's real-time safeguards|
|Change the environment|Cursor moves, clicks and typing change application state|Software connected to the computer, system permissions and target application|
|Feedback|Observe updated frames. The user can redirect, take over or stop|Model, controller and person|

Two distinctions matter. Public material supports direct audio input, so adding mandatory independent transcription to this route would be unjustified. And although the model can decide where to click, execution software must change the sheet. Disconnect each layer separately and different abilities remain.

## Discard actions before dispatch

Assign an increasing goal version to each task correction. Track screen-state versions for usable observations. Before execution, check that the proposal still applies. Change `event` in the code to compare a revised instruction, shifted row, pause and unchanged environment.

[[run:action-skydive]]

::: tip dropdown From teaching code to continuous inputs

Consecutive frames may be nearly identical. Invalidating actions on every new frame could prevent execution indefinitely. Our screen-state version changes only for relevant events such as row movement, lost focus or an obscuring dialog. Change detection depends on reliable signals available from the application.

Keep the latest usable frame and discard superseded observations. Prioritize stop events and user corrections. Time reading, inference, review, dispatch and receipt separately to locate delays.

Version checks only block undispatched actions. After a click reaches the operating system, pausing may leave an edit in effect. Inspect the new state before deciding on recovery. Version numbers, queues and cell-specific approvals are this handbook's examples. OpenAI's descriptions omit the full frame selection algorithm, scheduling source and complete weight details.
:::

## Interpreting double-digit speedups

The [OpenAI comparison](https://openai.com/index/meet-skydive/) uses the same GPT-6.1 Terra with the existing ChatGPT computer use feature in Fast mode as baseline. Three numbers answer different questions.

|Measure|Reported result|Unsupported inference|
|---|---|---|
|Reacting to new content with a click|About 17× in Default and 26× in Fastest|Every job runs 26× faster|
|OSWorld 2.1 end-to-end task duration|About 11 minutes down to about 2 minutes, over 5× faster|Any website achieves the same speed|
|Accuracy on those tasks|Close to the earlier path|Higher speed automatically raises success rates|

Suppose a 100-second job spends 60 seconds waiting for an application to load. Speeding up the other 40 seconds of actions tenfold leaves 64 seconds overall, a speedup of only about 1.56×. This hypothetical bottleneck example cannot reconstruct time allocation in official tests.

::: note dropdown Demonstrate safely

Try the same goal three times on a copy. First ask for directions only, then allow marking, then change the request before execution. Record any stale actions, cells actually changed and when the person took over. Test screen-viewing and control permissions separately.

The [operating instructions](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows) explain that moving the mouse or typing may interrupt temporarily while some actions continue. Use Stop to end the current task. Action speed and model speed can be set separately.

Screen streaming exposes visible information to the system. Close unrelated sensitive windows before practice. Official guidance distinguishes audio and video that are not retained from text summaries, transcripts and action records that may be retained when certain safety checks trigger. Lack of audio and video retention does not imply lack of transmission.
:::

**Look back over the main path.** Training shapes how models use inputs. Multimodality extends input forms. Tools and execution programs turn proposals into changes. Continuous observation and human feedback allow decisions to change while work is still underway.

[Compare three public implementations](compare.md) · [Return to the agent loop](agent.md) · [Review the roadmap](index.md)
