---
title: "BPE merges frequent neighbors"
nav: "BPE by hand"
order: 21
---

Each character starts as one unit in the diagram. In round one, 爱 (love) and 吃 (eat) occur together four times, the most frequent pair. Replace all four with 爱吃. Length falls from 24 to 20. Round two has many ties. We choose the first pair encountered.

## Training and encoding are separate

1. In training, count adjacent pairs across the corpus. Choose one, replace non-overlapping occurrences left to right and append the rule to an ordered list.
2. For encoding, freeze that list. Merge new sentences in learned priority order without recounting or inventing IDs.
3. For decoding, map IDs back to fragments and join them in order. For byte units, decode the resulting stream at the end.

[[run:bpe]]

**Watch the boundary.** `aaa` contains two adjacent `aa` pairs. Merging the first consumes part of the second, leaving only `[aa,a]`. Counts and actual savings can differ. Also avoid merging across sentence boundaries.

:::tip dropdown Complexity and production tokenizers

Rescanning from scratch each round takes at most $O(MN)$ for $N$ initial characters and $M$ rounds, assuming constant-time token ID and hash operations. Our short strings as IDs also incur concatenation costs. Large implementations can index pair locations and update only neighbors after replacements. Real systems specify pretokenization, special markers, whitespace and tie-breaking.
:::

Compare [Sennrich et al. on subwords](https://arxiv.org/abs/1508.07909), [OpenAI's educational implementation](https://github.com/openai/tiktoken/blob/main/tiktoken/_educational.py) and [Hugging Face Tokenizers](https://github.com/huggingface/tokenizers).
