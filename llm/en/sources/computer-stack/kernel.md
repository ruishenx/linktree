---
title: "How a write travels from a user program into the kernel"
nav: "05 Operating systems and processes"
order: 50
---

Two assignments run through the same evaluator. A and B both request a write to “file 3.” **File descriptor 3 is an index in the current process's table.** A's 3 may point to a temporary log while B's 3 may be closed. The number alone tells you little about which file you can change.

## One program, two processes

The on-disk program specifies instructions. At launch the OS arranges virtual address space, resources and an entry point. Each running instance is a process. Threads within it have individual registers and execution positions while sharing address space and open files.

Ordinary instructions compute grades directly in user mode. Protected devices and files require system services. In the RISC-V teaching system xv6, user code puts a call number and arguments in designated registers and executes `ecall`. The processor transfers control to a predefined kernel entry. The kernel saves context, dispatches the service, checks the request and returns a result. **The privilege level can change while the process stays the same.**

## Predict the last byte first

The diagram limits readable user addresses to 100 through 107. Each character occupies one ASCII byte and the output accepts only whole requests.

1. Write three bytes from 105. Addresses 105, 106 and 107 produce ABC.
2. Raise the count to four. The first address remains legal but the last, 108, is unreadable.
3. Restore three bytes and disable output writes. A valid source still needs an authorized destination.

[[run:kernel]]

:::note dropdown Why check length by subtraction?

Let `end` be the exclusive upper bound and length positive. First check `base ≤ start < end`, then `n ≤ end − start`. This avoids computing a potentially overflowing `start + n` in fixed-width unsigned arithmetic. Real address ranges may cross pages, gaps and permissions. Kernel user-memory access mechanisms handle them segment by segment.

Linux `write` may accept only part of a request. Returning 2 means two bytes were accepted. Resume with the third byte and the remaining length. Repeating the whole request duplicates data. Success also gives no guarantee of [durability](durability.md). This experiment omits short writes.
:::

## Who controls process access?

Ask an agent to generate synthetic boundary, invalid-descriptor and short-write tests. **People choose the evaluator's identity, writable directories and isolation of grade records.** One shared launch configuration affects every later submission. Independently repeat a request under restricted and authorized identities, checking return values, output and target files. If an unauthorized target changes, retire that configuration until least privilege is restored and retested.

[MIT xv6 trap handling](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/trap.c) · [Linux write manual](https://man7.org/linux/man-pages/man2/write.2.html) · [Next, scheduling](scheduling.md)
