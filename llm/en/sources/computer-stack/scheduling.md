---
title: "Why can a short job wait so long on one CPU?"
nav: "Time slices and scheduling"
order: 51
---

A submits a large job needing five ticks. B follows with one needing only two. Both are ready at time 0 with A first. **Giving B a quick initial response can conflict with finishing all jobs as soon as possible.**

## Read three quantities from one timeline

Assume one execution slot and one CPU work unit per tick. A job runs to completion or until its time slice expires. A slice caps continuous execution per turn. Round-robin scheduling sends unfinished jobs to the back of the ready queue. Each cell number marks the start of a tick. Completion occurs at the end of the last cell.

|Policy|B first runs|B finishes|All finish|
|---|---:|---:|---:|
|First come, first served, free switches|5|7|7|
|Two-tick turns, free switches|2|4|7|
|Two-tick turns, one tick per switch|3|5|9|

Try the third row. A runs the first two ticks. Switching starts at time 2, so B starts at 3. Later the CPU switches back to A. Reduce the slice to one tick. B starts earlier, but four switches push completion to 11.

[[run:scheduling]]

## Who can stop a running task?

A program can keep adding without calling the kernel. The kernel can set a timer. A timer interrupt sends the processor to a predefined entry where the kernel records usage and decides whether to switch. A switch saves the current thread's position and registers and restores another thread's context. Execution may also resume the same task. Here only actual switches incur cost.

:::note dropdown Relax the simultaneous-arrival assumption

Response time is first execution minus arrival. Turnaround is completion minus arrival. If B arrives at 3, the first three ticks cannot count as B's wait. If A blocks on disk, another ready task can run before A exhausts its slice.

This model omits disk waits, multicore migration, priorities and cache warmup. Its one-tick overhead is an illustrative parameter, insufficient for setting server time slices.
:::

Check conservation of work. The jobs require seven productive ticks together. Without idle time, completion must equal seven plus all switching costs. A chart showing completion in six ticks warrants checking for an omitted final tick before claiming a speedup.

## Who sets scheduling goals?

Agents can replay policies on anonymized arrival traces and verify ticks per job. People set explicit requirements for interactive response and batch grading deadlines. Use a separate trace with bursts to check the slowest requests and final completion time. Withdraw any policy that starves a job class even if the average improves. Next see [how switching loses updates](race.md).

[OSTEP on scheduling](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf) · [OSTEP on limited direct execution](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-mechanisms.pdf)
