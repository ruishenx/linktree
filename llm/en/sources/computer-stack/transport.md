---
title: "What does TCP acknowledge when a segment goes missing?"
nav: "Byte numbers and retransmission"
order: 91
---

Split `ABCDEF` into three segments carrying `AB`, `CD` and `EF`. The second disappears and the third arrives ahead of it. The receiver can buffer later data but cannot deliver `ABEF` as the original. **TCP delivers an ordered byte stream, so the gap must close first.**

## The acknowledgment points to the next byte

Assume an established connection with the first data byte numbered 100. The first segment covers the half-open interval $[100,102)$, making 102 next. A cumulative ACK of 102 means the receiver has received all preceding data in sequence.

|Event|Contiguous bytes received|ACK|
|---|---|---|
|AB arrives|AB|102|
|CD lost|AB|Loss itself generates no new acknowledgment|
|EF arrives and is buffered|AB|102|
|Retransmitted CD arrives|ABCDEF|106|

Switch to losing the final acknowledgment. The receiver has all six bytes. The sender only knows the first four were acknowledged. After timeout it resends EF. The receiver detects the duplicate by sequence number and the application gets just six bytes. Change segment length to 3 and notice that ACK advances by bytes.

Find `known` and `next` in the code. The first counts bytes the sender knows are acknowledged. The second counts contiguous bytes actually received. They are 4 and 6 when the last acknowledgment disappears. Even endpoints following the protocol can temporarily know different things.

[[run:transport]]

:::note dropdown When to retransmit

The sender maintains a retransmission timer for unacknowledged data. Round-trip time varies with congestion, so a tiny fixed timeout could trigger repeated retransmissions while the original remains in transit. The standard algorithm considers smoothed round-trip time and variation, backing off after repeated timeouts. Signals such as enough duplicate acknowledgments can sometimes reveal loss sooner.

Here each arrival triggers an immediate ACK, out-of-order data stays buffered and at most one loss is recovered by one timeout. One duplicate acknowledgment alone cannot establish fast retransmission. We omit handshakes, windows, congestion control, selective acknowledgment and sequence wraparound.
:::

## Reliable transport can still yield a failed submission

Server TCP can acknowledge bytes before the application parses the assignment. Invalid format or storage failure may follow ACK 106. Conversely, the server might save successfully while the receipt never reaches the browser. Sending identical data on a new connection creates a fresh stream. TCP cannot infer a retry of the same assignment.

An agent can enumerate losses and duplicate arrivals and compare results byte for byte. The business owner separately defines success, perhaps requiring a submission ID and readable matching version. On a missing receipt, query by ID and show “Pending verification” until confirmed. See [retries and idempotency](retry.md) for avoiding duplicate entries.

See [RFC 9293 §3.4](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.4) for sequence numbers and [RFC 6298 §2 and §5](https://www.rfc-editor.org/rfc/rfc6298.html) for timers. Return to [packets and routing](network.md).
