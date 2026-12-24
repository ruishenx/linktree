const lab={title:'把一颗 CPU 分给两份作业',controls:[
  ['fifo','先到先服务',false],['q','轮转时间片',2,1,5,1],['cost','切换开销',0,0,1,1]
]};
function explore({fifo,q,cost}){
  const queue=['甲','乙'], left={甲:5,乙:2}, first={}, slices=[],steps=[];
  let time=0,previous='';
  function snapshot(){
    return Array.from({length:11},(_,i)=>[String(i),slices[i]||'·',
      slices[i]==='换'?'warn':slices[i]==='甲'?'focus':slices[i]?'ok':'']);
  }
  steps.push(['一起到达','甲 5 乙 2','横轴数字是每拍的起点。',snapshot()]);
  while(queue.length){
    const task=queue.shift();
    if(previous && previous!==task && cost){ slices.push('换'); time++; }
    if(first[task]===undefined) first[task]=time;
    const span=fifo?left[task]:Math.min(q,left[task]);
    const begin=time;
    for(let k=0;k<span;k++) slices.push(task);
    time+=span;
    left[task]-=span;
    if(left[task]) queue.push(task);
    steps.push([task+' 运行',begin+' → '+time,'本次运行 '+span+' 拍，'+task+' 还需 '+left[task]+' 拍。',snapshot()]);
    previous=task;
  }
  const cells=snapshot(),tone=time>7?'warn':'ok';
  const verdict='乙首次运行在第 '+first.乙+' 拍起点，总耗时 '+time+' 拍，其中切换占 '+(time-7)+' 拍。';
  steps.push(['结清',time+' 拍',verdict,cells]);
  return {steps,cells,verdict,tone};
}
const sample={fifo:false,q:2,cost:0};
console.log(explore(sample));
