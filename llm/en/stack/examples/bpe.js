// One symbol per character. 小 little, 爱吃 likes to eat, 。 full stop.
// Pairs: 猫 cat / 鱼 fish, 狗 dog / 肉 meat, 兔 rabbit / 草 grass, 鸡 chicken / 米 rice.
const raw=['小猫爱吃鱼。','小狗爱吃肉。','小兔爱吃草。','小鸡爱吃米。']
let rows=raw.map(s=>[...s])
function apply(a,[x,y]){
 const out=[]
 for(let i=0;i<a.length;i++){
  if(a[i]===x && a[i+1]===y){out.push(x+y);i++}
  else out.push(a[i])
 }
 return out
}
const rules=[]
for(let round=0;round<3;round++){
 const freq=new Map()
 for(const a of rows) for(let i=1;i<a.length;i++){
   const pair=JSON.stringify([a[i-1],a[i]])
   freq.set(pair,(freq.get(pair)||0)+1)
 }
 if(!freq.size)break
 const pair=JSON.parse([...freq].sort((a,b)=>b[1]-a[1])[0][0])
 rules.push(pair)
 rows=rows.map(a=>apply(a,pair))
 console.log('Merge',pair,rows[0])
}
console.log('New sentence',rules.reduce(apply,[...'小猫爱吃草。']))
console.log('Overlap',apply([...'aaa'],['a','a']))
