// Measure N and D in billions. Trade parameters for tokens at fixed compute.
const cards = 4;
const singleCard = 100e12; // Assume each card independently sustains 100 TFLOP/s
const efficiency = 0.75;
for (const N of [0.5, 1, 2, 4, 8]) {
  const D = 80 / N;
  const flops = 6 * (N * 1e9) * (D * 1e9);
  const seconds = flops / (cards * singleCard * efficiency);
  // Illustrative curve. Change 20 to 5 and see if the minimum shifts.
  const demoLoss = 1 + 1 / Math.sqrt(N) + Math.sqrt(20 / D);
  console.log('N',N,'B, D',D,'B, days', (seconds / 86400).toFixed(2),
              'Illustrative loss',demoLoss.toFixed(4));
}

// In data parallelism, weight devices by valid token counts before computing the global mean.
const shards = [{count:2, mean:0.4},{count:6, mean:0.8}];
const total = shards.reduce((s,x) => s+x.count, 0);
const weighted = shards.reduce((s,x) => s+x.count*x.mean, 0) / total;
console.log('Gradient weighted by valid tokens', weighted.toFixed(3));
