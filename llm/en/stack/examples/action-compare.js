// Simplified field conversion for teaching. All actions use in-memory objects.
const rows = [
  {function_call:{name:"mark",arguments:'{"cell":"B4"}'}},
  {function_call:{name:"mark",args:{cell:"B4"}}},
  {tool_use:{name:"mark",input:{cell:"B4"}}}
]
function adapt(msg) {
  const f = msg.tool_use ?? msg.function_call
  const args = f.input ?? f.args ?? JSON.parse(f.arguments)
  return {name:f.name,cell:args.cell}
}
for (const msg of rows) {
  const action=adapt(msg)
  const ok=action.name==="mark" && action.cell==="B4"
  console.log(JSON.stringify(action), ok?"Allowed candidate, still requires approval":"Reject")
}
