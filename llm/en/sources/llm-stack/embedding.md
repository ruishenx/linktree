---
title: "03 Look up tokens and add position"
nav: "03 Embeddings"
order: 30
---

猫 (cat) in kitten has ID 2. 鸡 (chicken) in chick has ID 11. A difference of 9 says nothing about the distance between meanings. **Replace each ID with a row of learnable numbers.** This is an embedding table.

## Look up a vector by hand

The diagram shows just four characters in two dimensions. Select 猫 to retrieve $[0.8,0.2]$. At position 1 add $[0.1,-0.1]$ to obtain $[0.9,0.1]$. Change the position to 0. The word stays the same while the network input changes. Positions here start at 0 without a start marker. Values are illustrative.

[[run:embedding]]

## Who tells the model that cats resemble dogs?

Start with small random numbers. Some adjustments repeatedly reduce errors on sentences containing “cat.” Sentences containing “dog” may benefit from similar adjustments. The vectors **may** grow closer along some directions. No component inherently represents “animal.” The 0.8 above does not mean 80% cat-like.

In “the apple ripened” and “Apple released a product,” suppose the Chinese term 苹果 shares a single ID. Its initial lookup is identical. Contextual layers may yield different representations at that and later positions. A left-looking model at “Apple” cannot yet see “released.” The disambiguating clue can emerge later.

:::note dropdown Why a lookup equals matrix multiplication

$E\in\mathbb R^{V\times d}$ holds token vectors. Construct a length-$V$ row of zeros with a single 1 at position $i$. Multiplying by $E$ gives $E_i$. Direct indexing avoids creating all those zeros. Repeated IDs accumulate lookup gradients into the same row.

Our tiny GPT has 13 token rows and 6 position rows of width 12, totaling $13\times12+6\times12=228$ parameters. Additive positions are one option. [RoPE](position.md) encodes position in rotations of queries and keys.
:::

Compare the [classic word vector paper](https://arxiv.org/abs/1301.3781) on distributed representations with [nanoGPT's wte and wpe](https://github.com/karpathy/nanoGPT/blob/master/model.py), which show how an autoregressive model uses a position table.
