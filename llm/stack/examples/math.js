const x=[1,0.5]
const W=[[1,2],[-1,1]]
function dot(a,b){
 if(a.length!==b.length)throw Error('内层维度必须相同')
 return a.reduce((sum,v,j)=>sum+v*b[j],0)
}
console.log('一行算一个输出',W.map(row=>dot(row,x)))
console.log('交换输入顺序',W.map(row=>dot(row,[x[1],x[0]])))
