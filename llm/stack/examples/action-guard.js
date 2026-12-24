const sheet = {file:"期末副本", version:7, B4:null, color:"白"}
const permit = {file:"期末副本", cell:"B4", action:"标黄", version:7, used:false}
const request = {file:"期末副本", cell:"B4", action:"标黄", version:7}
function execute(r) {
  if (permit.used) return "拒绝，许可已经使用"
  for (const k of ["file","cell","action","version"]) {
    if (permit[k] !== r[k]) return "拒绝，审批范围不符"
  }
  if (sheet.file !== r.file || sheet.version !== r.version ||
      sheet[r.cell] !== null) return "重读，状态已变"
  permit.used = true
  sheet.color = "黄"
  sheet.version++
  return sheet.B4 === null && sheet.color === "黄" ? "核验通过" : "未通过"
}
console.log(execute(request))
console.log(execute(request))
