const lab={title:'Share a CPU between two jobs',controls:[
  ['fifo','First come, first served',false],['q','Round-robin quantum',2,1,5,1],['cost','Switch cost',0,0,1,1]
]};
function explore({fifo,q,cost}){
  const queue=['A','B'], left={A:5,B:2}, first={}, slices=[],steps=[];
  let time=0,previous='';
  function snapshot(){
    return Array.from({length:11},(_,i)=>[String(i),slices[i]||'·',
      slices[i]==='Switch'?'warn':slices[i]==='A'?'focus':slices[i]?'ok':'']);
  }
  steps.push(['Arrive together','A · 5, B · 2','Numbers mark tick starts.',snapshot()]);
  while(queue.length){
    const task=queue.shift();
    if(previous && previous!==task && cost){ slices.push('Switch'); time++; }
    if(first[task]===undefined) first[task]=time;
    const span=fifo?left[task]:Math.min(q,left[task]);
    const begin=time;
    for(let k=0;k<span;k++) slices.push(task);
    time+=span;
    left[task]-=span;
    if(left[task]) queue.push(task);
    steps.push(['Run '+task,begin+' → '+time,'Ticks used · '+span+'. Ticks left for '+task+' · '+left[task]+'.',snapshot()]);
    previous=task;
  }
  const cells=snapshot(),tone=time>7?'warn':'ok';
  const verdict='B first runs at tick '+first.B+'. Total time · '+time+' ticks. Switching overhead · '+(time-7)+(time===8?' tick.':' ticks.');
  steps.push(['Finish',time+' ticks',verdict,cells]);
  return {steps,cells,verdict,tone};
}
const sample={fifo:false,q:2,cost:0};
console.log(explore(sample));
