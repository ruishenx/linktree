const request = {
  jsonrpc: "2.0", id: 7, method: "tools/call",
  params: {
    _meta: {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientCapabilities": {},
      "io.modelcontextprotocol/clientInfo": {name:"class-demo",version:"1"}
    },
    name: "read_cell", arguments: {cell:"B4"}
  }
}
const reply = {jsonrpc:"2.0",id:7,result:{
  content:[{type:"text", text:'{"value":null}'}],
  structuredContent:{value:null}, isError:false
}}
console.log(JSON.stringify(request))
if (reply.id !== request.id) console.log("Mismatched response")
else if (reply.error || reply.result.isError) console.log("Read failed")
else console.log("Read successful", reply.result.structuredContent)
