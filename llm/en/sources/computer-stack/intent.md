---
title: "First ask whether a blank grade counts as zero"
nav: "00 Requirements and invariants"
order: 0
---

Ask an agent to calculate the class average. It can write the code in a second. But a blank grade might mean the teacher has more scores to enter, or that the student missed the exam. **The most consequential decision in calculating an average comes before you write any code.**

Try the three rules above. Of four students, two have scores, one is awaiting entry and one was absent. One line of code can affect averages, rankings and notifications. Can you write down the divisor before you start?

## How a requirement travels through a computer

A teacher's request can follow two paths.

|Path|Steps|Evidence to collect|
|---|---|---|
|Development|Examples → rule → agent drafts change → compile or interpret → test → release|Who confirmed the rule? Which program passed which tests?|
|Use|Type or speak request → model proposes action → app checks permissions → read or write data → display or send|Which records were processed? Did the external action happen?|

Both paths rely on hardware, operating systems, programs and data. The roadmap shows a learning sequence. A live request can revisit layers. Databases need processors and applications enter the kernel repeatedly. **An agent can help develop any layer or serve as the user's interface to software.** First identify what it can read and write in this task.

## Turn words into testable conditions

Assume scores must be integers from 0 to 100. Here only graded work counts toward the average. Report pending and absent separately. An empty class has no average.

|Student|Status|Score|Add to sum|Add to divisor|
|---|---|---:|---:|---:|
|A|Graded|90|90|1|
|B|Graded|0|0|1|
|C|Pending|Blank|0|0|
|D|Absent|Blank|0|0|

The two valid scores average 45. Dividing by total enrollment gives 22.5. Testing for a grade with `if (score)` skips zero and gives 90. The first two answers reflect different policies. The third violates our rule.

[[run:intent]]

:::note dropdown From four rows to a program invariant

An invariant must hold after each row. After processing the first $i$ rows, `count` should equal the number of graded students among them and `sum` their total score. Both start at zero. Update both when the next row is graded, otherwise leave both unchanged. This explains why the row-by-row calculation works.

Two checks need no full recalculation. Shuffling rows should preserve the result. Adding a graded zero to a nonempty class should preserve the sum and increase the divisor by one. If IDs can repeat, decide whether a repeat means a correction or another exam. The invariant only counts rows.
:::

## Who decides the outcome?

Ask the agent to list edge cases, write code and summarize discrepancies. The course lead sets the absence policy and keeps acceptance examples hidden from the author. Flag unknown statuses, duplicate students and out-of-range scores separately before filling in any values.

**Downstream users inherit changes to upstream defaults.** Good acceptance examples can also benefit every subsequent version. Use the [dependency graph](fanout.md) to find these decisions and [matched trials](measure.md) to decide what to delegate. For the hardware path, continue to [bits and bytes](bits.md).

[Anthropic on workflows and agents](https://www.anthropic.com/research/building-effective-agents) · [Nand2Tetris course by layer](https://www.nand2tetris.org/)
