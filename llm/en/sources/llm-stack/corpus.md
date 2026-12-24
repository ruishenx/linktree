---
title: "How to put genuinely new problems in the test set"
nav: "Cleaning and leakage"
order: 12
---

Split a tutorial into ten pages, train on nine and test on one. Even with no verbatim overlap, the test page may simply ask for the answer just given in training. The diagram separates article letters from page numbers to compare two splits.

## An auditable data pipeline

|Stage|Keep|Catch mistakes|
|---|---|---|
|Acquire|Source, time, permitted uses, version|Quarantine unclear sources before training|
|Extract and normalize|Original location, parser version, lengths before and after cleaning|Spot-check formulas, tables, Chinese punctuation, whitespace and code indentation|
|Group and deduplicate|Family ID for the original, mirrors, rewrites and Q&A variants|Check overlap in question sources between train and test and log false deletions|
|Split and sample|Separate manifests for training, tuning validation and final testing|Isolate by date or source and compare coverage by category|
|Pack inputs|Token IDs, document boundaries, loss masks|Decode a batch and check joins for accidental crossover|

[[run:corpus]]

## Can synthetic data degrade a model?

Suppose rice accounts for just 1% of answers. If each round retains only the most common answer and replaces all prior material, rice disappears immediately. Keeping original samples and adding verified new problems produces a different distribution. A [recursive training study](https://arxiv.org/abs/2404.01413) compares replacement and accumulation. The [Phi-1.5 technical report](https://arxiv.org/abs/2309.05463) illustrates targeted synthesis. One condition cannot predict every outcome.

:::note dropdown Why more data may add little independent information

Make 10,000 copies of each sentence. Token count grows 10,000-fold without a single new continuation. A common first pass hashes normalized text exactly, then compares sets of shingles by intersection over union for near duplicates. A low threshold may mistakenly remove invoices differing only in amount. This code demonstrates family separation. Large-scale near-duplicate retrieval takes more than a few string comparisons.
:::

Read [Google Research's deduplication paper](https://arxiv.org/abs/2107.06499) and its [public implementation](https://github.com/google-research/deduplicate-text-datasets).
