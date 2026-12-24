const lab={title:'在一次追加的任意一步切断电源',controls:[
  ['cut','完成几次写入后断电',4,0,5,1],['log','使用元数据日志',true]
]};
function explore({cut,log}){
  const steps=[];
  let block='空',mapped=false,used=false,record=false,commit=false;
  const snapshot=()=>[['块 8',block,'focus'],['文件尾',mapped?'块 8':'块 7',''],
    ['块 8 位图',used?'占用':'空闲',mapped!==used?'warn':''],
    ['日志',record?'有记录':'无',''],['提交',commit?'是':'否',commit?'ok':'']];
  const add=(a,b,c)=>steps.push([a,b,c,snapshot()]);
  add('原文件','A','文件起初只有块 7，内容为 A。');
  const writes=[
    ['写数据','B',()=>{block='B';}],
    ['写日志','两项',()=>{record=true;}],
    ['提交日志','有效',()=>{commit=true;}],
    ['更新映射','块 8',()=>{mapped=true;}],
    ['更新位图','占用',()=>{used=true;}]
  ];
  // 关闭日志时只需三次写入，最后两拍为空闲。
  const plan=log?writes:[writes[0],writes[3],writes[4]];
  for(const [name,v,run] of plan.slice(0,cut)){
    run();add(name,v,'一次完整块写已到稳定介质。');
  }
  add('断电','停止','保留已完成的块写，丢弃内存进度。');
  if(record && commit){ mapped=true; used=true; }
  add('重挂',mapped?'AB':'A',record&&commit?'重放已提交的映射和位图。':'没有已提交日志，直接读当前映射。');
  const tone=mapped!==used?'bad':'ok';
  const verdict=mapped!==used?'文件读到 AB，但块 8 仍标为空闲，后续分配可能覆盖 B。':
    mapped?'读到 AB，块 8 已占用。':'读到旧版本 A，块 8 尚未分配。';
  return {steps,cells:snapshot(),tone,verdict};
}
const sample={cut:4,log:true};
console.log(explore(sample));
