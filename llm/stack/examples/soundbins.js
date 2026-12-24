const N = 16;
const k = 3; // 再试 13 或 3.5
const angle = (j,n) => 2 * Math.PI * j * n / N;
const x = Array.from({length:N}, (_,n) => Math.cos(angle(k,n)));
console.log("采样", x.map(v => +v.toFixed(2)));
for (let j=0; j<=N/2; j++) {
  let re=0, im=0;
  for (let n=0; n<N; n++) {
    re += x[n]*Math.cos(angle(j,n));
    im -= x[n]*Math.sin(angle(j,n));
  }
  const a = Math.hypot(re,im)/N;
  console.log("频率格", j, "幅度", a.toFixed(4));
}
