---
title: "When a model says “lemon scent,” what did it smell?"
nav: "Smell and taste"
order: 94
---

**A lemon photo, molecular structure and sensor readings may prompt similar descriptions.** Only on-site sampling provides direct evidence about this particular air or liquid sample. Even with readings, rule out interference and instrument drift.

## Identify the actual input

|Input|Possible question|Still missing|
|---|---|---|
|Photo or text|How does this fruit usually smell?|Does this drink actually contain the corresponding compounds?|
|Atoms and chemical bonds|Which words do people commonly use for this molecule?|Presence, concentration and mixing with other substances on site|
|Gas sensor array|Under calibrated conditions, which samples produce similar responses?|Evidence for new devices, long-term drift and unfamiliar mixtures|
|Liquid sensor signals|Do the selected drink samples differ?|How temperature, mouthfeel, smell and personal preferences combine into flavor|

## Build a first classifier with two readings

Let reference samples be $A=(2,6)$ and $B=(7,2)$. New reading $z=(3,6)$ has distance 1 to A and $\sqrt{32}$ to B, favoring A. Add a rule to reject when all reference distances exceed 2.

Set X-channel drift to 2. The observation becomes $(5,6)$, now 3 from A and $\sqrt{20}$ from B. Without rejection A still wins, yet the instrument has left its original acceptance region. **The reading changed while the sample may have stayed identical.**

[[run:scent]]

:::note dropdown Can we compare channels with different units directly?

If one channel reads around 1000 and the other 0.1, raw Euclidean distance may be dominated by the first. Estimate means and standard deviations by channel on training batches and transform each dimension to $z_j=(x_j-\mu_j)/\sigma_j$. Remove constant channels or handle them separately. With few samples, thresholds strongly affect false classifications and rejections.

Test same-day random samples, later batches only, then a different instrument. Freeze scaling and rejection thresholds during training and validation. Reserve unseen batches for testing. A decline on later batches suggests time-related shift. A decline across instruments suggests checking cross-device calibration. Neither decline uniquely identifies its cause.

The [UCI gas sensor drift dataset](https://archive.ics.uci.edu/dataset/224/gas) contains 13,910 measurements of six gases from 16 chemical sensors. Use it to practice batch splits. The diagram uses two constructed channels without training on that dataset.
:::

## From molecular structure to odor words

In the [principal odor map paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC11898014/), a model predicts human descriptions from molecular structure. Atoms are graph nodes and bonds are edges. Each round aggregates neighboring information. After several rounds, pool into a molecular vector to predict multiple simultaneous odor labels.

As with [word embeddings](embedding.md), the objective shapes vector space and samples described similarly may end up nearby. This route predicts descriptions given structures. Adding two component vectors cannot directly establish a mixture's smell. Compare the [Google Research illustration](https://research.google/blog/digitizing-smell-using-molecular-maps-to-understand-odor/) and [third-party OpenPOM reproduction](https://github.com/BioMachineLearning/openpom).

## What an electronic tongue measures

A [Penn State experiment](https://www.psu.edu/news/research/story/matter-taste-electronic-tongue-reveals-ai-inner-thoughts) fed electrical responses from liquid contact with sensors to a neural network, comparing drink categories, coffee blends and milk diluted to different degrees. See the [Nature paper](https://doi.org/10.1038/s41586-024-08003-w). The device classifies or estimates properties of samples. A language model turning numbers into tasting notes cannot establish an experience of sourness or sweetness.

**When a headline claims “AI can smell and taste,”** find the sampling procedure, trained classes, whether instruments changed and whether unfamiliar samples can be rejected. Without those details, narrow the claim to what the paper tested. Return to [multimodality](multi.md) to see how results reach a language model.
