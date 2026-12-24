---
title: "How can the same addition both overflow and fit?"
nav: "Integer ranges"
order: 12
---

A prize table tracks items collected by each group. Its counter goes from 7 to 8, yet the display jumps to −8. Ask how many bits the programmer reserved and how the program interprets the leftmost one.

## Two weights on the same wire

Four bits give sixteen patterns. Assigned to nonnegative integers, they cover 0 through 15. In two's complement the top bit weighs $-8$, the rest 4, 2 and 1, giving −8 through 7. Thus `1111` means $-8+4+2+1=-1$. Read the pattern as unsigned $u$, then subtract 16 if the top bit is 1.

|Raw inputs|Low four bits|Unsigned|Two's complement|
|---|---|---|---|
|7 plus 1|1000|8, correct|Expected 8, reads −8|
|15 plus 1|0000|Expected 16, reads 0|−1 plus 1, correct|
|8 plus 8|0000|16, out of range|−16, out of range|

Set the sliders to each example, then switch interpretations. The low four bits and carry into bit five stay unchanged. What changes is the mathematical result used for comparison. Using carry alone to detect signed overflow misses the first row and falsely flags the second.

[[run:numbers]]

Even if each score fits in a byte, its sum may need more space. Forty students scoring up to 100 can total 4,000. Eleven unsigned bits reach only 2,047, so reserve at least twelve. For multiple classes, work backward from the largest aggregate.

:::note dropdown An extra check when moving from the circuit to C++

Unsigned arithmetic is modular at the type's width. When signed addition exceeds the computation type's range, C++ gives no guarantee of the wraparound shown here. Narrow types may first promote to `int`. Check the actual expression type. Assume both a and b are nonnegative `std::uint32_t` values.

```cpp
auto top = std::numeric_limits<std::uint32_t>::max();
if (b > top - a) return false;
out = a + b;
return true;
```

Subtracting before comparing rejects overflow before addition. If inputs can be negative, derive a separate lower-bound check. Business rules still have to set the maximum prize count.
:::

## Types are long-term commitments

Ask the agent to locate widths in counters, aggregations and database fields and propose wider types. People decide whether overflow should report an error, saturate or wrap. A circular counter may deliberately wrap. Scores and prize counts usually warrant errors. Widening only the calculation leaves wrong readbacks when storage still uses a narrow field.

Compute expected values independently in wider integers. On a temporary copy, test one below the limit, the limit itself and one above, then reopen the file and compare. On silent truncation, pause writes and retain raw records. The low bits cannot reveal how many times the counter wrapped.

Read [integer types in the C++ draft](https://eel.is/c++draft/basic.fundamental) and [numeric_limits on modular arithmetic](https://en.cppreference.com/w/cpp/types/numeric_limits/is_modulo.html). Next take a [four-bit adder](logic.md) apart into gates.
