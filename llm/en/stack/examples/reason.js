// Fix proposals and vary only selection rules. No model calls.
const candidates = [9,9,7,9,7];
const rhs = 23; // Try 29 or 26 and check whether the original verifier still works
const verify = x => 3*x+2 === rhs;
const votes = new Map();
for (const x of candidates) votes.set(x,(votes.get(x) || 0)+1);
const best = Math.max(...votes.values());
const leaders = [...votes.keys()].filter(x => votes.get(x)===best);
const majority = leaders.length === 1 ? leaders[0] : undefined;
for (const [name,x] of [
  ["Most votes",majority],
  ["Positive only",candidates.find(x => x>0)],
  ["Substitute back",candidates.find(verify)]
]) console.log(name,x ?? "Abstain",x===undefined ? "No selection" : verify(x) ? "Pass" : "Incorrect");

// Outcomes can serve as training signals. Here we compute only within-group normalized scores.
const rewards = candidates.map(x => Number(verify(x)));
const mean = xs => xs.reduce((a,b)=>a+b,0)/xs.length;
const avg = mean(rewards);
const sd = Math.sqrt(mean(rewards.map(v => (v-avg)**2)));
console.log("Raw rewards",rewards);
console.log("Relative scores",rewards.map(v => sd ? +((v-avg)/sd).toFixed(3) : 0));
