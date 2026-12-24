const sheet = {file:"Finals copy", version:7, B4:null, color:"white"}
const permit = {file:"Finals copy", cell:"B4", action:"highlight yellow", version:7, used:false}
const request = {file:"Finals copy", cell:"B4", action:"highlight yellow", version:7}
function execute(r) {
  if (permit.used) return "Denied. Permission already used."
  for (const k of ["file","cell","action","version"]) {
    if (permit[k] !== r[k]) return "Denied. Outside approval scope."
  }
  if (sheet.file !== r.file || sheet.version !== r.version ||
      sheet[r.cell] !== null) return "State changed. Read again."
  permit.used = true
  sheet.color = "yellow"
  sheet.version++
  return sheet.B4 === null && sheet.color === "yellow" ? "Verified" : "Failed"
}
console.log(execute(request))
console.log(execute(request))
