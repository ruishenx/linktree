// 列向量，单个样本，r=1，α/r=1。W 不更新。
const W = [[1,0],[0,1]], x = [2,-1], target = [3,1];
let A = [1,0], B = [0,0]; // 再试 A、B 同时为零
const lr = 0.05;
const dot = (a,b) => a.reduce((s,v,i) => s+v*b[i],0);
const show = v => v.map(z => +z.toFixed(5));
const steps = 6;
for (let t=0; t<=steps; t++) {
  const h = dot(A,x);
  const y = W.map((row,i) => dot(row,x)+B[i]*h);
  const e = y.map((v,i) => v-target[i]);
  const loss = dot(e,e)/2;
  console.log(t,"输出",show(y),"损失",+loss.toFixed(6),"A",show(A),"B",show(B));
  if (t===steps) break;
  // 先用同一时刻的参数算两个梯度，再一起更新。
  const dA = x.map(v => dot(B,e)*v);
  const dB = e.map(v => v*h);
  A = A.map((v,i) => v-lr*dA[i]);
  B = B.map((v,i) => v-lr*dB[i]);
}
const merged = W.map((row,i) => row.map((v,j) => v+B[i]*A[j]));
console.log("合并后的输出",show(merged.map(row => dot(row,x))));
