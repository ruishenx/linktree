---
title: "How does “fix the export” turn into a file change?"
nav: "13 Agents and executors"
order: 130
---

A teacher finds the last gradebook column missing. “I fixed it” in chat adds no cells. **Locate the program performing the action, then find independent evidence by reading the result back.** This is the starting point for understanding how an agent connects to the entire stack.

The diagram substitutes an in-memory workspace for a real computer. Compare advice-only mode with editing a copy. Try changing the acceptance file and verify that the executor rejects it. Then change the copy's version and see why a previously correct patch may no longer apply.

## When does the same request take effect?

|Situation|Model's role|When the action takes effect|
|---|---|---|
|Change the export feature during development|Locate fault, draft change and request fixed tests|Tools apply and build the patch, then it is merged and released and a user runs the updated version|
|Export a report during use|Identify the class, select an existing tool and explain output|The app reads records under the current identity and generates this file|

The first path changes future exports. The second usually affects one result. Bulk sending privileges can reverse their relative impact. Describe every action's **target, scope, timing and permissions**.

## A tool loop with stopping conditions

1. The program retrieves the file version and failing sample. The model sees filtered content.
2. The model proposes a request containing path, expected version and candidate contents. The executor parses it and checks whether the action is authorized.
3. Write to a copy only if the baseline matches. An independent checker reopens the export and verifies fields and values row by row.
4. Return failure reasons. Retry within scope and remaining budget. Exit the loop when changing acceptance criteria, extending permissions or publishing becomes necessary.

[[run:agent]]

:::note dropdown Why filenames, exit codes and test reports fall short

Suppose tests read an artifact left by the last build. The command succeeds, the file exists and even the row count matches. Start with a clean, dedicated temporary output directory. Assign this build a fixed batch ID and locate its artifact by that ID. Change one student's zero to another known value and verify the corresponding output change.

This model limits paths to one in-memory key and checks and writes synchronously. Real file systems have directory aliases, concurrent modifications and multiple processes. A string comparison alone cannot provide access control. Use OS-backed isolated workspaces, separate identities and atomic version checks.
:::

## What can you reasonably delegate?

Give scripts deterministic, repetitive tasks such as reading CSVs, comparing columns and summarizing failures. Ask agents to investigate uncertainty, such as where a column disappears across several possible transformations. People confirm business fields and authorized recipients. Give scripts and models the same acceptance examples and compare repair and review time. An extra model invocation has no inherent value.

[OpenAI on sandboxing and approvals](https://learn.chatgpt.com/docs/sandboxing) · [Anthropic on tools and workflows](https://www.anthropic.com/research/building-effective-agents) · [Action policies in Part 2](../llm-stack/policy.md) · [Protecting acceptance examples](oracle.md)
