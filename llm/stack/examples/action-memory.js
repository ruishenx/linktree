const capacity = 10
const liveVersion = 7
const records = [
  {name:"只标空白，不改分数", size:5, fixed:true},
  {name:"B4 为空", size:4, version:7, fixed:true},
  {name:"配色记录",size:3}
]
let left = capacity
const chosen = []
for (const x of records) {
  if (x.version && x.version !== liveVersion) {
    console.log("证据过期，重读 B4")
    break
  }
  if (x.size > left) {
    if (x.fixed) { console.log("缺少必需信息，暂停"); break }
    continue
  }
  chosen.push(x.name)
  left -= x.size
}
console.log("已装入", chosen.join(" ｜ "), "剩余", left)
