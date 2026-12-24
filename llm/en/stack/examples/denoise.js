// One number represents two patterns. +1 means left taller and -1 right taller.
// Text gives prior probability p of a taller left bar. Compute the exact conditional mean.
const p = 0.8;
const levels = [0.04, 0.25, 0.64, 0.90, 1];
let x = -0.2; // Start here. Try -2 to reverse the result with initial noise.
if (p <= 0 || p >= 1) throw Error("p must be strictly between 0 and 1");
for (let i=0; i<levels.length-1; i++) {
  const a = levels[i], b = levels[i+1];
  const logits = Math.log(p/(1-p)) + 2*Math.sqrt(a)*x/(1-a);
  const clean = Math.tanh(logits/2);
  const eps = (x - Math.sqrt(a)*clean) / Math.sqrt(1-a);
  x = Math.sqrt(b)*clean + Math.sqrt(1-b)*eps;
  console.log(i+1, "Estimated clean pattern", clean.toFixed(4), "Next state", x.toFixed(4));
}
console.log(x > 0 ? "Left taller" : x < 0 ? "Right taller" : "Indistinguishable");
