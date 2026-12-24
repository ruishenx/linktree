---
title: "How can eight reads of one table double memory traffic?"
nav: "04 Memory hierarchy and caches"
order: 40
---

Four students each have two one-byte scores. Reading by student or by subject retrieves the same data. Yet with default settings, switching to columns increases the bytes fetched into cache from 8 to 16. Where does that extra traffic come from?

## Start with addresses

Registers near the computing units have limited capacity. A cache uses fast storage to retain recently fetched memory blocks. Beyond it lies larger main memory. Long-term storage usually relies on disks or solid-state drives. Here we isolate transfers between one read-only cache and main memory.

|Student|Language address|Math address|
|---|---|---|
|A|0|1|
|B|2|3|
|C|4|5|
|D|6|7|

The cache starts empty. A missing byte triggers a fetch of its entire block. With two bytes per block by default, divide the address by 2 and take the integer quotient for the block number. Its remainder modulo the slot count gives the only possible slot. This is direct mapping. Each slot also needs a tag to identify which block it holds.

Reading address 0 by row brings back 0 and 1 together, saving a transfer on the next read of 1. Using neighboring data fetched together exploits spatial locality. Reusing a recently read location exploits temporal locality. Both require the data to remain cached until reuse.

[[run:memory]]

:::note dropdown Why does every column read miss?

Addresses 0, 2, 4 and 6 need blocks 0, 1, 2 and 3. Block 2 must occupy slot 0, evicting block 0. Block 3 evicts block 1. Returning for the second subject, address 1 needs block 0, replacing block 2 again. All eight accesses miss.

With four slots every block has its own place. The last four reads all hit. Then read just the first column twice. Addresses 1, 3, 5 and 7 enter cache despite never being requested. Doubling block length also increases capacity, confounding that comparison. Hold capacity fixed by comparing four two-byte slots with two four-byte slots.
:::

## Three checks for an optimization

Have an agent generate both traversal orders on a copy and record hits. If each iteration also prints a row, swapping loops may change output order. First decide whether reordering is allowed. Compare every result and its position by student ID. If changing storage layout too, confirm every legacy reader can use the new offsets.

Finally fix inputs and compiler settings. Alternate the implementations on target hardware and measure time and misses. Prefetching, additional cache levels and parallel accesses can all change the payoff. Restore the original order on output discrepancies. Correctness takes priority over hit rate.

See the [memory hierarchy lesson](https://computationstructures.org/lectures/caches/caches.html) and [direct-mapped cache exercise](https://computationstructures.org/exercises/caches/lab.html). Continue to [address translation](pages.md) and [device reads requiring special handling](device.md).
