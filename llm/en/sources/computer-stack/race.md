---
title: "Why did two submissions increase the counter by only one?"
nav: "Concurrency and mutual exclusion"
order: 52
---

The submission window shows four. Two students submit simultaneously and two threads each increment the count. **Even on one CPU, switching between read and write can leave the display at five.**

## Three operations in one line

Incrementing means reading shared state, computing locally and writing back. The diagram combines computation with writeback. Each thread owns its local copy while both share one counter. Simulate this on paper.

|Event|A's copy|B's copy|Shared count|
|---|---:|---:|---:|
|A reads|4|Empty|4|
|B reads|4|4|4|
|A writes|4|4|5|
|B writes|4|4|5|

Disable the option where both read before writing. B sees A's 5 and the result is 6. Restore interleaving and enable locking. B waits at entry and reads afresh after acquiring the lock. Again the result is 6. **One correct run cannot establish correctness for every allowed interleaving.**

[[run:race]]

## Which operations belong inside the lock?

The critical section covers shared operations that must complete together. If both threads read 4 before locking for writeback, writes occur in sequence but use stale inputs. Every relevant writer must follow the same synchronization rules. When admission requires space below a limit, protect the check and reservation together.

:::note dropdown Match the experiment to C++ semantics

Here each read and write is separately atomic. Two separate atomic calls can still lose an update this way. For independent event counts, use a single read-modify-write operation.

```cpp
std::atomic<int> received{4};
// Each thread runs this once. Check the total after both have joined.
received.fetch_add(1);
```

Unsynchronized concurrent reads and writes to an ordinary C++ integer have undefined behavior when they form a data race. This diagram cannot limit their results to 5 or 6. A mutex in one process also has no automatic effect on another machine.
:::

## Lock order matters too

Suppose both threads need a roster lock and a total lock. A takes the roster lock first and B takes the total lock first. Each then waits for the other's lock indefinitely. Consistent acquisition order on both paths prevents that cycle. Release locks on error exits too, so one failed request cannot block subsequent work.

## Who defines a submission?

Agents can propose fixes and list shared state and possible interleavings. People decide whether resending one assignment counts once or twice. Even atomic addition can overcount two requests representing one submission. Keep an independent list of distinct submission IDs and compare counts, limits and actual receipts. On any mismatch, stop allocating places from the count, rebuild it from the list and examine [scheduling](scheduling.md) and retry records.

[OSTEP concurrency examples](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-intro.pdf) · [Mutex fundamentals](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf) · [C++ data races](https://en.cppreference.com/w/cpp/language/multithread.html)
