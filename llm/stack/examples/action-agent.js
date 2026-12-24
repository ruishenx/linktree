const sortEveryTime = false
const sheet = {version:7, scores:[86,0,null,93], marked:-1}
function choose(view) {
  return {row:view.scores.indexOf(null), version:view.version}
}
let done = false
for (let i=0; i<3; i++) {
  const action = choose({version:sheet.version, scores:[...sheet.scores]})
  if (action.row < 0) break
  if (i===0 || sortEveryTime) {
    sheet.scores.reverse()
    sheet.version++
  }
  const row = action.row
  if (action.version !== sheet.version || sheet.scores[row] !== null) {
    console.log("第",i+1,"次观察已失效")
    continue
  }
  sheet.marked = row
  sheet.version++
  done = sheet.scores[sheet.marked] === null
  if (done) break
}
console.log(done ? "核验通过，标记 B"+(sheet.marked+2) : "未交付，请人工核查")
