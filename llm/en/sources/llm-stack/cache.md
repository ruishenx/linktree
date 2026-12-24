---
title: "Why a KV cache saves time but occupies GPU memory"
nav: "KV cache"
order: 41
---

Feed 小猫爱吃 (the kitten likes to eat) to a left-to-right model and generate 鱼 (fish). With an unchanged prefix, causal masking, identical positions and fixed parameters, the first four positions never saw the later “fish.” Their keys and values remain reusable.

## Read in parallel, then write one token at a time

Processing the full prompt initially is **prefill**. Each layer stores K and V at every position. When adding a token, each layer computes Q, K and V just for that new position. Its Q queries keys including its own. Earlier queries have finished their job, so caches usually omit them.

[[run:cache]]

## Estimate capacity

For an ordinary uncompressed, full-length cache with independent sequences, approximate bytes are

$$2\times L\times B\times T\times H_{kv}\times d_h\times s.$$

The 2 counts K and V. The remaining factors are layers, concurrent sequences, tokens per sequence, KV heads, head width and bytes per element. With 32 layers, 8 KV heads, width 128, FP16 and one 8,192-token sequence, this gives 1 GiB. Four-bit weights do not automatically imply a four-bit cache.

:::tip dropdown Four frequently confused terms

- [GQA](https://arxiv.org/abs/2305.13245) shares fewer KV heads across groups of query heads, changing cache size.
- [FlashAttention](https://arxiv.org/abs/2205.14135) tiles work and updates normalization online to reduce memory traffic. The standard version still computes dense attention.
- [PagedAttention](https://arxiv.org/abs/2309.06180) manages growing caches in blocks to reduce waste and support sharing.
- [Long-context evaluation](https://arxiv.org/abs/2307.03172) checks whether models use evidence at different positions. The first three improve execution efficiency. Their use alone cannot establish that ability.
:::

**Exercise.** Replace 猫 (cat) with 兔 (rabbit) inside the prefix. The identical portion before the change remains reusable. From the first difference onward, later layer representations may change and need recomputing. Caching services also match model, adapter, position and access scope. See [Transformers cache documentation](https://huggingface.co/docs/transformers/main/en/kv_cache).
