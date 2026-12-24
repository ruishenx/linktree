const lab={title:'Three students, two recipients, one submission',controls:[
 ['fault','Inject fault',4,['None','Drop zero','Edit after read','Wrong recipient','Lost receipt']],
 ['guard','Cross-check and deduplicate',true],['send','Simulate approved send',true]
]};
function explore({fault,guard,send}){
 const table=[['A',90],['B',0],['C',null]];
 const draft=table.filter(([,s])=>fault===1?Boolean(s):s!==null)
   .map(([who,s])=>({who,s,to:fault===3?'A':who,v:7,key:'Final/'+who+'/7'}));
 let version=7;
 if(fault===2){table[0][1]=95;version++}
 // Derive expectations from the current source independently, ignoring draft recipients.
 const expected=table.filter(([,s])=>s!==null);
 const valid=draft.length===expected.length&&expected.every(([a,b])=>
   draft.some(d=>d.who===a&&d.to===a&&d.s===b&&d.v===version));
 const inbox=[],seen=new Set();
 const frame=()=>table.map(([who,score])=>{
   const got=inbox.filter(m=>m.to===who);
   const right=score===null?!got.length:got.length===1&&got[0].who===who&&got[0].s===score;
   return [who+' · Expected '+(score??'None'),got.map(d=>d.who+' · '+d.s).join(', ')||'Not received',right?'ok':got.length?'bad':'warn'];
 });
 const steps=[['Read','Version 7','Save a candidate snapshot.',frame()],['Draft',draft.length+(draft.length===1?' draft':' drafts'),'Bind the recipient and version to each proposal.',frame()],
  ['Cross-check',!guard?'Skip':valid?'Agrees':'Blocked','Check current version '+version+' and the full roster.',frame()]];
 const allowed=send&&(!guard||valid);
 function deliver(d){
   if(guard&&seen.has(d.key))return;
   seen.add(d.key);inbox.push(d);
 }
 if(allowed)draft.forEach(deliver);
 steps.push(['Execute',allowed?inbox.length+(inbox.length===1?' copy':' copies'):'Not sent','Only approved drafts can be sent.',frame()]);
 if(allowed&&fault===4){
   deliver(draft[0]);steps.push(['Retry',guard?'Deduplicated':'Delivered again','A received the message. The first receipt was lost. Reuse the ID.',frame()]);
 }
 const cells=frame(),ok=cells.every(c=>c[2]==='ok');
 steps.push(['Check',inbox.length+(inbox.length===1?' copy':' copies'),'Check recipient, record owner, score and count separately.',cells]);
 return {steps,cells,tone:allowed?(ok?'ok':'bad'):'warn',verdict:!send?'Draft only. No external actions.':!allowed?'Mismatch. Nothing sent. Reread and verify.':ok?'A and B received one correct copy each. C received none.':'Delivery failed. Stop later batches and reconcile with receipt records.'};
}
const sample={fault:4,guard:true,send:true};
console.log(explore(sample));
