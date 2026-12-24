---
title: "Does device completion mean the CPU can read fresh data?"
nav: "Device registers and DMA"
order: 42
---

A capture device writes a new B to memory, yet the program sends the previous A as fresh data. First disable waiting for completion alone. Then disable only synchronization before returning control to the CPU. Both can give A for different reasons.

## Control and data channels

In the [three-instruction experiment](cpu.md), writing a byte to a special address triggers a serial transmission. This is memory-mapped I/O (MMIO). The platform defines device register addresses. Reading ordinary memory usually retrieves a value. Reading some device registers also removes the head of a queue. Combining two reads into one can change behavior.

Routing bulk data through the CPU byte by byte ties it up. Direct memory access (DMA) lets devices transfer data to or from agreed buffers. The driver sets up an accessible address and length, then issues a start command. The device-visible DMA address may require a mapping. An application pointer alone does not supply it.

## Three facts to verify separately

|Event|What it establishes|What remains to check|
|---|---|---|
|Start command issued|Request submitted|Has the device finished?|
|Completion arrived|This device wrote memory|Is CPU access synchronized?|
|Required synchronization finished|CPU may read here|Do bytes match the request?|

This simplified model uses a noncoherent cache. By default the device finishes at time 3. Memory becomes B while the CPU's old copy still holds A. Following the protocol yields B. Change latency and a correct read follows completion time. Later synchronization cannot correct an A already returned by an early read.

[[run:device]]

:::note dropdown Why show two copies?

Two variables represent CPU and device views of one location. Assignment after synchronization models visibility only. Hardware may provide coherence, or drivers may need APIs specific to mapping type and direction. Even coherent hardware requires correct ordering of descriptors and start notifications.

The diagram always shows stale data as one possible outcome of violating the protocol. An early read might see B. One lucky result provides no proof of correctness.
:::

## Decisions people must retain

An agent can vary notification delays in simulation and outline send, receive and recovery steps. Consult the device manual to confirm buffer ownership, completion conditions and reuse rules. If a timed-out request can still finish, its data might reach the next student's record. Label requests with distinct sequence numbers and verify late notifications, synchronization and read order on a copy. Quarantine mismatched buffers. Confirm device access has stopped before considering reuse.

Read Linux's [device access interfaces](https://docs.kernel.org/driver-api/device-io.html) and [DMA mapping guide](https://docs.kernel.org/core-api/dma-api-howto.html), then compare [virtual addresses](pages.md).
