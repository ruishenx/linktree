---
title: "02 Convert text to integers and back"
nav: "02 Tokenization"
order: 20
---

The same 小猫爱吃鱼。 (the kitten likes fish) can become six characters, four fragments or eighteen UTF-8 bytes. **A token is one vocabulary unit.** It can be a whole word or part of a character.

## Number the fragments

Our tiny GPT splits by character. In order the vocabulary is `▸ 小 猫 爱 吃 鱼 。 狗 肉 兔 草 鸡 米`. IDs start at 0. Thus 小猫爱吃 becomes `[1,2,3,4]`. Change 2 to 7 and it decodes as 小狗爱吃 (the puppy likes to eat).

[[run:token]]

**Counterexample.** Swap a trained model's vocabulary for another of size 13. Row 2, originally 猫 (cat), may now mean something else. Save the model version, vocabulary, special markers and chat template together.

## When a new character appears

Our experiment fails on 鹤 (crane). Byte-level encoding starts with 256 primitive bytes, so any valid UTF-8 string can be represented. Merging common fragments shortens inputs. One fragment's bytes may be incomplete alone. Concatenate bytes before decoding.

:::note dropdown Costs affected by token length

A sequence of length $T$ has $T^2$ full attention pairs, of which $T(T+1)/2$ are visible under causality. Doubling tokens for a sentence can nearly quadruple this work, while per-position feed-forward costs roughly double. Larger vocabularies increase embedding and output costs. The shortest tokenization may not be fastest.
:::

Next [train a merge vocabulary](bpe.md). For a practical tokenizer, read the training and encoding functions in [OpenAI's educational tiktoken implementation](https://github.com/openai/tiktoken/blob/main/tiktoken/_educational.py).
