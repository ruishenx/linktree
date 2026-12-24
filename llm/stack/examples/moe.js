const logits=[0,.8,1.6,2.4], k=2, h=3
const experts=[x=>x,x=>2*x,x=>x+1,x=>x*x]
const ids=logits.map((_,i)=>i).sort((a,b)=>logits[b]-logits[a]).slice(0,k)
const z=ids.map(i=>Math.exp(logits[i]-logits[ids[0]]))
const p=z.map(v=>v/z.reduce((a,b)=>a+b,0))
console.log('只计算',ids,'归一化权重',p)
console.log('加权和',ids.reduce((y,id,i)=>y+p[i]*experts[id](h),0))
