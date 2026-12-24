const lab = { title:'Choose an access order for eight bytes', controls:[
  ['mode','Read order',0,['By row','By column','First column twice']],
  ['capacity','Cache slots',0,['2 slots','4 slots']],
  ['wide','Four bytes per block instead of two',false]
] };
function explore({mode,capacity,wide}) {
  const slots=Array(capacity?4:2).fill(null);
  const order=[[0,1,2,3,4,5,6,7],[0,2,4,6,1,3,5,7],[0,2,4,6,0,2,4,6]][mode];
  const steps=[], size=wide?4:2;
  let misses=0,cells;
  for (const addr of order) {
    const block=Math.floor(addr/size);
    const index=block%slots.length;
    const old=slots[index], hit=old===block;
    if (!hit) {misses++; slots[index]=block;}
    cells=slots.map((b,i)=>['Slot '+i,b===null?'Empty':'Block '+b,i===index?(hit?'ok':'warn'):'']);
    cells.push(['Fetched blocks',String(misses),'focus'],['Bytes moved',misses*size+' B','']);
    steps.push(['Address '+addr,'Block '+block+' → slot '+index,
      hit?'Hit. Read from cache.':old===null?'Empty slot. Fetch entire block.':'Miss. Replace block '+old+'.',cells]);
  }
  return {steps,cells,tone:misses===8?'warn':'ok',
    verdict:'Cache hits · '+(8-misses)+' of 8 reads. Fetched '+misses+' blocks totaling '+(misses*size)+' bytes.'};
}
const sample = {mode:0,capacity:0,wide:false};
console.log(explore(sample));
