// 两张图与两段文字的二维玩具向量，非真实模型输出
const images = [[1, 0], [0, 1]];
const texts = [[0.8, 0.6], [0, 1]];
const labels = ["杯子", "瓶子"];
const tau = 0.5; // 改成 0.1，观察置信程度与排序
function unit(x) {
  const n = Math.hypot(...x);
  if (!n) throw Error("零向量不能归一化");
  return x.map(v => v / n);
}
const dot = (a,b) => a.reduce((s,x,i) => s + x*b[i], 0);
function softmax(x) {
  const exp = x.map(v => Math.exp(v - Math.max(...x)));
  return exp.map(v => v / exp.reduce((s,t) => s+t, 0));
}
if (tau <= 0) throw Error("温度须为正数");
images.forEach((img,i) => {
  const logits = texts.map(t => dot(unit(img),unit(t)) / tau);
  const p = softmax(logits);
  const winner = p.indexOf(Math.max(...p));
  console.log("图", i, "首选", labels[winner], "分布", p.map(x => +x.toFixed(3)));
  console.log("相同下标视为正确配对，损失", -Math.log(p[i]));
});
