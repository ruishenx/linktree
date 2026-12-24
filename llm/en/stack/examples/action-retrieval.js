const currentOnly = false
const q = [1, 0]
const docs = [
  ["V1", "Record absence as zero", [1,0]],
  ["V2", "Leave absence blank and record the reason separately", [4,1]],
  ["V2", "Enter zero scores as recorded", [1,4]]
]
function score(v) {
  const den = Math.hypot(...q) * Math.hypot(...v)
  if (!den) throw Error("Cosine is undefined for a zero vector")
  return (q[0]*v[0]+q[1]*v[1]) / den
}
docs.filter(([ver]) => !currentOnly || ver === "V2")
  .map(([ver, text, v]) => [score(v), ver, text])
  .sort((a,b) => b[0]-a[0])
  .forEach(([s, ver, text]) => console.log(s.toFixed(3), ver, text))
