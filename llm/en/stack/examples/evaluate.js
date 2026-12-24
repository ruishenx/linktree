// Each row is [estimated success probability, verified correctness]. Synthetic data.
const rows = [[.98,1],[.95,0],[.90,1],[.84,1],[.72,1],
              [.61,0],[.56,1],[.40,0],[.30,1],[.15,0]];
const mean = xs => xs.reduce((a,b) => a+b,0) / xs.length;
for (const cutoff of [0,.7,.95,1]) {
  const keep = rows.filter(([p]) => p>=cutoff);
  const bad = keep.filter(([,y]) => !y).length;
  const count = keep.length;
  console.log("Threshold",cutoff,"Coverage",count/rows.length,"Errors",bad,
    "Accuracy among answers",count ? (count-bad)/count : "Undefined");
}
// Calibration gaps across all samples. Last bin includes 1.
const bins = 2; // Change to 5 to test sensitivity to binning
let ece = 0;
for (let k=0;k<bins;k++) {
  const part = rows.filter(([p]) => Math.min(bins-1,Math.floor(p*bins))===k);
  if (!part.length) continue;
  const pred = mean(part.map(([p]) => p));
  const actual = mean(part.map(([,y]) => y));
  console.log("Bin",k,"Items",part.length,"Mean prediction",pred.toFixed(3),"Observed",actual.toFixed(3));
  ece += part.length/rows.length * Math.abs(pred-actual);
}
const brier = mean(rows.map(([p,y]) => (p-y)**2));
console.log("ECE",ece.toFixed(4),"Brier",brier.toFixed(4));
