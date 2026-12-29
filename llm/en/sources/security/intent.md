---
title: "Who can authorize a request in a message?"
nav: "03  Data and instructions"
order: 12
---

> **Riverbend · 03**　A hay delivery came with a note claiming permission to open the store. I contacted the owner through our established channel.

## Reading a request does not grant permission

A teacher requests a summary. A message inside the batch asks to add a recipient. Both are text to the model, but the system must distinguish their origins. Treating outside material as instructions is one way indirect prompt injection can affect an agent.

Separate the authenticated task, the message’s claims and the tool action. A claim may warrant investigation. It cannot grant itself authority.

## Try it

Change a message in a summary task. Can the tool send anything? Then add a separate approval for this particular delivery.

---

## Check authority at execution

Bind approval to recipient, body and version through the original trusted channel. A changed recipient or version requires a new decision. A reminder can guide a model. The service capable of delivery must enforce the boundary.

[Trace a tool call](../llm-stack/tools.md) · [Inspect the approval](../llm-stack/guard.md)

### Further reading

[OWASP · Agentic Applications 2026](https://genai.owasp.org/top-10-for-agentic-applications-2026/) · [OWASP · Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/)

[FBI IC3 on confirming changes through a separate channel](https://www.ic3.gov/CrimeInfo/BEC)
