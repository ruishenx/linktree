const lab={title:'Build in two clean directories',controls:[
 ['lock','Lock dependency versions',false],['update','New version available',true],['stamp','Include build time',false]
]};
function explore({lock,update,stamp}){
 // Two simulated versions both satisfy the range.
 function build(t){
   const versions=t&&update?['1.0.0','1.1.0']:['1.0.0'];
   const v=lock?'1.0.0':versions.at(-1);
   const date=['2026','12','23'].join(v==='1.0.0'?'-':'/');
   const outputs=['Teacher','Student'].map(name=>name+' '+date+(stamp?' #'+t:''));
   return {v,outputs};
 }
 const a=build(0),b=build(1);
 const changed=a.outputs.filter((s,i)=>s!==b.outputs[i]).length;
 return {steps:[['Version range','1.x','The shared report library imports the formatter.'],
 ['First build',a.v,a.outputs.join(', ')],['Rebuild',b.v,b.outputs.join(', ')],
 ['Compare',changed+' differences','Compare exported text character by character.']],
 cells:[['Previous version',a.v,''],['New version',b.v,a.v===b.v?'ok':'warn'],['Teacher',b.outputs[0].slice('Teacher '.length),'focus'],['Student',b.outputs[1].slice('Student '.length),'focus']],
 tone:changed?'warn':'ok',verdict:changed?(a.v===b.v?'Same dependencies. Only timestamps differ.':'A shared dependency affects both apps.'+(stamp?' Timestamps differ too.':'')):'Identical artifacts. Test functionality separately.'};
}
const sample={lock:false,update:true,stamp:false};
console.log(explore(sample));
