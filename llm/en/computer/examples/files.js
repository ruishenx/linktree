const lab={title:'Cut power while appending data',controls:[
  ['cut','Writes before outage',4,0,5,1],['log','Use metadata journal',true]
]};
function explore({cut,log}){
  const steps=[];
  let block='Empty',mapped=false,used=false,record=false,commit=false;
  const snapshot=()=>[['Block 8',block,'focus'],['File tail',mapped?'Block 8':'Block 7',''],
    ['Block 8 bitmap',used?'Used':'Free',mapped!==used?'warn':''],
    ['Journal',record?'Recorded':'None',''],['Committed',commit?'Yes':'No',commit?'ok':'']];
  const add=(a,b,c)=>steps.push([a,b,c,snapshot()]);
  add('Original','A','The file starts with only block 7 containing A.');
  const writes=[
    ['Write data','B',()=>{block='B';}],
    ['Write journal','Two entries',()=>{record=true;}],
    ['Commit journal','Valid',()=>{commit=true;}],
    ['Update mapping','Block 8',()=>{mapped=true;}],
    ['Update bitmap','Used',()=>{used=true;}]
  ];
  // Without journaling only three writes are needed. The last two ticks are idle.
  const plan=log?writes:[writes[0],writes[3],writes[4]];
  for(const [name,v,run] of plan.slice(0,cut)){
    run();add(name,v,'One complete block reached stable storage.');
  }
  add('Power loss','Stop','Keep durable blocks and lose in-memory state.');
  if(record && commit){ mapped=true; used=true; }
  add('Remount',mapped?'AB':'A',record&&commit?'Replay committed mapping and bitmap.':'No committed journal. Use current mapping.');
  const tone=mapped!==used?'bad':'ok';
  const verdict=mapped!==used?'The file reads AB but block 8 is free. A future allocation may overwrite B.':
    mapped?'Read AB. Block 8 is allocated.':'The file still reads A. Block 8 remains unallocated.';
  return {steps,cells:snapshot(),tone,verdict};
}
const sample={cut:4,log:true};
console.log(explore(sample));
