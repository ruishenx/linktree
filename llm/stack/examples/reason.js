// 固定候选，单独比较筛选规则。这里没有调用模型。
const candidates = [9,9,7,9,7];
const rhs = 23; // 换成 29 或 26，检查原来的验证器是否仍然有效
const verify = x => 3*x+2 === rhs;
const votes = new Map();
for (const x of candidates) votes.set(x,(votes.get(x) || 0)+1);
const best = Math.max(...votes.values());
const leaders = [...votes.keys()].filter(x => votes.get(x)===best);
const majority = leaders.length === 1 ? leaders[0] : undefined;
for (const [name,x] of [
  ["票数最多",majority],
  ["只查正数",candidates.find(x => x>0)],
  ["代回题目",candidates.find(verify)]
]) console.log(name,x ?? "弃答",x===undefined ? "无选择" : verify(x) ? "通过" : "错误");

// 同样的对错可以作为训练信号。这里只算组内标准化分数。
const rewards = candidates.map(x => Number(verify(x)));
const mean = xs => xs.reduce((a,b)=>a+b,0)/xs.length;
const avg = mean(rewards);
const sd = Math.sqrt(mean(rewards.map(v => (v-avg)**2)));
console.log("原始奖励",rewards);
console.log("相对分数",rewards.map(v => sd ? +((v-avg)/sd).toFixed(3) : 0));
