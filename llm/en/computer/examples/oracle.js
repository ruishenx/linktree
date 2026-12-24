const lab={title:'How many faults can four cases detect?',controls:[
 ['suite','Test suite',1,['Ordinary scores','Add cutoff','Add zero','Add null']],
 ['shared','Let the tested program supply expected answers',false]
]};
function explore({suite,shared}){
 const cases=[[86,'Pass'],[60,'Pass'],[0,'Fail'],[null,'Pending']].slice(0,suite+1);
 const grade=x=>x===null?'Pending':x>=60?'Pass':'Fail';
 const candidates=[x=>x===60?'Fail':grade(x),x=>x===0?'Pending':grade(x),x=>x===null?'Fail':grade(x)];
 const names=['Strict cutoff','Zero to null','Null to zero'];
 const found=candidates.map(fn=>cases.find(([x,answer])=>fn(x)!==(shared?fn(x):answer)));
 const cells=found.map((c,i)=>[names[i],c?'Caught':'Missed',c?'ok':'bad']);
 const steps=found.map((c,i)=>[names[i],c?'Detected':'Undetected',c?'Sample '+(c[0]??'Empty')+' revealed the fault.':'Current checks missed the difference.',cells.map((x,j)=>j<=i?x:[names[j],'Pending test',''])]);
 const count=found.filter(Boolean).length;
 return {steps,cells,tone:count===3?'ok':'warn',verdict:'Found '+count+' of 3 seeded faults. '+
   (shared?'Test and implementation share one source of answers. These faults are invisible.':'Only these three faults form the denominator.')};
}
const sample={suite:1,shared:false};
console.log(explore(sample));
