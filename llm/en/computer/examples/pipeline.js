const lab = { title:'Wait for valid operands', controls:[
  ['load','First instruction loads memory',true],
  ['uses','Second depends on first',true],
  ['bypass','Allow forwarding',true]
] };
function explore({load,uses,bypass}) {
  // Writeback precedes register reads in a tick. Forwarded data must arrive before EX starts.
  const ready=load?4:3;
  const ex=uses?Math.max(4,bypass?ready+1:6):4;
  const end=ex+2,wait=ex-4;
  const steps=[], names=['Fetch','Decode','Execute','Memory','Writeback'];
  for (let t=1;t<=end;t++) {
    const first=names[t-1]||'Done';
    const second=t<2?'Pending':t===2?'Fetch':t===3?'Decode':
      t<ex?'Wait':names[t-ex+2];
    const cells=names.map((stage,i)=>{
      const a=first===stage, b=second===stage || (second==='Wait' && i===1);
      return [stage,a?(load?'LW':'ADD'):b?(second==='Wait'?'Stall':'ADD₂'):'·',
        a?'focus':b?(second==='Wait'?'warn':'ok'):''];
    });
    steps.push(['Tick '+t,first+' / '+second,
      t===ex?'The second instruction uses its operands.':t===ready?'The first produces data at the end of this tick.':
      second==='Wait'?'Second stays in decode. Execute has a bubble.':'Blue traces the first instruction and green the second.',cells]);
  }
  return {steps,cells:steps.at(-1)[3],tone:wait?'warn':'ok',
    verdict:'The second instruction starts executing at tick '+ex+'. Stall cycles · '+wait+'. Both finish by tick '+end+'.'};
}
const sample = {load:true,uses:true,bypass:true};
console.log(explore(sample));
