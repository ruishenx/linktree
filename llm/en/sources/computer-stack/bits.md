---
title: "How can eight bits mean both 65 and A?"
nav: "01 Bits and bytes"
order: 10
---

An `A` can mean a grade on a report card. A program can add the same byte to a number. Turn off the selected bit flip to see `01000001`. Turn it back on and the letter becomes lowercase. **The circuit changed one position. The character table gives that change its meaning.**

## Why count from the right?

At an agreed instant, a signal wire can represent two states, one bit of information. We group eight bits into a byte. Two choices per position give $2^8=256$ combinations, numbered from zero through 255.

|Bit|7|6|5|4|3|2|1|0|
|---|---|---|---|---|---|---|---|---|
|Weight|128|64|32|16|8|4|2|1|
|A|0|1|0|0|0|0|0|1|
|a|0|1|1|0|0|0|0|1|

Add the weights of columns containing 1. A gives $64+1=65$ and a gives $64+32+1=97$. Grouping four bits at a time, `0100` and `0001` give 4 and 1, written `0x41`. The prefix `0x` indicates hexadecimal, where $4\times16+1$ still equals 65.

## Change one position and leave the rest alone

Shift 1 left five places with `1 << 5` to get the mask `00100000`. XOR `^` preserves bits where the mask is 0 and flips bits where it is 1. Start at 97 to get 65. Then choose bit 0 to see 97 become 96. Flipping a set bit subtracts its weight.

[[run:bits]]

Eight bits limit how many states you can distinguish, while you choose their meaning. Give each of eight courses one bit in a roster entry. If 1 means submitted and 0 means outstanding, 65 marks courses zero and six complete. A late submission should set its bit to 1. Toggling twice could erase that submission, so use bitwise OR.

:::note dropdown How do you isolate a single bit and check it?

Shift the byte right by $i$ so the selected bit is rightmost, then apply bitwise AND with `1`. For bit 6 of 65, the shift yields 1 and the low bit is 1. For bit 5 it yields 2 and the low bit is 0. The function `cellsFor` does this for every bit.

Bit numbering and byte order in multibyte integers are separate issues. A little-endian machine stores `0x34` at the lower address for `0x1234`, a big-endian machine stores `0x12` there. Labeling bit 0 within a single byte requires no knowledge of the other byte.
:::

## A first task for an agent

Ask it to exhaust all 256 values and eight bit positions on a copy. Supply independent criteria first. The absolute difference between input and output must equal the selected weight, and flipping twice must restore the original. A program that does nothing would pass the second test alone.

Keep bit 5 flipping out of general bulk renaming. It switches case for English letters but changes digit `0` from 48 to 16. Have a person specify editable fields. Discard the copy if identifiers such as student IDs change. One interpretation rule can affect an entire grade level.

Look up 65 and 97 in [RFC 20's character table](https://www.rfc-editor.org/rfc/rfc20). For the link between voltage and bits, see [digital abstraction in Computation Structures](https://computationstructures.org/notes/digitalabstraction/notes.html). Then compare [bytes per Chinese character](encoding.md) and [integer interpretations of a bit pattern](numbers.md).
