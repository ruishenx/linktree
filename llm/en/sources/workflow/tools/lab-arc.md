---
title: "ARC grid lab"
workflowId: lab-arc
tool: arc
order: 30
---

Give someone an unfamiliar task. Watch how they infer a rule from a few examples, accept corrections and apply what they learned to a new input. That is how we look for intelligence here. Memorizing answers can also raise scores on familiar questions, so hold back some variations the solver has never seen.

One grid shows the input and another shows the result. The next puzzle gives you only the input. Draw the complete answer, including dimensions, positions and colors. This original exercise uses ARC's format for inferring rules from examples. Try it before reading the explanation.

## How a single counterexample rules out a hypothesis

The first example has just one row. A blue cell moves from left to right. A horizontal reflection and a half turn both explain it. Now look at the second example. Two adjacent cells are in the top row and one cell is in the bottom row. After the transformation, the pair is still on top. A half turn would put it on the bottom. The second example tells us exactly where the two hypotheses disagree.

|Hypothesis|Example 1|Example 2|Next step|
|---|---|---|---|
|Reflect left to right|Fits|Fits|Check every row and blank cell|
|Rotate half a turn|Fits|Wrong row|Reject|
|Move every colored block two columns right|Fits|Out of bounds or overlapping|Reject|

## Identify invariants, then specify the operation

1. Record the width, height, number of non-background cells and set of colors for each input and output. Check whether the most frequent color really is the background.
2. Describe the grid both as individual cells and as connected components. Use the examples to decide whether diagonally touching cells belong to one object.
3. Write your hypothesis as a sequence of checks. Here we number rows and columns from zero. For width $w$, position $(r,c)$ maps to $(r,w-1-c)$.
4. Replay the rule on every training pair, including the blank cells. If two rules still fit, record the ambiguity. Keep test answers out of rule selection.

## Transfer the idea to a real task

An email saying “Thanks, please don't issue the refund yet” contains words of gratitude and a reference to a refund. A keyword filter could mark it as a refund request. Remove just “don't” and check whether the classification changes. Restore a quoted message and see if the model identifies the current speaker. Checking a grid cell by cell becomes checking fields for intent, evidence and permission to act.

## What can a competition score tell us?

ARC-AGI-2 emphasizes symbolic interpretation, compositional reasoning and changes of rule with context. Match the puzzle version, number of attempts, use of search and compute per task before comparing results. A high-scoring system may generate many candidates and use verifiers. A single live request may have a much smaller budget. Keep this practice puzzle out of official scores.

[About ARC-AGI-2](https://arcprize.org/arc-agi/2) · [Public data](https://github.com/arcprize/ARC-AGI-2) · [Next, classify a task](../part2/index.md)

[Out-of-distribution generalization](../part1/ch02.md#p28) · [Roadmap](../index.md)
