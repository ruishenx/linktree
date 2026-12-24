// One symbol per character. 小 little, 爱吃 likes to eat, 。 full stop.
// Pairs: 猫 cat / 鱼 fish, 狗 dog / 肉 meat, 兔 rabbit / 草 grass, 鸡 chicken / 米 rice.
const lines=['小猫爱吃鱼。','小狗爱吃肉。','小兔爱吃草。','小鸡爱吃米。']
const t=4  // Change to 1 to see four identical inputs
for (const line of lines) {
  const ids=['▸',...line]
  const x=ids.slice(0,-1), y=ids.slice(1)
  console.log(x.slice(0,t+1).join(''),'→',y[t])
}
