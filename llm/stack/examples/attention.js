const q=[2,0], K=[[0,1],[2,0],[0,1],[.5,1]], V=[0,1,.2,.1]
const hideCat=false
const scores=K.map(([x,y],i)=>hideCat&&i===1 ? -Infinity :
  (q[0]*x+q[1]*y)/Math.sqrt(q.length))
const weights=scores.map(s=>Math.exp(s-Math.max(...scores)))
const total=weights.reduce((a,b)=>a+b,0)
const p=weights.map(x=>x/total)
console.log('各位置权重',p)
console.log('权重和',p.reduce((a,b)=>a+b,0))
console.log('读回的一个分量',p.reduce((a,b,i)=>a+b*V[i],0))
