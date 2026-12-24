const T=1, topK=4, topP=.7, u=.76
const z=[.7,.2,.07,.03].map(x=>Math.log(x)/T)
const names=['Fish','Meat','Grass','Rice']
const ids=z.map((_,i)=>i).sort((i,j)=>z[j]-z[i]).slice(0,topK)
const weights=ids.map(i=>Math.exp(z[i]-z[ids[0]]))
const sum=weights.reduce((x,y)=>x+y,0)
let kept=0, mass=0
while(kept<ids.length && mass < topP*sum-1e-12) mass+=weights[kept++]
let edge=0
for(let j=0;j<kept;j++){
 edge+=weights[j]/mass
 if(u<edge){console.log('Selected',names[ids[j]]);break}
}
console.log('Retained',ids.slice(0,kept).map(i=>names[i]))
