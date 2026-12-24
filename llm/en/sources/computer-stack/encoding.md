---
title: "Why can losing one byte from a name invalidate a whole row?"
nav: "Text encoding"
order: 11
---

An API promises three characters, but the database keeps three bytes. Import `A中B` in strict mode. Even the first A fails to reach the application. Raising the limit to 4 makes the import succeed while silently dropping B. **Check decodability and completeness separately.**

## Three ways to measure text

Unicode assigns code points to characters. The Chinese character 中, for example, is U+4E2D. UTF-8 encodes code points as bytes. ASCII needs one byte and other valid scalar values need two to four. Several code points may combine into a single perceived character on screen.

|Text|Code points|JavaScript length|UTF-8 bytes|
|---|---:|---:|---:|
|ABC|3|3|3|
|A中B|3|3|5|
|A🌱B|3|4|6|

JavaScript string length counts UTF-16 code units. The seedling uses two. The experiment uses `TextEncoder` to generate outgoing bytes and `TextDecoder` to decode an entire slice at once. Toggle rejection of invalid sequences to see how the alternative strategy inserts a replacement character at a malformed sequence.

[[run:encoding]]

Allocate network buffers in bytes, look up character properties by code point and move the cursor by grapheme cluster. Each operation needs the right unit. Mistake one display position for one transmitted byte and every English-only sample may pass until a student's name includes a Chinese character.

:::note dropdown Derive the three bytes of 中 by hand

Split the sixteen bits of `4E2D` into `0100 111000 101101`. Prefix the first group with `1110` and the other two with `10` to get `11100100 10111000 10101101` or `E4 B8 AD`. With just `41 E4 B8` left, E4 tells the decoder to expect two continuation bytes, but only one arrives.

A network chunk can end mid-character. For separate arrivals, use the same decoder with `decode(chunk, {stream:true})` on intermediate chunks to retain incomplete sequences, then finish with `decode()`. Waiting cannot recover bytes permanently discarded by a field limit.
:::

## When valid text hides damage

Choose the last sample and keep two bytes. The e survives without its combining accent, and strict decoding still succeeds. If the UI truncates by perceived character, agree on grapheme segmentation first and store display abbreviations separately from originals.

An agent can test every cut point on an isolated copy and list errors and silent omissions. People must set byte limits, overflow behavior and identity-field retention. Cross-check names by student ID and compare record counts with the original roster. Stop on replacement characters or unexpected differences and return to the untruncated original. A read-after-write check alone preserves the initial corruption.

Check [RFC 3629 encoding](https://www.rfc-editor.org/rfc/rfc3629) and [WHATWG streaming rules](https://encoding.spec.whatwg.org/). Review [bits and bytes](bits.md), then explore [integer widths](numbers.md).
