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
if (reply.id !== request.id) console.log("响应错配")
else if (reply.error || reply.result.isError) console.log("读取失败")
else console.log("读取成功", reply.result.structuredContent)
