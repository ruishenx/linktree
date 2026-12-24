const lab={title:'When is a save durable?',controls:[
  ['fileSync','Sync temporary file',true],['dirSync','Sync parent directory',false],
  ['cut','Cut power after step',4,1,4,1]
]};
function explore({fileSync,dirSync,cut}){
  const steps=[];
  let content=false, visible=false, name=false;
  const mark=(label,v)=>[label,v?'Done':'Unverified',v?'ok':'warn'];
  const snapshot=()=>[['Current path',visible?'New':'Old','focus'],mark('Data sync',content),
    mark('Directory sync',name),['Guaranteed',name&&content?'New version':'Unverified',name&&content?'ok':'warn']];
  const add=(a,b,c)=>steps.push([a,b,c,snapshot()]);
  add('Write temp','Cache','Create a temp file in the same directory and write new data.');
  if(cut>=2){
    content=fileSync;
    add('File sync',content?'Success':'Skip','Count only successful file sync as evidence of stable data.');
  }
  if(cut>=3){
    visible=true;
    add('Atomic rename','New path visible','New readers can now see the new version.');
  }
  if(cut>=4){
    name=dirSync;
    add('Directory sync',name?'Success':'Skip','Check durability of the name change.');
  }
  add('Power loss','Drop cache','Claim only guaranteed outcomes. Ignore speculative background writes.');
  const safe=name&&content;
  const verdict=safe?'The model guarantees durable content and name.':
    !visible?'The stable original remains. The new version is unpublished.':
    !content?'Independent data sync unconfirmed.':'Visible now, but the new name may not survive a restart.';
  add('Assess durability',safe?'Can confirm':'Wait',verdict);
  return {steps,cells:snapshot(),tone:safe?'ok':'warn',verdict};
}
const sample={fileSync:true,dirSync:false,cut:4};
console.log(explore(sample));
