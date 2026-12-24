---
title: "Why can a correct function fail to return to its caller?"
nav: "Calling conventions and stack frames"
order: 72
---

Main calls the scoring function at address 100. That function calls a bonus helper at 208. Each call instruction occupies four bytes. The helper should return to 212 and the scoring function to 104. Which address survives if both use the same register?

## Agreements beyond function signatures

Source code may specify one integer input and one integer output. Separately compiled machine code must also agree where those numbers go, who saves context and which registers to restore on return. These binary cooperation rules form part of the application binary interface (ABI).

Under the common RISC-V integer convention, `a0` can pass the first simple integer argument and return an integer result. `ra` holds the return address and `sp` points to the stack top. Each call can acquire and release a temporary stack frame for saved registers, locals or arguments.

## Check the result and the return separately

1. Keep nesting enabled without saving the return address. Given 70, the helper computes 75 and returns to 212. The scoring function still points to 212 when it returns.
2. Enable saving. The stack pointer drops from 1024 to 1008, preserving 104 before the call. Restoring the address and stack pointer at the end gives the right score and destination.
3. Disable both nesting and saving. Adding five locally leaves `ra` intact. This explains how a working simple function can break after adding one logging call.

[[run:abi]]

:::note dropdown Who must save which registers?

A caller needing its original `ra` after another function returns must arrange to save it before calling. A function using callee-saved registers like `s0` must restore their original values before returning. Standard RV32I and RV64I integer conventions require 16-byte stack alignment. The 16-byte allocation here says nothing about return-address length.

Addresses and call widths are illustrative. The experiment runs no machine code and omits compressed instructions, tail calls and inlining. Compilers can omit frames or preserve context by other valid means.
:::

Add another call on paper. The deepest function needs only its immediate caller's continuation. Each outer call retains its own return address and restores it in reverse order. Recursive calls can keep distinct locals and arguments even when every level runs identical code.

## Who is affected by a library upgrade?

Ask the agent to inventory shared-library callers and differences in argument types, structure layout and exported symbols. People decide whether to maintain the old ABI or release a new interface. Keep an old caller unmodified and link it to each implementation. Check input, output, return location and stack pointer. Success after rebuilding both sides alone cannot establish compatibility with old programs.

[RISC-V calling convention](https://github.com/riscv-non-isa/riscv-elf-psabi-doc/blob/master/riscv-cc.adoc) · [Cornell illustrated function calls](https://www.cs.cornell.edu/courses/cs3410/2025fa/notes/asm-call.html) · [Link stage](compiler.md)
