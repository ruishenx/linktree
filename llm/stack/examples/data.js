const lines=['小猫爱吃鱼。','小狗爱吃肉。','小兔爱吃草。','小鸡爱吃米。']
const t=4  // 改成 1，观察四条相同的输入
for (const line of lines) {
  const ids=['▸',...line]
  const x=ids.slice(0,-1), y=ids.slice(1)
  console.log(x.slice(0,t+1).join(''),'→',y[t])
}
