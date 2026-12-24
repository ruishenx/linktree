---
title: "When do instruction bits name a register or encode an offset?"
nav: "Instruction formats and addresses"
order: 31
---

Store a byte at address 4092. Register x1 already holds 4096, so `sb x2, -4(x1)` suffices. Yet reading bits 11 through 7 as a register number gives 28. Where did x28 come from?

## Identify the format before reading fields

An instruction set architecture (ISA) specifies visible operations and results for software and processor designers. Formats assign different meanings to the same bits. In the [CPU experiment](cpu.md), `addi` adds a constant to one register and writes a destination register. `sb` takes two source registers for base address and data and writes memory or a device.

|Bits|I-type ADDI|S-type SB|
|---|---|---|
|31–25|Upper seven constant bits|Upper seven offset bits|
|24–20|Lower five constant bits|Data register|
|19–15|Source register|Base register|
|14–12|Function code|Function code|
|11–7|Destination register|Lower five offset bits|
|6–0|Opcode|Opcode|

Fixed register positions simplify decoding. SB has no register writeback, freeing the destination slot for offset bits. The diagram colors register numbers green and both offset fragments blue.

[[run:isa]]

Separating base and offset lets a short program process many rows. For 16-byte rows with the target in the third byte, use fixed offset two. Advance the base by sixteen for each row. Inserting a new field at the front leaves compiled instructions using the old offset until readers are updated too.

:::note dropdown Encode and decode a negative offset by hand

Twelve-bit two's complement spans −2048 through 2047. The unsigned pattern for −4 is $4096-4=4092$. The upper seven bits are ones and the lower five `11100` equal 28. Reassemble as $127\times32$ plus 28 to get 4092. The high bit is set, so subtract 4096 to recover −4 before adding the base.

Taking 4092 directly as the offset gives address 8188, exactly 4096 too high. Slide to zero and both methods agree again. Positive offsets alone would hide this bug.
:::

## Choose checks with independent failure modes

Changing the data source from x2 to x3 should preserve the target address. Increasing the offset from 31 to 32 clears the low five bits and increments the upper seven, moving the address by just one. This model only computes addresses, without writing or checking availability.

An agent can enumerate all 4096 offsets in an isolated directory and check encode/decode round trips. Both routines might invert the same field. People should fix the ISA version and compare machine words for −2048, −1, 0, 31, 32 and 2047 against an independent assembler. On discrepancies keep both encodings and withhold the suspect encoder from the shared toolchain.

See [RISC-V instruction fields](https://github.com/riscv/riscv-opcodes) and [RV32I formats](https://docs.riscv.org/reference/isa/v20260120/unpriv/rv32.html), then review [two's complement and width](numbers.md).
