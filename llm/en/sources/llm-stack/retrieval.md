---
title: "How retrieval-augmented generation finds the right version"
nav: "Retrieval-augmented generation"
order: 101
---

Should a blank cell become zero? That depends on this term's rules. **We lack applicable evidence.** Ten rounds of model deliberation cannot supply a notice that was never provided.

## Retrieve before answering

Retrieval-augmented generation (RAG) connects research to answer composition. During offline indexing a program extracts text, splits it by headings and clauses and preserves original, page number, permissions and effective dates. Some systems also use an embedding model to vectorize each passage.

At query time the application restricts candidates by identity and date. A retriever finds passages. A reranker can examine candidates more closely. The generator receives the question and selected text, writes an answer and indicates sources. Verify the final citations.

|Possible error|Minimal diagnosis|
|---|---|
|New version never indexed|Check file version and extraction status in the manifest|
|Old version more similar than current one|Check permission and effective-date filters before comparing candidates|
|Correct clause selected, answer reversed|Compare source and conclusion side by side for exceptions and negations|
|Rule found but facts missing|A blank could be an entry omission. Check absence records separately|

## Compute similarity by hand

The diagram uses just two numbers per passage to illustrate ranking. Cosine similarity measures directional alignment of nonzero vectors.

$$
s(q,d)=\frac{q\cdot d}{\lVert q\rVert_2\,\lVert d\rVert_2}
$$

For query $q=(1,0)$, old version $d_1=(1,0)$ scores 1 and current clause $d_2=(4,1)$ scores $4/\sqrt{17}\approx0.970$. The old version ranks first. **Similarity contains no effective date.** Set `currentOnly` to `true` in the code and try again.

[[run:action-retrieval]]

::: tip dropdown Complexity, chunking and retrieval evaluation

After normalizing $N$ vectors of dimension $d$, brute-force scanning takes $O(Nd)$ multiply-adds. Keep only the top $k$ candidates in a size-$k$ min-heap for $O(N\log k)$ additional time. [Faiss](https://github.com/facebookresearch/faiss) provides exact and approximate search. Faster approximate methods may miss the correct passage.

Keyword retrieval often suits precise IDs and proper names. Vector retrieval adds candidates for paraphrases and synonyms. Deduplicate both sets by document ID and rerank question-passage pairs. If “except the following students” remains in the preceding chunk, even perfect ranking may leave the answer incomplete. Retain adjacent context, section paths or source descriptions.

On human-labeled questions, calculate the share with the correct source in the first $k$ results. Next give correct passages directly to the generator and check answer faithfulness. If the first score is low, fix retrieval. If the second is low, inspect generation and conflicts with evidence. For questions needing multiple sources, finding only one remains insufficient.
:::

## Remember this counterexample

“Leave absences blank” does not imply that every blank means absence. Retrieval supplies better evidence. Check inference direction separately.

The [original RAG paper](https://arxiv.org/abs/2005.11401) combines parametric knowledge with retrievable external material. Our engineering example simplifies this to retrieving passages and adding them to context. [Anthropic's contextual retrieval experiments](https://www.anthropic.com/research/contextual-retrieval) compare added background, keywords and reranking.

[Return to tools](tools.md) · [How an agent checks absence records](agent.md)
