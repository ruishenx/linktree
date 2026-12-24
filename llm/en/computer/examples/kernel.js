const lab = { title: 'Give the kernel only the requested bytes', controls: [
  ['start','Start address',105,100,108,1], ['n','Bytes',3,1,5,1],
  ['writable','Writable output',true]
]};
function explore({start,n,writable}) {
  const base=100, memory='HELLOABC', end=base+memory.length;
  const steps=[];
  let out='';
  function snapshot(view) {
    return [...memory].map((ch,i)=>{
      const used=base+i>=start && base+i<start+n;
      return [String(base+i),ch,used?view:''];
    }).concat([['Output',out||'Empty',out?'ok':''],['Limit',String(end),'warn']]);
  }
  steps.push(['Request write','Start at '+start,'The process supplies an address and byte count.',snapshot('focus')]);
  steps.push(['Enter kernel','Check descriptor','Check write access for this process first.',snapshot('focus')]);
  let error='';
  if(!writable) error='Read-only descriptor';
  else if(start<base || start>=end || n>end-start) error='Out of bounds';
  steps.push(['Validate',error||'Pass',error||'Every requested byte lies within the readable range.',snapshot(error?'bad':'ok')]);
  if(!error) out=memory.slice(start-base,start-base+n);
  const tone=error?'bad':'ok', cells=snapshot(tone);
  steps.push(['Return to user mode',error?'Deny':out.length+' B',error?'No output submitted.':'Advance by the confirmed byte count only.',cells]);
  return {steps,cells,tone,verdict:error?error+'. Output stays empty.':'Output '+out+', total '+out.length+' B.'};
}
const sample={start:105,n:3,writable:true};
console.log(explore(sample));
