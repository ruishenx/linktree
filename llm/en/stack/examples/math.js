const x=[1,0.5]
const W=[[1,2],[-1,1]]
function dot(a,b){
 if(a.length!==b.length)throw Error('Inner dimensions must match')
 return a.reduce((sum,v,j)=>sum+v*b[j],0)
}
console.log('One output per row',W.map(row=>dot(row,x)))
console.log('Inputs reversed',W.map(row=>dot(row,[x[1],x[0]])))
