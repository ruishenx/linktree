const dot=(x,w)=>x.reduce((s,v,i)=>s+v*w[i],0)
const linear=(W,x)=>W.map(row=>dot(row,x))
const add=(a,b)=>a.map((x,i)=>x+b[i])
const x=[1,-1],fromAttention=[.5,.5]
const u=add(x,fromAttention)
const hidden=linear([[1,0],[0,1],[1,-1]],u).map(x=>Math.max(0,x))
const Wout=[[1,0,0],[0,1,0]] // Change the last row to [0,1,1]
const delta=linear(Wout,hidden)
console.log('First sum',u,'Hidden layer',hidden)
console.log('Feed-forward increment',delta,'Final output',add(u,delta))
