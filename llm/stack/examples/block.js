const dot=(x,w)=>x.reduce((s,v,i)=>s+v*w[i],0)
const linear=(W,x)=>W.map(row=>dot(row,x))
const add=(a,b)=>a.map((x,i)=>x+b[i])
const x=[1,-1],fromAttention=[.5,.5]
const u=add(x,fromAttention)
const hidden=linear([[1,0],[0,1],[1,-1]],u).map(x=>Math.max(0,x))
const Wout=[[1,0,0],[0,1,0]] // 把最后一行改为 [0,1,1]
const delta=linear(Wout,hidden)
console.log('第一次相加',u,'中间层',hidden)
console.log('前馈增量',delta,'最终输出',add(u,delta))
