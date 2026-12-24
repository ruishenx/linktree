---
title: "Introduce three deliberate errors and see how many tests catch"
nav: "Acceptance and mutation testing"
order: 132
---

An agent writes a program and twenty tests. All pass. Check their inputs first. Twenty ordinary scores like 80, 85 and 90 can give glowing results for a program that mistakes zero for a blank.

Expand the examples from typical scores through missing values. Leave the correct program intact and let the system substitute three deliberately faulty versions in turn. **Seeing which faults tests actually block tells you what they protect.**

## Where expected results come from

Does a score qualify for the pass list? The teacher specifies four answers in advance. Only graded scores of at least 60 pass. Zero fails while missing values await a decision.

|Input|Expected output|Potential confusion|
|---|---|---|
|86|Pass|Typical case|
|60|Pass|Greater than versus at least|
|0|Fail|Zero versus missing|
|Blank|Pending|Implicit conversion before comparison|

Avoid computing expectations by calling the tested function again. Even copying its formula may reproduce the same mistake. This diagram uses predetermined answers. Real projects can combine historical incidents, alternative implementations and data invariants.

[[run:oracle]]

:::note dropdown What line coverage and mutation testing each reveal

Line coverage asks whether execution reached a line. Change `x >= 60` to `x > 60` and input `86` still reaches it with identical output. Mutation testing asks whether any test would fail after a particular change.

Change one thing at a time for easier diagnosis. A mutant counts as detected if at least one test fails. Detecting two of three distinct variants gives a ratio of $2/3$. Some changes are equivalent for every valid input, so tests cannot be expected to distinguish them. Catching every constructed variant still leaves unimagined defects.
:::

## Multiply the benefits

One fixed counterexample for a shared export library can protect every future caller. Agents can broaden inputs, minimize failing cases and organize regressions. People retain independent acceptance data, especially for boundaries, unknown states, visibility across users and irreversible actions. Anyone changing a rule should explain why earlier expectations no longer hold to avoid quietly turning meaningful failures into passes.

Add a row for 59 and lower the threshold to 59. This exposes a fault all four original tests missed. Then revisit the [original rules](intent.md) and [staged release](release.md).

[PIT mutation testing](https://pitest.org/quickstart/basic_concepts/) · [Google SRE on levels of testing](https://sre.google/sre-book/testing-reliability/)
