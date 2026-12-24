const capacity = 10
const liveVersion = 7
const records = [
  {name:"Mark blanks only. Keep scores unchanged.", size:5, fixed:true},
  {name:"B4 is blank", size:4, version:7, fixed:true},
  {name:"Color history",size:3}
]
let left = capacity
const chosen = []
for (const x of records) {
  if (x.version && x.version !== liveVersion) {
    console.log("Stale evidence. Read B4 again.")
    break
  }
  if (x.size > left) {
    if (x.fixed) { console.log("Required information missing. Paused."); break }
    continue
  }
  chosen.push(x.name)
  left -= x.size
}
console.log("Loaded", chosen.join(" | "), "Remaining", left)
