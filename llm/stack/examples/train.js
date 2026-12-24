// 只看一个位置。四个候选依次为鱼、肉、草、米。以自然对数计损失。
function crossEntropy(logits, target) {
  const high = Math.max(...logits);
  const shifted = logits.map(z => z - high);
  const denom = shifted.reduce((sum, z) => sum + Math.exp(z), 0);
  return Math.log(denom) - shifted[target];
}
function mean(logits, answers) {
  return answers.reduce((sum, y) => sum + crossEntropy(logits, y), 0) / answers.length;
}

const p = 0.70; // 改成 0.25 或 0.99
const probs = [p, (1-p)/3, (1-p)/3, (1-p)/3];
const logits = probs.map(Math.log);
console.log('正确字是鱼', crossEntropy(logits, 0).toFixed(4));
console.log('相同输入，四个答案等频', mean(logits, [0,1,2,3]).toFixed(4));

// 同时加上 1000 不改变概率。直接算 exp(1000) 会溢出。
console.log('统一平移后', crossEntropy(logits.map(z => z + 1000), 0).toFixed(4));
