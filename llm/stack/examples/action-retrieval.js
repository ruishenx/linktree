const currentOnly = false
const q = [1, 0]
const docs = [
  ["V1", "缺考计零分", [1,0]],
  ["V2", "缺考保留空白，另记原因", [4,1]],
  ["V2", "零分照实录入", [1,4]]
]
function score(v) {
  const den = Math.hypot(...q) * Math.hypot(...v)
  if (!den) throw Error("零向量无法计算余弦")
  return (q[0]*v[0]+q[1]*v[1]) / den
}
docs.filter(([ver]) => !currentOnly || ver === "V2")
  .map(([ver, text, v]) => [score(v), ver, text])
  .sort((a,b) => b[0]-a[0])
  .forEach(([s, ver, text]) => console.log(s.toFixed(3), ver, text))
