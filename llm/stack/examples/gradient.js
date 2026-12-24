// 二选一。x 是固定特征，w 是唯一可训练的权重。
const x = 2, y = 1, lr = 0.25;
let w = 0, m = 0, v = 0;
const beta1 = 0.9, beta2 = 0.999;
const adam = true; // 设为 false 比较普通梯度下降

function loss(w) {
  const z = x * w;
  // 从 logit 直接计算二元交叉熵，避免先求概率再取 log(0)
  return Math.max(0, z) - y * z + Math.log1p(Math.exp(-Math.abs(z)));
}
for (let t=1; t<=6; t++) {
  const p = 1 / (1 + Math.exp(-x * w));
  const g = (p - y) * x;
  const h = 1e-5;
  const numerical = (loss(w + h) - loss(w - h)) / (2 * h);
  if (Math.abs(g - numerical) > 1e-7) throw Error('请复查导数');
  m = beta1 * m + (1-beta1) * g;
  v = beta2 * v + (1-beta2) * g * g;
  const mHat = m / (1 - beta1 ** t);
  const vHat = v / (1 - beta2 ** t);
  const direction = adam ? mHat / (Math.sqrt(vHat) + 1e-8) : g;
  w -= lr * direction;
  console.log('步数', t, '更新前梯度', g.toFixed(4),
              '更新后权重', w.toFixed(4), '新损失', loss(w).toFixed(4));
}
