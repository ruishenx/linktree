---
title: "Which instruction makes A appear on the terminal?"
nav: "03 CPU fetch and execution"
order: 30
---

Writing one character on this simulated board takes three instructions. Predict how many machine words change when you replace 65 with 66. Switch between A and B and compare the states at PC 0, 4 and 8. Only the middle instruction changes, yet the last sends a different byte.

## Inventory a tiny computer

The program counter, PC, holds the address of the next instruction. Registers keep a few numbers close at hand. RV32I has 32 integer registers of 32 bits each. `x0` always reads zero. We initialize the others to zero too, but they can change.

Instructions live in a separate read-only array. On the data side address 0 goes to RAM and `0x10000000` to a simulated serial port. Each instruction occupies four bytes. Sequential execution advances PC by four until the simulator stops at 12.

```asm
lui  x1, 0x10000
addi x2, x0, 65
sb   x2, 0(x1)
```

1. Fetch the first instruction. `lui` places the immediate in the upper twenty bits and fills the bottom twelve with zeros. Now x1 holds the device address.
2. Next `addi` adds 65 to x0 and writes x2. The terminal has received nothing yet.
3. Finally `sb` adds offset 0 to x1 and writes the lowest eight bits of x2 there. The serial port receives `0x41` and the terminal renders A by convention.

[[run:cpu]]

An easily missed detail is that the second instruction never reads x1 from the first. Their inputs are independent. The third needs both x1 and x2 ready. Running too soon risks the wrong address or data. Such dependencies determine what can overlap.

:::note dropdown Find fetch, decode, execute and writeback in the source

`program[pc/4]` fetches the instruction word. Its low seven bits, `w & 127`, distinguish these three operations. For the first two formats `w >> 7 & 31` extracts the destination register. For `addi`, shifting right twenty bits gives the signed constant. Stores interpret these bits differently, as [instruction encoding](isa.md) explains.

This program implements only the fields needed here, with incomplete function-code checks. Real devices may require waiting until ready. The model omits clock cycles, operating systems, font rendering and exceptions.
:::

## Distinguish two blank screens

Select only the RAM destination. The last byte goes to memory. Reset and select only writing to the zero register. A serial transmission still happens, but sends an invisible zero. The visible character `0` would require 48.

Have an agent produce state comparisons after every instruction. Supply the board address map and expected transmission event yourself. Compare PC, destination register, address and byte in an independent simulator. Pause device tests at the first discrepancy. Before reuse across boards, remember that the serial address belongs to the board design.

Check [RV32I semantics](https://docs.riscv.org/reference/isa/v20260120/unpriv/rv32.html) and the [Ripes visual processor](https://github.com/mortbopet/Ripes). Follow [device registers](device.md) and [overlapping instructions](pipeline.md).
