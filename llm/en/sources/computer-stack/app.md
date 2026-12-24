---
title: "Why would the front end display a missing grade as zero?"
nav: "12 Applications and API contracts"
order: 120
---

A student sees “0 points” while the teacher sees “Pending.” Trace the data. The database holds a null, the service returns `{"score":null}` and the browser renders with `score || 0`. That last line merged two distinct states. How can the API preserve the difference?

## Three layers of a contract

1. **Successful exchange.** The browser sends a request. The service returns a status code and body. A 200 indicates successful handling under the relevant request semantics.
2. **Valid structure.** Parse JSON into an object. Check required fields, value types and ranges. A parseable `"0"` remains a string.
3. **Agreed meaning.** Both sides treat numeric 0 as a real grade, `null` as pending and a missing required field as an invalid response. The server handles denied access separately. Never infer identity from a null.

Try all three reading strategies. With numeric 0, the first faulty strategy happens to display correctly. Switch to `null` to expose the issue. Choose a missing field and compare `??` with a full check. The operator `??` selects fallback text for null and absent values alike. That helps when merging them is acceptable. Here we must distinguish them first.

Try a string zero. Displayed beside “points,” it looks identical to numeric 0. In JavaScript `"0" + 5` yields string `"05"` while `0 + 5` yields number 5. The defect may hide in lists until export or aggregation. Inspect the received value and type before checking the rendered page.

[[run:app]]

:::note dropdown Make the API specification machine-checkable

```json
{
  "type": "object",
  "required": ["score"],
  "properties": {
    "score": { "type": ["integer", "null"], "minimum": 0, "maximum": 100 }
  }
}
```

`required` controls key presence. `type` determines permitted values when present. Integer bounds still need separate declarations. This example allows unrelated new fields so old programs can keep reading. Adding null to the permitted types remains incompatible with an existing integer-only client.

Structural rules leave open whether pending grades count toward averages. For scores 0 and 80 and one pending student, averaging entered scores gives 40. Treating pending as zero gives about 26.7. The business owner must specify the divisor.
:::

## Who defines the right answer?

An agent can generate clients, type definitions and tests from the specification. People retain independent input/output examples and check the web page, downloaded spreadsheet and statistical reports individually. If a new service with an old client turns missing values into scores, pause cutover, restore compatible reading first and identify affected statistics.

For field presence see JSON Schema [object constraints](https://json-schema.org/understanding-json-schema/reference/object) and [the null type](https://json-schema.org/understanding-json-schema/reference/null). Continue to [UI timing](ui.md) and [who can read grades](access.md).
