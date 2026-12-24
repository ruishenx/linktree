---
title: "Why should holding a button for three ticks submit only once?"
nav: "Clocks and state machines"
order: 21
---

A button drives a submission counter. Five clock samples read `0 1 1 1 0`. Is that one long press or three submissions? A circuit seeing only the current 1 has no way to know the previous sample.

## Give the circuit one bit of memory

Combinational logic computes from current inputs. Once the [adder](logic.md) inputs settle, so does its output. Add a register to remember history. Call the input D and the saved value Q. In this model a rising clock edge samples D. Q updates after a short delay and holds between rising edges even if D changes.

The clock ticks regularly and the button supplies data. **A rising clock edge and a rising button signal serve different purposes.** At each sample compute a submission signal from the current button and old Q, then update Q from the button.

|Old Q|Button now|Request?|New Q|
|---|---|---|---|
|0|0|No|0|
|0|1|Yes|1|
|1|1|No|1|
|1|0|No|0|

This table defines a two-state finite state machine. Previously released or held suffices to distinguish the four combinations. Disable rising-edge detection and one long press counts once per tick. Enable it again and insert one accidental release tick. The circuit records two submissions.

[[run:clock]]

Sampling turns finger movements into digital pulses. If two gestures produce the same sample sequence, no amount of button history lets a downstream model determine from that sequence alone which gesture occurred.

:::note dropdown Why does updating Q before comparing break detection?

The expression is `pulse = d & (1 - old)` with binary variables. Assigning `old = d` first gives `d & (1 - d)`, always zero. Simulate synchronous circuits by reading old state, computing candidates and committing all updates together. For registers updating on the same edge, an early calculation must never feed its new value into the next one.

We assume a button signal synchronized to this clock domain. Mechanical bounce can turn one press into several transitions. A short pulse may fall between samples. Debouncing can require several stable ticks at the cost of delay and possibly missed short presses.
:::

## Who defines one press?

Ask an agent to enumerate short input sequences from the table and return tick-by-tick traces. People must specify minimum press length, spacing and behavior when held during reset. Test against independent long presses, bounce and two genuine successive presses. If valid actions merge, check the sampling interval before extending the wait. Input deduplication alone cannot guarantee one server write because transport retries introduce another kind of duplicate.

Read about [registers in sequential logic](https://computationstructures.org/notes/sequential_logic/notes.html) and [finite state machines](https://computationstructures.org/notes/fsms/notes.html), then check [sampling margins](timing.md).
