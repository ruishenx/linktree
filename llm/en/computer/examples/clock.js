const lab = { title:'Hold the button and count submissions', controls:[
  ['ticks','Ticks held',3,1,5,1],
  ['edge','Rising edges only',true],
  ['bounce','Release for one tick and press again',false]
] };
function explore({ticks,edge,bounce}) {
  const input=[0,...Array(ticks).fill(1),...(bounce?[0,1]:[]),0];
  const steps=[];
  let q=0,count=0,cells;
  input.forEach((d,i)=>{
    const old=q;
    // Read previous Q before writing current D.
    const pulse=edge?d & (1-old):d;
    count+=pulse;
    q=d;
    cells=[['Sample D',String(d),'focus'],['Old Q',String(old),''],
      ['Submit',String(pulse),pulse?'ok':''],['New Q',String(q),'focus'],
      ['Total',String(count),count>1?'warn':'']];
    steps.push(['Tick '+(i+1),old+' → '+q,
      pulse?'Send a submission request.':'No request this tick.',cells]);
  });
  return {steps,cells,tone:count===1?'ok':'warn',
    verdict:'One gesture produced '+count+(count===1?' request. ':' requests. ')+
      (count>1?'Check for repeats from holding or contact bounce.':'One trigger in this trace.')};
}
const sample = {ticks:3,edge:true,bounce:false};
console.log(explore(sample));
