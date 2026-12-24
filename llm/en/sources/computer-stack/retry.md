---
title: "How can one click trigger two requests but only one score change?"
nav: "Retries and idempotency"
order: 111
---

A teacher clicks “Add 2” once. The browser waits five seconds without a reply. Perhaps the request never arrived. Perhaps the server changed 80 to 82 and only the response disappeared. Both look like a timeout. Adding again blindly could produce 84.

## Help the system recognize one intention

An operation is idempotent when repeating it has the same intended effect as performing it once. Setting the same label on a fixed copy usually qualifies. Applying `+2` to a counter does not. HTTP method semantics provide guidance. Implementations must honor those promises.

The client allocates a request ID for each new correction intent and reuses it on every attempt for that intent. The server looks up caller, operation and ID, checking parameters such as target and point change. For a new request it stores the change and result together. For matching repeats it returns the original result. Different parameters under the same ID should trigger a conflict.

## Create two identical-looking timeouts

1. Keep the lost receipt. Retry under the same ID. The server sees two attempts and changes the grade once.
2. Choose a new ID for the retry. Both attempts appear to be fresh intentions, producing 84.
3. Lose the first request instead. Changing IDs seems to work. Testing only this situation would validate a faulty implementation.
4. Restore the original ID and lost receipt. Change the retry to add 3. The server should report a conflict and preserve the first result.

[[run:retry]]

:::note dropdown What a check followed by a write misses

Two workers may both find no record. Enforce unique request IDs, grade changes and receipt storage within an appropriate transaction boundary or equivalent mechanism. If the operation sends email too, a local transaction cannot directly cover remote delivery. Track sending intent separately and deduplicate at the receiver.

Deleting history too soon turns a late retry into a new request. Bound attempts and total wait, avoiding independent retries at multiple layers. Three layers with three attempts each can produce up to $3^3=27$ downstream calls.
:::

## Who authorizes replay?

An agent can generate three failure schedules and verify scores and correction counts in isolation. Owners decide ID scope, retention time and manual reconciliation after expiry. For a missing real receipt preserve the original ID and check authoritative records first. Put uncertain cases on hold.

Read [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) and [AWS on retry intent](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/). For downstream backlogs see [queues and backpressure](queue.md).
