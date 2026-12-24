// 每行是[预估本题会答对的概率，核验后是否正确]。全部为合成数据。
const rows = [[.98,1],[.95,0],[.90,1],[.84,1],[.72,1],
              [.61,0],[.56,1],[.40,0],[.30,1],[.15,0]];
const mean = xs => xs.reduce((a,b) => a+b,0) / xs.length;
for (const cutoff of [0,.7,.95,1]) {
  const keep = rows.filter(([p]) => p>=cutoff);
  const bad = keep.filter(([,y]) => !y).length;
  const count = keep.length;
  console.log("阈值",cutoff,"覆盖率",count/rows.length,"错误件",bad,
    "已答正确率",count ? (count-bad)/count : "无定义");
}
// 计算所有样本的分箱校准差，最后一箱包括 1
const bins = 2; // 改成 5，看分箱选择会怎样影响结果
let ece = 0;
for (let k=0;k<bins;k++) {
  const part = rows.filter(([p]) => Math.min(bins-1,Math.floor(p*bins))===k);
  if (!part.length) continue;
  const pred = mean(part.map(([p]) => p));
  const actual = mean(part.map(([,y]) => y));
  console.log("箱",k,"题数",part.length,"平均预测",pred.toFixed(3),"实际",actual.toFixed(3));
  ece += part.length/rows.length * Math.abs(pred-actual);
}
const brier = mean(rows.map(([p,y]) => (p-y)**2));
console.log("ECE",ece.toFixed(4),"Brier",brier.toFixed(4));
