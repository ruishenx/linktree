---
title: "How do switching transistors add 7 and 1?"
nav: "02 Switches to adders"
order: 20
---

Four identical circuits suffice to add 7 and 1. Watch the diagram, then disconnect the middle carry wire. The result falls from 8 to 4. Try 1 plus 1 and the faulty machine gets it right again. How can a passing example conceal a fault?

## From voltages to Boolean operations

Digital circuits treat a low voltage range as 0 and a high one as 1, leaving an indeterminate region between. Think of transistors as voltage-controlled switches. In a static CMOS inverter a p-type transistor connects the output to supply above and an n-type transistor connects it to ground below. With a steady low input the upper device conducts, the lower turns off and the output approaches high. High input reverses this. That gives NOT.

Two n-type transistors in series conduct to ground only when both inputs are high. Pair them with parallel p-type pull-ups to get NAND. Add an inverter for AND. Other arrangements give OR, XOR and more. We consider settled logic values and ignore charging and discharging.

## Each bit answers two questions

Adding input bits $x,y$ and carry-in $c$ gives 0, 1, 2 or 3. Dividing by 2 yields the current bit as remainder and the carry-out as integer quotient.

|Ones among three inputs|0|1|2|3|
|---|---:|---:|---:|---:|
|Sum bit|0|1|0|1|
|Carry-out|0|0|1|1|

XOR detects odd parity, so the sum bit is `x ^ y ^ c`. Carry occurs when both inputs are 1 or when exactly one is 1 and a carry arrives. Copy this full adder four times, connecting each carry-out to the next carry-in, to make a ripple-carry adder.

[[run:logic]]

Set both operands to 15 in the code. The low bit generates a carry. Each later stage receives three ones. The low four bits are 1110 with one final carry, giving 16 plus 14.

:::note dropdown Why does the broken wire cost four?

The carry from bit 1 to bit 2 represents $2^2=4$. For 7 plus 1 the lowest bit produces 0 and a carry. Bit 1 does likewise. Disconnect the wire and bit 2 sees only its original 1, leaving 4. Including the fifth bit, losing that carry costs exactly four whenever it occurs. Displaying only four bits adds wraparound to consider.
:::

## Let an agent check the circuit

Four-bit unsigned inputs give only $16\times16$ combinations. Ask the agent to simulate all, compare five-bit results against independent integer addition, then break a wire deliberately to verify detection. People fix widths, carry output and reuse scope. A shared adder may compute addresses too, so missed faults can change where data comes from. Save any failing input and trace the first divergent bit.

Compare [CMOS switch networks](https://computationstructures.org/notes/cmos/notes.html) with [Nand2Tetris Boolean arithmetic](https://www.nand2tetris.org/project02). Continue to [when to save results](clock.md) and [whether they arrive on time](timing.md).
