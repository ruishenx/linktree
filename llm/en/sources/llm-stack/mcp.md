---
title: "MCP lets applications share tools"
nav: "MCP and tool integration"
order: 102
---

Suppose a school office has ten assistants and ten services. Custom adapters for every pair could mean maintaining 100 interfaces. With one protocol, each application implements a client and each service a server, ideally leaving 20 endpoints. **Shared message formats reduce duplicate integration work.** Check business permissions, field meanings and exceptions separately.

## Three roles

- The **host** is the application users open. It communicates with the model, selects capabilities to expose and checks operational boundaries.
- A **client** inside the host connects to a server, constructs protocol requests, parses results and handles errors.
- A **server** exposes operations and data. It checks permissions with current credentials before accessing the actual system.

A model may output “call `read_cell`.” The host might run a local function or have its client request a remote service via MCP (Model Context Protocol). A tool name alone cannot distinguish those routes.

## Messages in one spreadsheet read

This example follows the [July 28, 2026 specification](https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture). The diagram discovers capabilities, lists tools and invokes one. Clients that already know the server's information may skip initial discovery.

|Method|Purpose|Check|
|---|---|---|
|`server/discover`|Ask for supported versions and capabilities|Version compatibility|
|`tools/list`|Retrieve tools and input constraints|Authorized sheet-reading tool and any remaining pages|
|`tools/call`|Invoke a named tool|Name, arguments, request ID, permissions and result|

Use `resources/read` for specific material and `prompts/get` for agreed prompt content. Tools can perform operations. Resource reads also need access control.

## Wrap a read in JSON-RPC

Run the offline example, then change the request ID to 8 and observe the mismatch. It builds messages without making network requests. Real services also need transport, authentication, request validation and error handling.

[[run:action-mcp]]

::: note dropdown Why some tutorials begin with initialize

The [November 25, 2025 lifecycle](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle) includes initialization. The [July 28, 2026 base specification](https://modelcontextprotocol.io/specification/2026-07-28/basic) used here carries protocol version and relevant client capabilities with every client request. Servers cannot assume previous requests on that connection supplied them.

A sessionless protocol can support stateful business operations. A service saving a draft can return a draft ID. Subsequent calls explicitly supply it and repeat authorization. For legacy endpoints follow the peer's protocol version and avoid combining fragments from incompatible versions.
:::

::: tip dropdown Successful responses can still contain errors

Confirm that the response matches the request ID. An outer JSON-RPC `error` means protocol-level failure. If `result` appears, inspect `isError` for execution status reported by the tool. A valid request might target a file already archived. Some operations may need additional input.

Only a valid result supports interpreting the business value. Handle `null`, numeric `0` and read failure separately. See the [tool specification](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) and [official MCP Python SDK](https://github.com/modelcontextprotocol/python-sdk). Check target protocol version before using the SDK.
:::

**Exercise.** Take the service offline. The model can still construct syntactically correct requests. What would support “B4 is blank”? A valid result from this read or an authorized snapshot meeting time and version requirements.

[Tool calling](tools.md) · [Connect observation and action in a loop](agent.md)
