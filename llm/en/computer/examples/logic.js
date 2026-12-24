const lab = { title:'Trace four carry stages', controls:[
  ['a','Addend A',7,0,15,1],['b','Addend B',1,0,15,1],
  ['broken','Break carry from bit 1 to bit 2',false]
] };
function explore({a,b,broken}) {
  const steps = [], out = ['·','·','·','·'];
  let carry=0, sum=0, lost=false;
  function row(i) {
    return [3,2,1,0].map(k=>['Bit '+k,out[k],k===i?'focus':''])
      .concat([['Carry out',String(carry),carry?'ok':'']]);
  }
  for (let i=0;i<4;i++) {
    const x=a>>i & 1, y=b>>i & 1, incoming=carry;
    const bit=x ^ y ^ incoming;
    carry=(x & y) | ((x ^ y) & incoming);
    out[i]=String(bit);
    sum|=bit<<i;
    if (broken && i===1 && carry) {carry=0; lost=true;}
    steps.push(['Bit '+i,x+' + '+y+' + '+incoming,
      'Write '+bit+'. '+(lost && i===1?'Carry lost.':'Carry forward '+carry+'.'),row(i)]);
  }
  const total=sum+16*carry;
  return {steps,cells:row(-1),tone:lost?'bad':broken?'warn':'ok',
    verdict:'Including the final carry · '+total+', reference '+(a+b)+'. '+
      (lost?'The missing carry reduced the result by 4.':broken?'Broken link. This input did not exercise it.':'All carry links intact.')};
}
const sample = {a:7,b:1,broken:false};
console.log(explore(sample));
