const event = "改口" // 换行、暂停、无变化
const state = {goal:1, view:7, paused:false, authorized:true}
const pending = {goal:state.goal, view:state.view, cell:"B4"}
if (event === "改口") state.goal++
if (event === "换行") state.view++
if (event === "暂停") state.paused = true
function dispatch(a) {
  if (state.paused) return "暂停，不发动作"
  if (a.goal !== state.goal) return "目标已改，重新规划"
  if (a.view !== state.view) return "画面已变，重新定位"
  if (!state.authorized) return "等待批准"
  return "演示标记 "+a.cell+"，下一步复核"
}
console.log(dispatch(pending))
