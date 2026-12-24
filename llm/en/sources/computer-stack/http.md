---
title: "Why can a refreshed announcement still show an old version?"
nav: "Domain names and web caching"
order: 92
---

The school moves a public contest from Saturday to Sunday. The origin has version two, but some students still see version one. Before changing domain settings, **distinguish finding a server from deciding whether to reuse earlier content.**

## The path of a URL

Consider an ordinary read of `https://school.example/events`. The browser first checks whether a stored representation can serve directly. When origin access is necessary and no connection is reusable, it typically obtains an address through DNS and establishes a connection. Resolvers can answer from cache or query successive levels. DNS record lifetimes govern reuse of addresses and other records.

For HTTP/2 over TCP and TLS, the browser sends a method, path and other fields. The server returns a status code, fields and possibly content. HTTP caches select entries by request target and relevant fields under their own freshness rules. Even correct resolution to a new address makes no immediate difference if a read reuses old content directly.

## Distinguish 200, 304 and no request

The browser already stores schedule version one with its `ETag` validator. Assume ordinary reads, no forced refresh and no other caches. Update the origin and keep freshness at 60 seconds.

1. At age 30 seconds the local copy remains fresh. The browser serves version one without contacting the origin.
2. At 60 seconds age equals freshness lifetime, so the copy is stale. The client supplies the old validator in `If-None-Match`. The updated origin returns 200 and the new body.
3. Undo the origin update and repeat step 2. Validators match, so the origin returns 304. The client reuses its body and updates cache metadata according to the rules.

[[run:http]]

:::note dropdown Age and mandatory validation

Ignoring transit delays, the diagram compares `age < max-age` directly. Real caches account for response time, existing age and local residence. `no-cache` permits storage but requires successful validation before reuse. `no-store` prohibits storing this response without automatically clearing older versions. A browser reload may add request directives. We model an ordinary visit.

A 304 saves retransmitting the body but still requires a network exchange. The byte counter covers only the sample response body, excluding headers and connection overhead.
:::

## Decisions hit rates cannot settle

An agent can prepare a timeline comparing versions. Owners set acceptable announcement delay and whether personal pages may be stored or shared. Alternate two fictional identities and separately record actual bodies and versions. On seeing someone else's data, stop sharing, isolate and clear affected entries, then check [access scope](access.md).

See [DNS concepts in RFC 1034](https://www.rfc-editor.org/rfc/rfc1034.html) and [HTTP caching in RFC 9111 §4](https://www.rfc-editor.org/rfc/rfc9111.html#section-4). See [TCP](transport.md) for connection-level byte transport.
