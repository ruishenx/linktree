---
title: "Build a language model without neural networks"
nav: "Start with counts"
order: 11
---

**If we know what usually follows 吃 (eat), do we need attention?** Try the cheaper approach first. Treat each adjacent character pair as a directed edge. Add one to its weight per occurrence.

## From edge weights to probabilities

From 吃, one edge each leads to fish, meat, grass and rice. Given previous character $u$, let $C(u,v)$ count consecutive pairs. Then

$$\widehat P(v\mid u)=\frac{C(u,v)}{\sum_w C(u,w)}.$$

A zero denominator means there is no empirical distribution. Return “unseen” for now. Add three more copies of the kitten sentence below. This predictor now favors fish even for the bunny because it only sees the last character.

[[run:bigram]]

:::tip dropdown Complexity, smoothing and longer prefixes

Scanning $N$ characters with average constant-time hash updates builds a sparse table in expected $O(N)$ time. Space depends on distinct pairs and is bounded by $O(\min(N,V^2))$. Add $\alpha>0$ to each candidate count and $V\alpha$ to the denominator. This additive smoothing gives unseen combinations positive probability but cannot recover the lost subject.

Using the last $k$ characters yields up to $V^k$ contexts. Even storing only observed prefixes puts “big cat likes to eat” and “kitten likes to eat” in different cells. Neural networks share parameters across similar contexts, risking inappropriate analogies.
:::

**Exercise.** Construct two prefixes with identical last three characters and different correct answers. The four examples share just 爱吃 (likes eating). Append 一 (one) and assign different measure words. If identical prefixes occur with both answers, any deterministic predictor must miss at least once.

See [Jurafsky and Martin on statistical language modeling](https://web.stanford.edu/~jurafsky/slp3/) and [makemore's character-level implementation](https://github.com/karpathy/makemore).
