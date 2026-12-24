// 两种图案只用一个数字表示。+1 为左高，-1 为右高。
// 假定文字已转成选择左高的先验概率 p，直接给出精确的条件均值。
const p = 0.8;
const levels = [0.04, 0.25, 0.64, 0.90, 1];
let x = -0.2; // 起点。换成 -2，试着让初始噪声反转结果
if (p <= 0 || p >= 1) throw Error("p 必须在 0 和 1 之间");
for (let i=0; i<levels.length-1; i++) {
  const a = levels[i], b = levels[i+1];
  const logits = Math.log(p/(1-p)) + 2*Math.sqrt(a)*x/(1-a);
  const clean = Math.tanh(logits/2);
  const eps = (x - Math.sqrt(a)*clean) / Math.sqrt(1-a);
  x = Math.sqrt(b)*clean + Math.sqrt(1-b)*eps;
  console.log(i+1, "预测原图", clean.toFixed(4), "下一个状态", x.toFixed(4));
}
console.log(x > 0 ? "左高" : x < 0 ? "右高" : "无法区分");
