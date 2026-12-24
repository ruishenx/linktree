// 视觉依次按采集普及、格式互通、可用规模、场景覆盖评分。
const rating = [5, 5, 5, 4];
const weight = [1, 1, 1, 1];  // 试把最后一项改成 3
if (rating.length !== 4 || weight.length !== 4 || rating.some(x => !Number.isInteger(x) || x < 0 || x > 5)) {
  throw Error('四个分数都应是 0 至 5 的整数');
}
const total = weight.reduce((s, w) => s + w, 0);
if (total <= 0 || weight.some(w => !Number.isFinite(w) || w < 0)) throw Error('检查权重');
const got = rating.reduce((s, x, i) => s + x * weight[i], 0);
console.log('数字文本为 100%，视觉为', (100 * got / (5 * total)).toFixed(1) + '%');
