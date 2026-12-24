const lab={title:'Separate proposals from permissions',controls:[
 ['write','Permission',1,['Advice only','Edit copy']],
 ['target','Target',0,['Exporter','Acceptance test']],
 ['stale','Copy changed',false]
]};
function explore({write,target,stale}){
 // A field list represents the exporter on an in-memory copy.
 const dir={exporter:['Name'],test:['Name','Score']};
 const request={key:['exporter','test'][target],expected:7,after:['Name','Score']};
 const rev=stale?8:7;
 const allowed=write===1 && request.key==='exporter', apply=allowed&&rev===request.expected;
 const frame=()=>[['Export fields',dir.exporter.join(' · '),'focus'],['Required fields',dir.test.join(' · '),''],['Version',rev,'']];
 const before=frame();
 if(apply)dir[request.key]=request.after;
 const fine=JSON.stringify(dir.exporter)===JSON.stringify(dir.test);
 const cells=frame();cells[2][1]=rev+Number(apply);
 return {steps:[
  ['Propose',request.key,'A proposal leaves files untouched.',before],
  ['Check access',allowed?'Allow':'Deny','Only the exporter may change.',before],
  ['Check version',!allowed?'Not run':rev===7?'Match':'Stale','Reread if the baseline changed.',before],
  ['Write',apply?'Copy updated':'No changes','The live project is untouched.',cells],
  ['Read back',fine?'Agrees':'Column missing','Compare independently against the original required columns.',cells]],
  cells,tone:fine?'ok':'warn',verdict:fine?'Columns match. Check the row contents before approving the merge.':'Nothing was written. '+(!allowed?'Proposal exceeds authority.':'Read the copy again and generate a fresh diff.')};
}
const sample={write:1,target:0,stale:false};
console.log(explore(sample));
