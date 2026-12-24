---
title: "Why did editing the source leave the result unchanged?"
nav: "07 Compilation, assembly and linking"
order: 70
---

The bonus changes from 2 to 5. Relinking succeeds, yet a score of 70 still becomes 72. Break the build into inspectable files. **A linker can resolve a function even when its implementation comes from older source.**

## Track two translation units into one program

`main.c` calls `score(70)` using a declaration for parameter and return types. `score.c` defines the function using macro `BONUS` from `bonus.h`. A source file with its included contents becomes a translation unit after preprocessing. Follow a typical C toolchain.

|Stage|Observable result for the scoring unit|
|---|---|
|Preprocessing|Headers and macros expand, turning `return x + BONUS;` into `return x + 5;`|
|Compilation|Syntax and type analysis, intermediate representation and optimization lead to target assembly|
|Assembly|Assembly becomes machine code in an object file with symbols and sections|
|Linking|Unresolved symbols at call sites match definitions, addresses are assigned and relocations applied|

The loader maps relevant program segments into an address space. Dynamic linking may also occur. The diagram simulates one constant and one symbol resolution without invoking a local compiler.

## Create two distinct failures

Keep the old object file. Linking succeeds but the program still adds 2. Recompile the scoring unit to see 75. Then omit that unit from linking. Even with a correct object, the main program cannot find the implementation. Finally set the new value to 2 and see a stale artifact pass a coincidentally matching example.

[[run:compiler]]

:::note dropdown Inspect stages with GCC

In a copy containing only these teaching files, build in stages as follows. Each command takes the previous output as input. Compilers can also skip intermediate files on disk.

```sh
gcc -E score.c -o score.i
gcc -S score.i -o score.s
gcc -c score.s -o score.o
gcc main.c score.o -o demo
```

Include headers, generator inputs, compiler options and toolchain versions in cache decisions. Checking only `score.c` timestamps misses changed headers. Cross-file optimization can also defer work until linking.
:::

## Locate the first divergence

If the preprocessed output already contains the old constant, check header search paths and conditional compilation. If preprocessing is correct but the object is stale, find the actual output directory. If the object is current but the running program gives the old answer, verify link inputs and launch path. Each step narrows the search before you contemplate reinstalling the compiler.

## Who chooses what ships?

Have an agent reproduce on a copy and record every stage's inputs and outputs. People fix the trusted toolchain, options and release source. Build from scratch in an empty directory, compare against the incremental build on identical cases and change the header again to test dependencies. If behavior differs, quarantine the cache and release artifact and locate the missing [dependency graph](graph.md) edge.

[GCC stage options](https://gcc.gnu.org/onlinedocs/gcc/Overall-Options.html) · [Link options](https://gcc.gnu.org/onlinedocs/gcc/Link-Options.html) · [Calling conventions](abi.md)
