const lab = { title:'给八个字节安排访问顺序', controls:[
  ['mode','读取次序',0,['逐行','逐列','只读首列两遍']],
  ['capacity','缓存槽数',0,['2 槽','4 槽']],
  ['wide','每块从两字节改为四字节',false]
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
    cells=slots.map((b,i)=>['槽 '+i,b===null?'空':'块 '+b,i===index?(hit?'ok':'warn'):'']);
    cells.push(['已取块数',String(misses),'focus'],['累计搬运',misses*size+' B','']);
    steps.push(['地址 '+addr,'块 '+block+' → 槽 '+index,
      hit?'命中，直接读缓存。':old===null?'空槽，装入整块。':'缺失，替换块 '+old+'。',cells]);
  }
  return {steps,cells,tone:misses===8?'warn':'ok',
    verdict:'8 次读取，命中 '+(8-misses)+' 次，搬入 '+misses+' 块，共 '+(misses*size)+' 字节。'};
}
const sample = {mode:0,capacity:0,wide:false};
console.log(explore(sample));
