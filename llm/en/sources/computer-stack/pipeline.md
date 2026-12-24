---
title: "Why do two adjacent instructions need a stall?"
nav: "Instruction pipelines"
order: 32
---

One instruction loads a score from memory and the next adds one. Using the old register value silently corrupts the answer. To overlap the instructions we need to know exactly when the score becomes available.

## Five stages working in parallel

Our teaching processor divides each instruction into fetch, decode and register read, execute, memory access and writeback. Each takes one cycle. Ordinary addition just passes its result through the memory stage. When the first instruction decodes, the second can fetch. Without hazards the first finishes in five cycles and the second in six. Ideally $n$ instructions take $n+4$ cycles while each still traverses five stages.

```asm
lw   x5, 0(x1)
addi x6, x5, 1
```

Load instruction LW computes its address in cycle 3 and obtains data at the end of cycle 4. The following addition would need x5 at the start of cycle 4. **The end of a cycle cannot feed its beginning.** Keep the second instruction in decode for an extra cycle, leaving a bubble in execute. At the start of cycle 5 forwarding sends data straight to the adder without waiting for a register round trip.

[[run:pipeline]]

Record instruction count, cycle count and cycle duration together. Forwarding can lengthen the data path and increase cycle duration. Seven cycles at 10 ns take 70 ns. Six at 12 ns take two nanoseconds longer.

## Change one condition and see which cycle disappears

|First instruction|Second depends on it|Forwarding|Second executes|Both finish|
|---|---|---|---|---|
|Load|Yes|On|Cycle 5|Cycle 7|
|Add|Yes|On|Cycle 4|Cycle 6|
|Load|Yes|Off|Cycle 6|Cycle 8|
|Load|No|Off|Cycle 4|Cycle 6|

:::note dropdown Why cycle six with forwarding off?

The first instruction writes back in cycle 5. This model permits a register write in the first half and read in the second. The second instruction can read the new value then and execute in cycle 6. A different register file may change the answer. Starting with addition makes data ready at the end of cycle 3, in time for forwarding in cycle 4.

We assume in-order issue and a memory hit, with no branch prediction, resource contention or out-of-order scheduling. These numbers apply only to this simulator.
:::

## Set a boundary for optimization

Agents can try moving unrelated work into stalls and provide before-and-after schedules. People must confirm independence, especially when two names alias memory or touch devices. After reordering compare final registers, output order and error handling individually. Then time the full workload on target hardware. Keep the original if only simulated cycles improve.

See [pipeline forwarding and stalls](https://computationstructures.org/lectures/pbeta/pbeta.html) and [Ripes](https://github.com/mortbopet/Ripes). Next learn how a [cache miss](memory.md) breaks the one-cycle memory assumption.
