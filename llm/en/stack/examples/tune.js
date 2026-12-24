// Column vectors, single example, r=1, α/r=1. Keep W fixed.
const W = [[1,0],[0,1]], x = [2,-1], target = [3,1];
let A = [1,0], B = [0,0]; // Also try initializing both A and B to zero
const lr = 0.05;
const dot = (a,b) => a.reduce((s,v,i) => s+v*b[i],0);
const show = v => v.map(z => +z.toFixed(5));
const steps = 6;
for (let t=0; t<=steps; t++) {
  const h = dot(A,x);
  const y = W.map((row,i) => dot(row,x)+B[i]*h);
  const e = y.map((v,i) => v-target[i]);
  const loss = dot(e,e)/2;
  console.log(t,"Output",show(y),"Loss",+loss.toFixed(6),"A",show(A),"B",show(B));
  if (t===steps) break;
  // Compute both gradients from the same parameter snapshot before updating together.
  const dA = x.map(v => dot(B,e)*v);
  const dB = e.map(v => v*h);
  A = A.map((v,i) => v-lr*dA[i]);
  B = B.map((v,i) => v-lr*dB[i]);
}
const merged = W.map((row,i) => row.map((v,j) => v+B[i]*A[j]));
console.log("Output after merging",show(merged.map(row => dot(row,x))));
