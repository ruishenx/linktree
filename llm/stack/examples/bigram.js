const texts=['小猫爱吃鱼。','小狗爱吃肉。','小兔爱吃草。','小鸡爱吃米。']
const extra=0  // 改成 3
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
for(const [token,c] of row)console.log(token,c,'次',c/n)
