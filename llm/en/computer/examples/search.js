const lab={title:'Find the first qualifying score',controls:[
  ['x','Cutoff',60,40,100,1],['strict','Use strict greater-than',false],
  ['disorder','Move 55 after 80',false]
]};
function explore({x,strict,disorder}){
  const a=disorder?[40,60,60,60,70,80,55,95]:[40,55,60,60,60,70,80,95];
  const pass=v=>strict?v>x:v>=x;
  let l=0,r=a.length;
  const steps=[];
  const snapshot=m=>a.map((v,i)=>[String(i),String(v),i===m?'focus':i<l?'warn':i>=r?'ok':''])
    .concat([['End',String(a.length),l===a.length?'focus':'']]);
  steps.push(['Start','[0, 8)','Left inclusive, right exclusive. 8 is a valid return value.',snapshot(-1)]);
  while(l<r){
    const m=l+Math.floor((r-l)/2), v=a[m], yes=pass(v);
    const cells=snapshot(m);
    if(yes) r=m;
    else l=m+1;
    steps.push(['Check '+m,String(v),(yes?'Match. Move right bound to ':'Miss. Move left bound to ')+(yes?r:l)+'. New interval ['+l+', '+r+').',cells]);
  }
  const slow=a.findIndex(pass), first=slow===-1?a.length:slow;
  const valid=a.every((v,i)=>i<first?!pass(v):pass(v));
  const verdict='Binary search returned '+l+', scan returned '+first+'. '+(!valid?'Matches are not a suffix. Binary search lacks its guarantee.':l===a.length?'Nobody qualifies.':'Qualifying scores · '+(a.length-l)+'.');
  const cells=snapshot(l);
  steps.push(['Boundary',String(l),verdict,cells]);
  return {steps,cells,verdict,tone:valid?'ok':'warn'};
}
const sample={x:60,strict:false,disorder:false};
console.log(explore(sample));
