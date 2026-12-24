---
title: "From predicting a character to executing an action"
nav: "Train an action policy"
order: 113
---

**Before training, read a grade and predict an action.** The program checks the random model's proposal. Train for 60 steps and retry the same cell. On the second run change the score before checking and executing. See what happens when a blank becomes zero.

## Same network, different lessons

[Tiny GPT](tiny.md) predicts fish or meat. Reuse its architecture, train again from random numbers and replace the vocabulary with states and actions. Write one six-character demonstration for each combination of two students, three grade states and two receipts, totaling $2\times3\times2=12$.

|Prefix or position|Writer|Meaning|
|---|---|---|
|看甲缺|Program|Read student A's score and found a blank|
|标|Model|Propose marking this cell|
|变|Executor|Version changed, reject the old action|
|看|Model|Propose observing again|
|看甲零略成停|Both in turn|Observe zero for A, skip, confirm success, stop|

The exercise keeps single-character tokens to preserve sequence length. Student B is 乙 and a present score is 有. Only positions four and six use model predictions. The program supplies the rest. Even if the model can predict 成 (success), the host disregards that claim. Trajectories contain no credentials. The program permits only changing marks in this fictitious sheet.

## Where to start reading the code

1. Find `corpus.push`. A simple rule generates labels. This illustrates the principle. Applying the rule directly would be cheaper.
2. Find `propose` and `decide`. The same network first chooses an action from observation and then chooses retry or stop based on the receipt.
3. Find `apply`. Only an unchanged eligible record gets marked. Constant changes stop the loop after three rounds.

[[run:policy]]

:::tip dropdown Turn the same actions into failure tests

Replace the final `if(i===0)test.change()` with unconditional `test.change()`. Watch for any writes after budget exhaustion. Remove the change and set the initial state to 零 (zero). The final mark should be empty and the original score untouched.

The accuracy count checks whether the model predicts both steps given correct context. Generalization to unknown environments remains untested. An incorrect first action could lead to a state absent during training. Test the complete trajectory separately.
:::

## How far is this from a desktop agent?

A program compresses the sheet into three characters, bypassing screen understanding. Single-character actions omit coordinates, windows and gestures. Receipts distinguish only success and version changes, excluding latency and communication failures. This browser-trained policy uses rule-generated demonstrations without online reinforcement learning. The [real-time desktop experiment](skydive.md) adds continuous feedback and mid-course corrections. It simulates a mechanism and cannot reveal commercial model weights.

See [Transformer](https://arxiv.org/abs/1706.03762), [ReAct](https://arxiv.org/abs/2210.03629) and [OpenAI Computer-Using Agent](https://openai.com/index/computer-using-agent/).
