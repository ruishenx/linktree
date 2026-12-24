---
title: "Why finding a score of 60 does not locate the first pass"
nav: "Binary search and boundaries"
order: 81
---

Eight sorted scores are 40, 55, 60, 60, 60, 70, 80 and 95. The pass mark is 60. Midpoint index 4 holds exactly 60. Returning 4 and subtracting it from the count misses two earlier ties. **We want the first qualifying position.**

## Turn scores into truth values

Starting at index 0, compare each score with 60. Two false values precede six true values. Find the boundary by maintaining indices `l` and `r`. All positions before `l` are false and all from `r` onward are true. Initially `l = 0` and `r = 8`, so both known regions are empty. Endpoint 8 is a possible answer but an invalid index for reading scores.

|Current range|Probe|Decision|Remaining range|
|---|---:|---|---|
|[0, 8)|4|60 qualifies, first true may be earlier|[0, 4)|
|[0, 4)|2|60 qualifies|[0, 2)|
|[0, 2)|1|55 fails|[2, 2)|

The search range is empty, the known regions meet and the answer is 2. Keep a qualifying probe as the right boundary. Advance the left boundary beyond a failing probe or a one-element interval could stall forever.

[[run:search]]

## Three counterexamples

Switch to strictly greater. The first position becomes index 5 and only three qualify. Restore the original rule and raise the threshold to 100. The answer is endpoint 8. Finally restore 60 and move 55 after 80. A scan finds the first pass but index 6 still fails. Even if binary search happens to find that same start, `8 − start` no longer counts passes.

:::note dropdown Complexity and library preconditions

Each round removes at least half the remaining length, requiring at most $\lceil \log_2(n+1)\rceil$ comparisons. An empty array starts with equal boundaries. Our array supports constant-time jumps to the midpoint. Forward-only iterators may need linear movement despite logarithmic comparisons.

A fixed threshold requires only a false-then-true partition. For varying thresholds full sorting is a reusable sufficient condition. C++ provides `std::lower_bound` to find the first element at least as large as the target.
:::

## Write an independent answer without binary search

Move a pointer from the far left until a score reaches the threshold. Return the length if none qualifies. This slower method provides an independent answer for small cases. The following C++ implementation handles empty arrays too.

```cpp
std::size_t reference(const std::vector<int>& a, int x) {
    std::size_t i = 0;
    while (i < a.size() && a[i] < x) ++i;
    return i;
}
```

If the product requires strictly greater scores, the scan must skip every tie at the threshold. State the comparator in a sentence and list outcomes for equal, less and greater to reduce the risk of both implementations sharing a boundary mistake.

Have an agent enumerate small sorted arrays and compare against scanning. People decide whether absences count toward the divisor and all ties qualify. When ordering or absence representation changes, check historical reports by scanning and pause statistics relying on this boundary.

[C++ lower_bound](https://en.cppreference.com/w/cpp/algorithm/lower_bound.html) · [Python bisect](https://docs.python.org/3/library/bisect.html) · [Lookup costs](algorithm.md)
