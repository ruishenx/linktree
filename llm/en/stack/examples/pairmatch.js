// Illustrative two-dimensional vectors for two images and two captions
const images = [[1, 0], [0, 1]];
const texts = [[0.8, 0.6], [0, 1]];
const labels = ["Cup", "Bottle"];
const tau = 0.5; // Try 0.1 to compare confidence and ranking
function unit(x) {
  const n = Math.hypot(...x);
  if (!n) throw Error("Cannot normalize a zero vector");
  return x.map(v => v / n);
}
const dot = (a,b) => a.reduce((s,x,i) => s + x*b[i], 0);
function softmax(x) {
  const exp = x.map(v => Math.exp(v - Math.max(...x)));
  return exp.map(v => v / exp.reduce((s,t) => s+t, 0));
}
if (tau <= 0) throw Error("Temperature must be positive");
images.forEach((img,i) => {
  const logits = texts.map(t => dot(unit(img),unit(t)) / tau);
  const p = softmax(logits);
  const winner = p.indexOf(Math.max(...p));
  console.log("Image", i, "Top choice", labels[winner], "Distribution", p.map(x => +x.toFixed(3)));
  console.log("Matching indices are correct. Loss", -Math.log(p[i]));
});
