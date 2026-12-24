---
title: "Why can two processes use the same address without seeing each other?"
nav: "Virtual addresses and page tables"
order: 41
---

A teacher and student each open a program. Both read address 37. The teacher might see the class total while the student sees one row. Along with the address the machine needs the caller's identity and whether it wants to read or write.

## Do pages and frames correspond one to one?

Divide program-visible virtual space into equal pages and physical memory into frames of the same size. A page table records each virtual page's frame and permitted access. Two processes can use separate tables, and several mappings can refer to one frame.

Here each process has 64 virtual bytes in 16-byte pages. Divide 37 by 16 to get page 2 with offset 5, numbering from zero. Process A maps that page to frame 7, yielding physical address $7\times16+5=117$. Process B uses frame 4, yielding 69.

|Request|A|B|What differs?|
|---|---|---|---|
|Read 37|117|69|Different frames|
|Read 21|53|53|One shared read-only frame|
|Write 21|Denied|Denied|Same mapping, different operation|
|Read 48|Unmapped|Unmapped|No target frame yet|

[[run:pages]]

This explains why passing a numeric pointer between processes rarely substitutes for copying data or creating an explicit shared mapping.

:::note dropdown Can page table lookups be slow?

A flat table for 32-bit virtual addresses with 4096-byte pages uses 12 offset bits and 20 page-number bits. At four bytes per entry, it costs $2^{20}\times4$ bytes, or 4 MiB, even for programs using only a handful of pages.

Multilevel tables avoid allocating lower levels for large unused regions. Processors often cache recent translations in a translation lookaside buffer (TLB). A TLB miss can proceed to a table lookup. A denied or missing mapping raises a separate issue. For legitimate page faults the OS can sometimes allocate or load data and retry the instruction. This diagram checks current mappings only, omitting paging activity, copy-on-write and the TLB.
:::

## One permission bit can have the greatest impact

If one process gains write access to a shared read-only frame, other mappings may see its changes. An agent can inventory affected mappings and read/write tests. People determine who needs sharing, who can write and when to revoke access.

Test the table on a copy, then check both sides after revocation. If supposedly independent data becomes visible, stop expanding access, restore the mapping and investigate the sharing. Memory isolation alone cannot enforce grade permissions. Both users may reach the same service process.

Compare [OSTEP's paging introduction](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-paging.pdf) with [Linux page tables](https://docs.kernel.org/mm/page_tables.html). Explore [cache hits](memory.md) and [device addresses](device.md).
