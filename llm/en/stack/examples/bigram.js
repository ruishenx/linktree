// One symbol per character. 小 little, 爱吃 likes to eat, 。 full stop.
// Pairs: 猫 cat / 鱼 fish, 狗 dog / 肉 meat, 兔 rabbit / 草 grass, 鸡 chicken / 米 rice.
const texts=['小猫爱吃鱼。','小狗爱吃肉。','小兔爱吃草。','小鸡爱吃米。']
const extra=0  // Change to 3
const table=new Map()
for(const line of texts.concat(Array(extra).fill(texts[0]))) {
  const a=[...line]
  for(let i=1;i<a.length;i++) {
    const row=table.get(a[i-1]) || new Map()
    row.set(a[i],(row.get(a[i])||0)+1)
    table.set(a[i-1],row)
  }
}
const row=table.get('吃')
const n=[...row.values()].reduce((x,y)=>x+y,0)
for(const [token,c] of row)console.log(token,c,'occurrences',c/n)
