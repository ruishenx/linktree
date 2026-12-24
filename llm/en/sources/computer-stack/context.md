---
title: "Does an agent need the whole table to reproduce a failure?"
nav: "Context and credentials"
order: 131
---

One student's name is missing from an export. Remembering byte truncation, a developer plans to send the entire original table to an agent. Pause first. If a fictional name triggers the same failure, what does the original table add?

Compare a realistic fictional record, an ASCII-only substitute and an equal-byte-length synthetic sample. All three run through the program. Only some retain the original failure conditions.

## Distinguish three scopes

|Scope|Typical objects|Controls|
|---|---|---|
|Model context|User question, documents, code snippets, tool output|Select only essential excerpts, synthesize examples and filter unrelated identifiers|
|Resources available to the executor|Directories, databases, networks, external services|Restrict identity, supply read-only views and constrain tool parameters and request scope|
|Long-lived artifacts|Logs, error screenshots, message history, downloads|Check contents and destinations, define retention and access|

Removing names from chat leaves tool permissions untouched. Read-only permissions still allow read data to appear in logs. Replacing names with numbers is incomplete if school, class and unique comments together still reveal identity.

## Preserve the trigger while shrinking the sample

Suppose a program caps a name's UTF-8 bytes before strict decoding. The fictional name `李甲` consists of two three-byte code points. A four-byte cap leaves one whole character and the first byte of the next. Replacing it with `AB` leaves only two bytes and removes the failure. Another synthetic name, `木乙`, reproduces the boundary. A three-byte cap decodes successfully but drops one whole character.

[[run:context]]

:::tip dropdown Verify a minimal sample

Save the original failure signature, such as “six input bytes, four retained, strict decoding fails.” Recheck it after every field removal or value replacement. Preserve relationships involving duplicates, ordering, time zones, foreign keys or concurrency if they matter. A different error is no evidence of reproducing the same fault.

This experiment only slices one string. Real systems may normalize first, truncate by display width or read replacement characters from storage. Equal byte length may lose a crucial property. Add the closest successful sample to rule out other explanations.
:::

## Where decisions belong

Someone authorized to handle source material defines permitted fields and environments. Start the agent on synthetic tests, repairs and comparisons. Replay actual data within an approved environment, returning only counts and error types where possible. Before fetching any additional record, specify why reproduction failed and which fields are needed. Decide access expansion separately.

[Encoding experiment](encoding.md) · [Application authorization](access.md) · [Anthropic on context engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) · [OpenAI execution boundaries](https://learn.chatgpt.com/docs/sandboxing)
