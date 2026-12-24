const vocab=[...'▸小猫爱吃鱼。狗肉兔草鸡米']
const ids=new Map(vocab.map((v,i)=>[v,i]))
const line='小猫爱吃鱼。'
const encoded=[...line].map(v=>{
  if(!ids.has(v))throw Error('未收录 '+v)
  return ids.get(v)
})
console.log('编号',encoded)
console.log('还原',encoded.map(i=>vocab[i]).join(''))
console.log('字节',[...new TextEncoder().encode(line)])
