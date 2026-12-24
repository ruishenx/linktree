const lab={title:'Remove identifying details without hiding the failure',controls:[
 ['kind','Fields sent to model',2,['Whole fictional record','Replace with AB','Use alias 木乙']],
 ['limit','Byte limit',4,1,7,1],['note','Keep extra note',false]
]};
function explore({kind,limit,note}){
 const fake={Name:'李甲',className:'Example class',note:'Fictional example'};
 const sample=kind?{Name:['','AB','木乙'][kind]}:{...fake};
 if(note)sample.note=fake.note;
 function test(text){
   const buf=new TextEncoder().encode(text), head=buf.slice(0,limit);
   let outcome;
   try{outcome=new TextDecoder('utf-8',{fatal:true}).decode(head)===text?'Intact':'Truncated'}
   catch{outcome='Decode error'}
   return {n:buf.length,m:head.length,outcome};
 }
 const before=test(fake.Name),after=test(sample.Name);
 const same=JSON.stringify(before)===JSON.stringify(after);
 const clean=kind>0&&!note;
 const cells=[['Name',sample.Name,'focus'],['className',sample.className??'Removed',sample.className?'warn':'ok'],['note',sample.note??'Removed',sample.note?'warn':'ok']];
 return {steps:[['Baseline',before.outcome,'Original name length is '+before.n+' bytes.'],
  ['Select fields',Object.keys(sample).length+(Object.keys(sample).length===1?' field':' fields'),'Only pass necessary fields.'],['Slice',after.m+' / '+after.n,'Take a byte prefix.'],
  ['Retest',after.outcome,'Compare input length, retained bytes and decode status.']],
  cells,tone:same&&clean?'ok':'warn',verdict:(same?'The failure signature matches. ':'The failure signature changed. ')+(!clean?'Unneeded original fields remain.':'Extra fields removed.')};
}
const sample={kind:2,limit:4,note:false};
console.log(explore(sample));
