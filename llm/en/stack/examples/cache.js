const query=[1,2], keys=[[1,0],[0,1]], values=[4,7]
function read(q,K,V) {
 const a=K.map(k=>(k[0]*q[0]+k[1]*q[1])/Math.sqrt(2))
 const e=a.map(x=>Math.exp(x-Math.max(...a)))
 return e.reduce((s,w,i)=>s+w*V[i],0)/e.reduce((s,x)=>s+x,0)
}
const cachedK=keys.slice(),cachedV=values.slice()
cachedK.push([1,1]);cachedV.push(9)
console.log('Using cache',read(query,cachedK,cachedV))
console.log('Same query with full K/V',read(query,[[1,0],[0,1],[1,1]],[4,7,9]))
console.log('GiB per sequence',2*32*8192*8*128*2/2**30)
