const lab = { title:'Four bits, different readings', controls:[
  ['a','Input A',7,0,15,1],['b','Input B',1,0,15,1],
  ['signed','Use two’s complement',true]
] };
function explore({a,b,signed}) {
  const view = n => signed && n>=8 ? n-16 : n;
  const low = (a+b)&15;
  const exact = view(a)+view(b);
  const overflow = exact!==view(low);
  const bits = n => n.toString(2).padStart(4,'0');
  const cells = [['A',bits(a),''],['B',bits(b),''],['Carry',String((a+b)>>4),'focus'],
    ['Low four',bits(low),overflow?'warn':'ok']];
  const reveal = n => cells.map(([k,v,c],i)=>i<n?[k,v,c]:[k,'·','']);
  return {steps:[
    ['Interpret',view(a)+' and '+view(b),signed?'The top bit has weight −8.':'Top bit weight is 8.',reveal(2)],
    ['Exact sum',String(exact),'Compute with wide integers first.',reveal(2)],
    ['Truncate',bits(low),'Write four low bits. Inspect carry.'],
    ['Reread',String(view(low)),'Compare with the exact sum to check representability.']
  ],cells,tone:overflow?'warn':'ok',
    verdict:'Exact sum '+exact+', stored value '+view(low)+'. '+(overflow?'Out of range.':'Representable under this interpretation.')};
}
const sample = {a:7,b:1,signed:true};
console.log(explore(sample));
