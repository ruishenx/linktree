const event = "redirect" // Try move, pause or unchanged
const state = {goal:1, view:7, paused:false, authorized:true}
const pending = {goal:state.goal, view:state.view, cell:"B4"}
if (event === "redirect") state.goal++
if (event === "move") state.view++
if (event === "pause") state.paused = true
function dispatch(a) {
  if (state.paused) return "Paused. Skip dispatch."
  if (a.goal !== state.goal) return "Goal changed. Replan."
  if (a.view !== state.view) return "Screen changed. Locate again."
  if (!state.authorized) return "Awaiting approval"
  return "Simulate marking "+a.cell+". Verify next."
}
console.log(dispatch(pending))
