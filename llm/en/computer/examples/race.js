const lab={title:'Reorder two increments',controls:[
  ['initial','Initial count',4,0,9,1],['overlap','Both read before writing',true],['lock','Lock the whole increment',false]
]};
function explore({initial,overlap,lock}){
  const steps=[],local={A:null,B:null};
  let shared=initial,owner='';
  const snapshot=()=>[['Total',String(shared),'focus'],['Copy A',String(local.A??'·'),''],
    ['Copy B',String(local.B??'·'),''],['Lock',owner||'Free',owner?'warn':'']];
  function read(id){
    if(lock && owner){
      steps.push([id+' waits','Lock held','Wait for '+owner+' to release, then read the latest value.',snapshot()]);
      return false;
    }
    if(lock) owner=id;
    local[id]=shared;
    steps.push([id+' reads',String(shared),'Copy to a local variable.',snapshot()]);
    return true;
  }
  function write(id){
    shared=local[id]+1;
    owner='';
    steps.push([id+' writes',String(shared),id+' adds one to the local copy and writes it back.',snapshot()]);
  }
  read('A');
  const got=overlap && read('B');
  write('A');
  if(!got) read('B');
  write('B');
  const cells=snapshot(), expected=initial+2;
  const tone=expected===shared?'ok':'bad';
  const verdict='Actual '+shared+', expected '+expected+'. '+(tone==='ok'?'No lost update.':'Both read the same old value. The second write overwrote the first.');
  steps.push(['Check',tone==='ok'?'Matches':'Short by 1',verdict,cells]);
  return {steps,cells,tone,verdict};
}
const sample={initial:4,overlap:true,lock:false};
console.log(explore(sample));
