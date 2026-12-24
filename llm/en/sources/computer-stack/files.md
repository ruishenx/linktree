---
title: "Where does a file begin, and which version survives a power cut?"
nav: "06 File systems and recovery"
order: 60
---

Append B to a file containing A. Reopen it and you see AB. **The file may claim a new block while the free-space map still lists that block as available.** This is harder to spot than a missing B. Today it reads correctly. Tomorrow another file could overwrite B.

## The records behind a file

Storage devices operate on blocks. File systems map byte positions to block numbers, maintain metadata such as length, owner and permissions, and track free space. To read a path, a directory associates the name with a file identifier, then metadata locates the contents. Implementations can use trees to manage contiguous block ranges.

Here each block holds one character. Block 7 contains A and block 8 is free. Appending B requires three consistent facts.

1. Block 8 contains B. Keep unprepared content away from readers.
2. The last block becomes 8 and the file length grows from one to two.
3. The allocation bitmap marks block 8 occupied so future allocations skip it.

Disable journaling and cut power after two writes. Only the first two conditions hold. The third write makes the update safe. Without journaling there are just three required writes, so later cutoffs give the same result.

[[run:files]]

## Record how to repair the update first

Enable metadata journaling and compare power loss after writes 2, 3 and 4. First persist B. Then log the new mapping and bitmap. Third, mark the group committed. **After commit, recovery can replay the journal even if only half the home locations were updated.** Before commit this model leaves those locations untouched and restarts with A.

:::note dropdown What if recovery loses power too?

Setting block 8 to occupied twice gives the same result. Toggling bit 8 twice restores the starting value. We log explicit target values and reclaim the journal only after all home locations are stable. Real systems must detect incomplete entries, handle stale logs and enforce write ordering. We assume complete single-block writes in known persistence order, omitting drive caches and torn writes.
:::

Another subtle fault appears if the unjournaled path allocates block 8 before updating the mapping. A crash can leave the bitmap showing an occupied block that no file can reach. Repeated leaks can fill a disk even when users see no large files.

## What evidence establishes successful recovery?

Let an agent enumerate crash points on an image isolated from production. Independently scan all file-referenced blocks and all allocated blocks for duplicates and omissions. Check actual file contents too. People decide tolerable data loss in time and which acknowledged commit counts. On conflict preserve the original image, stop writes and recover on another copy. A single-disk journal cannot replace an independent backup.

[OSTEP file system implementation](https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf) · [Crash consistency](https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf) · [Confirming flushes from an application](durability.md)
