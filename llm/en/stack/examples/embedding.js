const E=[[.1,.1],[.8,.2],[.3,.6],[.2,.9]]
const P=[[0,0],[.1,-.1],[.2,.1],[-.2,.2]]
const row=1, position=1
const oneHot=E.map((_,i)=>Number(i===row))
console.log('Select a row',E[row])
console.log('Multiply by one-hot vector',[0,1].map(j=>E.reduce((s,v,i)=>s+oneHot[i]*v[j],0)))
console.log('Add position',E[row].map((x,i)=>x+P[position][i]))
