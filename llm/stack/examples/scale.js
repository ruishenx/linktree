// 这里 N 和 D 均按十亿计。固定计算量，交换参数与 token。
const cards = 4;
const singleCard = 100e12; // 假设每张卡单独实测 100 TFLOP/s
const efficiency = 0.75;
for (const N of [0.5, 1, 2, 4, 8]) {
  const D = 80 / N;
  const flops = 6 * (N * 1e9) * (D * 1e9);
  const seconds = flops / (cards * singleCard * efficiency);
  // 纯教学曲线。把 20 改成 5，比较最低点是否移动。
  const demoLoss = 1 + 1 / Math.sqrt(N) + Math.sqrt(20 / D);
  console.log('N',N,'B，D',D,'B，天数', (seconds / 86400).toFixed(2),
              '演示损失',demoLoss.toFixed(4));
}

// 数据并行时，设备上若有效 token 数不同，先按件数加权再求全局均值。
const shards = [{count:2, mean:0.4},{count:6, mean:0.8}];
const total = shards.reduce((s,x) => s+x.count, 0);
const weighted = shards.reduce((s,x) => s+x.count*x.mean, 0) / total;
console.log('按有效 token 加权的梯度', weighted.toFixed(3));
