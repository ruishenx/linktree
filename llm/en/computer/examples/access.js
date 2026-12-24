const lab = { title:'Show only what each reader needs', controls:[
  ['role','Identity',0,['Student A','Class 1 teacher','Stats assistant','Unverified']],
  ['published','Publish B’s score',false],
  ['self','Publish A’s score',true]
] };
function explore({role,published,self}){
  const rows=[
    {id:'A',room:1,score:80,comment:'Add proof',pub:self},
    {id:'B',room:1,score:90,comment:'Add examples',pub:published},
    {id:'C',room:2,score:70,comment:'Recheck',pub:true}
  ];
  const who=['Student A','Class 1 teacher','Stats assistant','Unverified'][role];
  const chosen=rows.filter(r=>{
    if(role===0) return r.id==='A' && r.pub;
    if(role===1) return r.room===1;
    if(role===2) return r.room===1 && r.pub;
    return false;
  });
  // Only authorized fields may appear in the output.
  let out=[];
  if(role===0) out=chosen.map(r=>r.id+' '+r.score);
  if(role===1) out=chosen.map(r=>r.id+' '+r.score+' '+r.comment);
  if(role===2 && chosen.length>=2){
    const sum=chosen.reduce((s,r)=>s+r.score,0);
    out=['Mean '+sum/chosen.length];
  }
  const reason=role===2?'Fewer than two published samples.':role===3?'Unverified identity.':'Grade pending release.';
  const cells=rows.map(r=>[r.id+' · Class '+r.room,chosen.includes(r)?'Included':'Excluded',chosen.includes(r)?'focus':'']);
  const steps=[
    ['Identity',who,'Pick a rule for the given identity.'],
    ['Select rows',chosen.length+(chosen.length===1?' row':' rows'),'Blue marks data usable in computation. Viewing individual records requires separate permission.',cells],
    ['Select fields',role===2?'Mean':role===1?'With notes':role===0?'Self only':'Deny','Check the allowed output type.'],
    ['Deliver',out.length+(out.length===1?' item':' items'),out.length?out.join(', '):reason]
  ];
  return {steps,cells,tone:out.length?'ok':'warn',verdict:out.length?'Recipient gets only '+out.join(', ')+'.':'No record delivered. '+reason};
}
const sample={role:0,published:false,self:true};
console.log(explore(sample));
