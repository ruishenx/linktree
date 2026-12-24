const lab={title:'重排两次加一的先后顺序',controls:[
  ['initial','原计数',4,0,9,1],['overlap','两人先读再写',true],['lock','锁住整个加一',false]
]};
function explore({initial,overlap,lock}){
  const steps=[],local={甲:null,乙:null};
  let shared=initial,owner='';
  const snapshot=()=>[['总数',String(shared),'focus'],['甲副本',String(local.甲??'·'),''],
    ['乙副本',String(local.乙??'·'),''],['锁',owner||'空闲',owner?'warn':'']];
  function read(id){
    if(lock && owner){
      steps.push([id+' 等待','锁被占用','先等 '+owner+' 释放，再读取最新值。',snapshot()]);
      return false;
    }
    if(lock) owner=id;
    local[id]=shared;
    steps.push([id+' 读',String(shared),'复制到自己的局部变量。',snapshot()]);
    return true;
  }
  function write(id){
    shared=local[id]+1;
    owner='';
    steps.push([id+' 写',String(shared),id+' 用自己的副本加一后写回。',snapshot()]);
  }
  read('甲');
  const got=overlap && read('乙');
  write('甲');
  if(!got) read('乙');
  write('乙');
  const cells=snapshot(), expected=initial+2;
  const tone=expected===shared?'ok':'bad';
  const verdict='实际 '+shared+'，预期 '+expected+'。'+(tone==='ok'?'本次没有丢更新。':'两个副本来自相同旧值，第二次写回覆盖了第一次。');
  steps.push(['核对',tone==='ok'?'相符':'少 1',verdict,cells]);
  return {steps,cells,tone,verdict};
}
const sample={initial:4,overlap:true,lock:false};
console.log(explore(sample));
