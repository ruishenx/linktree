const lab = { title:'追踪四级进位', controls:[
  ['a','加数 A',7,0,15,1],['b','加数 B',1,0,15,1],
  ['broken','断开第 1 位到第 2 位的进位',false]
] };
function explore({a,b,broken}) {
  const steps = [], out = ['·','·','·','·'];
  let carry=0, sum=0, lost=false;
  function row(i) {
    return [3,2,1,0].map(k=>['位 '+k,out[k],k===i?'focus':''])
      .concat([['向上进位',String(carry),carry?'ok':'']]);
  }
  for (let i=0;i<4;i++) {
    const x=a>>i & 1, y=b>>i & 1, incoming=carry;
    const bit=x ^ y ^ incoming;
    carry=(x & y) | ((x ^ y) & incoming);
    out[i]=String(bit);
    sum|=bit<<i;
    if (broken && i===1 && carry) {carry=0; lost=true;}
    steps.push(['第 '+i+' 位',x+' + '+y+' + '+incoming,
      '本位写 '+bit+'。'+(lost && i===1?'进位被截断。':'向高位送 '+carry+'。'),row(i)]);
  }
  const total=sum+16*carry;
  return {steps,cells:row(-1),tone:lost?'bad':broken?'warn':'ok',
    verdict:'连同最终进位读到 '+total+'，对照值 '+(a+b)+'。'+
      (lost?'丢掉了权值 4。':broken?'断线存在，本组输入没有触发。':'四级进位连接正常。')};
}
const sample = {a:7,b:1,broken:false};
console.log(explore(sample));
