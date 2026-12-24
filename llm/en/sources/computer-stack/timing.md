---
title: "Why do some errors survive a slower clock?"
nav: "Timing and slack"
order: 22
---

A circuit occasionally reads the wrong value in testing. Someone suggests extending the period from 10 to 16 nanoseconds. Move the slider. Setup slack grows while hold slack stays at −1. To understand why, examine the two values the receiver must protect each cycle.

## Keep the old value long enough and deliver the new one in time

Assume two register banks share an ideal clock. At time zero the rising edge launches the new result upstream while the downstream register samples the **old result**. The receiver needs stable input briefly after that edge, its hold time. For the next edge, when it captures the new result, it also needs stability shortly beforehand, its setup time.

The diagram exaggerates differences and uses whole nanoseconds for easy arithmetic. The launching register changes no sooner than 1 ns and settles by 2 ns. The shortest combinational delay is 1, the longest defaults to 6. The receiver requires hold 3 and setup 1.

|Protected value|Calculation|Slack|
|---|---|---|
|Old value at current edge|Earliest change $1+1=2$, allowed from 3|−1 ns|
|New value at next edge|Latest settling $2+6=8$, deadline $10-1=9$|+1 ns|

Negative slack means the model cannot guarantee a correct sample. Some runs may still succeed. Increasing the period from 10 to 16 moves only the next deadline.

[[run:timing]]

:::note dropdown Adding delay has a cost

Restore defaults and add 1 ns to both paths. Earliest change becomes 3 and latest settling becomes 9. Both slacks are exactly zero. Raise the longest combinational delay to 7 and setup slack falls to −1. Extending the period to 11 restores both constraints.

Ideally the minimum period equals worst launch delay plus longest combinational delay plus receiver setup time. At 10 ns per tick the clock runs at 100 million ticks per second. Task throughput also depends on cycles per task and overlap.
:::

## Why an agent should never simply clear the warnings

An agent can compare timing reports, rank worst paths and propose buffers or split logic. A dangerous shortcut is exempting difficult paths from checks. The report turns green while the circuit still transmits through the original connections. Shared constraints can spread one oversight across the design.

People must verify the functional basis of exceptions, then use independent timing tools to compare coverage across operating conditions before and after changes. Revoke unexplained exceptions that reduce checked paths and rerun. This diagram omits clock skew, jitter and process variation. Chip sign-off requires more.

See [register timing constraints](https://computationstructures.org/notes/sequential_logic/notes.html) and [performance and pipelining](https://computationstructures.org/notes/performance/notes.html). Review [clocks and state machines](clock.md) or explore [instruction pipelines](pipeline.md).
