// 教学缩写，仅演示字段转换。所有动作均为内存对象。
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
  console.log(JSON.stringify(action), ok?"候选合规，仍需审批":"拒绝")
}
