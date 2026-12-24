// 理想一维仿真，无设备访问。增益仅用于数值实验。
const closed = true;
const gain = 0.5; // 改成 1、1.5、2，对比误差符号和绝对值
const target = 70;
let x = 20;
for (let t=0; t<10; t++) {
  if (t === 3) x -= 12; // 外部扰动
  const u = closed ? gain*(target-x) : (t===0 ? 50 : 0);
  x += u;
  console.log(t+1, "位置", x.toFixed(3), "误差", (target-x).toFixed(3));
}
