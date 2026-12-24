---
title: "How does an assignment packet find its next hop?"
nav: "09 Packets and routing"
order: 90
---

A student submits a 2 MB file. The network can send pieces without waiting for the first to reach its destination. Each device first answers one local question. **Through which interface and to whom should this packet go next?**

## Unpack three layers

Assume TCP, IPv4 and Ethernet without address translation. Transport adds ports, sequence numbers and other fields to application bytes. IP adds source and final destination addresses. The link layer adds addresses for this particular hop. Each layer carries the contents supplied by the layer above as its payload.

|Unit|Question|At a router|
|---|---|---|
|Ethernet frame|Which network interface receives the next hop?|Remove the old frame and build a new one for the outgoing link|
|IP datagram|Which host is the final destination?|Destination IP stays fixed here and TTL decreases by one|
|TCP segment|Which connection and which byte positions?|Ordinary IP forwarding needs no stream reassembly|

## From a table to the next hop

The router receives a packet for 10.0.2.9. The default route, 10.0.0.0/16 and 10.0.2.0/24 all match. The number after the slash specifies how many leading bits to compare. IPv4 uses 32 bits with eight per dotted decimal component. Matching 24 bits means matching the first three components.

Within this single table, choose the longest matching prefix. Change the third component from 2 to 3 and watch the exit change from computer lab to campus. Restore 2 and remove the lab route. A fallback still matches. **Selecting an exit cannot establish downstream reachability.** Set TTL to 1 and the router cannot forward this packet further.

Inspect `table` in the code. Each row gives the first component, prefix length and exit, with intermediate network values fixed for the demo. Edit the destination's first component from 10 to 11 to make both specific routes miss and the default win. This local integer comparison sends no data.

[[run:network]]

:::note dropdown Compare prefixes using division

Combine the four components from high to low into nonnegative integer $x$. With prefix length $p$, the rightmost $32-p$ bits may vary. Divide by $2^{32-p}$ and take the floor to discard them. A /24 contains 256 addresses. Changing the third component by one crosses a block. A /0 yields zero for every address. Division avoids JavaScript's special behavior when shifting by 32 bits.

Real forwarding also depends on policy, route validity and equal-cost paths. Ethernet commonly uses ARP to resolve the next hop's link address. Correct routing may still fail if the neighbor never responds. The diagram omits neighbor discovery, checksums, fragmentation and error messages.
:::

## Who should handle this step?

An agent can compare exits in bulk using anonymized routing table copies. The network owner independently selects four probe addresses inside the target subnet, in a neighboring one, off campus and in a zone that should remain unreachable. Check expected next hops, then decide which destinations may receive data. Stop on unauthorized rerouting, restore the last verified configuration and retest both sides of the boundary.

See [RFC 1812 chapter 5](https://www.rfc-editor.org/rfc/rfc1812.html) for forwarding and TTL and [RFC 826](https://www.rfc-editor.org/rfc/rfc826.html) for address resolution. After a missing segment, follow [TCP byte recovery](transport.md).
