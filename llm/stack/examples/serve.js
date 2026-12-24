// 对同一个输出头的权重分组量化，另一候选分数固定，观察排名翻转。
const w = [0.11, 0.18, 0.25, 1.40];
const x = [1, 1, 0, 0];
const other = 0.34;
const score = row => row.reduce((sum,v,i) => sum + v*x[i], 0);

function quant(row, bits, size) {
  const limit = 2 ** (bits-1) - 1;
  const restored = [];
  for (let i=0; i<row.length; i+=size) {
    const block = row.slice(i,i+size);
    const scale = Math.max(...block.map(Math.abs)) / limit || 1;
    for (const v of block) {
      const q = Math.sign(v) * Math.min(limit, Math.round(Math.abs(v)/scale));
      restored.push(q*scale);
    }
  }
  return restored;
}

console.log('原始分数', score(w).toFixed(4), '比较对象', other);
for (const [bits,size] of [[4,4],[4,2],[8,4]]) {
  const decoded = quant(w, bits, size);
  const value = score(decoded);
  const error = Math.abs(value-score(w));
  console.log(bits+' 位，组长 '+size, '分数', value.toFixed(4),
              '绝对误差', error.toFixed(4), value > other ? '鱼领先' : '肉领先或同分');
}
