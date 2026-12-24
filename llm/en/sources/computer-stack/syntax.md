---
title: "How does a string of arithmetic symbols become an evaluable tree?"
nav: "Lexing and syntax trees"
order: 71
---

A score combines 12 base points with three questions worth four each. Someone evaluates `12+3*4` as 60. The disagreement starts before arithmetic. **We need to decide whether multiplication takes 3 or the sum of the first two numbers as its left operand.**

## Read left to right, then determine evaluation order

A lexer groups adjacent digits into integers. Six characters produce just five tokens, `12`, `+`, `3`, `*` and `4`. These numbers and operators follow programming language rules. Language model tokenization has a different goal of compactly representing common fragments.

The parser builds an abstract syntax tree according to a grammar. Leaves hold numbers, internal nodes hold operators. With multiplication first, addition is the root and multiplication its right child. An interpreter evaluates both subtrees before computing the root. A compiler can also generate instructions from this structure.

|Rule|Root|First expression|Result|
|---|---|---|---:|
|Multiplication first|Add|3 × 4|24|
|Explicit parentheses|Multiply|12 + 3|60|
|Equal precedence, left associative|Multiply|12 + 3|60|

The final two rows agree but differ in scope. Parentheses change the input text. Equal precedence with left association changes the whole language, affecting old formulas too.

[[run:syntax]]

:::note dropdown How the precedence threshold works

`expr(min)` accepts only operators of precedence at least `min`. Addition has precedence 1. Its right operand calls `expr(2)`, allowing multiplication at precedence 2 into the right subtree. With equal precedence, multiplication falls short of 2. The right side returns after 3 and the outer call builds addition first.

Setting the recursive threshold to current precedence plus one leaves equal-level operators to the outer call, yielding left association. Parentheses restart from minimum precedence. This example generates only valid combinations of integers, addition, multiplication and parentheses. For arbitrary input reject illegal characters, missing operands and unconsumed tokens, and limit size and nesting.
:::

Set the first number to 1. The default gives 13 while both alternatives give 16. For zero all three yield 12, so the case cannot distinguish parsing rules. Edit `sample.a` in the runner above to try zero.

## Who defines a formula's meaning?

Agents can generate trees and tests for a new grammar. People should draw expected trees for confirmed historical questions, adding multiple operations, parentheses and boundary values, then compare both versions. If published grades could change, retain the old interpreter and version label while assessing impact. One generator writing both implementation and expectations may duplicate the same misunderstanding.

[LLVM lexer](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl01.html) · [Building an abstract syntax tree](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl02.html) · [Back to compilation](compiler.md)
