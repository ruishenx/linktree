// One symbol per character. 小 little, 爱吃 likes to eat, 。 full stop.
// Pairs: 猫 cat / 鱼 fish, 狗 dog / 肉 meat, 兔 rabbit / 草 grass, 鸡 chicken / 米 rice.
const vocab=[...'▸小猫爱吃鱼。狗肉兔草鸡米']
const ids=new Map(vocab.map((v,i)=>[v,i]))
const line='小猫爱吃鱼。'
const encoded=[...line].map(v=>{
  if(!ids.has(v))throw Error('Unknown token '+v)
  return ids.get(v)
})
console.log('IDs',encoded)
console.log('Decoded',encoded.map(i=>vocab[i]).join(''))
console.log('Bytes',[...new TextEncoder().encode(line)])
