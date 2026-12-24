const lab={title:'Cross out outgoing edges as tasks finish',controls:[
  ['cycle','Make grading wait for review',false],['missing','Omit review-to-release edge',false]
]};
function explore({cycle,missing}){
  const names=['Answers','Roster','Grading','Review','Release'];
  const required=[[0,2],[1,3],[2,3],[3,4]];
  const edges=missing?required.slice(0,-1):required.slice();
  if(cycle) edges.push([3,2]);
  const out=names.map(()=>[]), deg=names.map(()=>0), queue=[], order=[], steps=[];
  for(const [a,b] of edges){out[a].push(b);deg[b]++;}
  names.forEach((_,i)=>{if(deg[i]===0)queue.push(i);});
  const snapshot=()=>names.map((v,i)=>[v,order.includes(i)?'Done':'In-degree '+deg[i],
    order.includes(i)?'ok':deg[i]?'':'focus']);
  steps.push(['Build graph',edges.length+' edges',edges.map(([i,j])=>names[i]+'→'+names[j]).join(', '),snapshot()]);
  for(let head=0;head<queue.length;head++){
    const x=queue[head]; order.push(x);
    for(const y of out[x]) if(--deg[y]===0) queue.push(y);
    const ready=queue.slice(head+1).map(i=>names[i]);
    steps.push(['Done',names[x],ready.length?'Ready queue · '+ready.join(', '):'Ready queue empty.',snapshot()]);
  }
  const wrong=required.some(([a,b])=>order.includes(b)&&(!order.includes(a)||order.indexOf(a)>order.indexOf(b)));
  const stuck=order.length<names.length;
  const verdict=(stuck?'Cycle detected. Blocked tasks · '+(names.length-order.length)+'. ':'All tasks scheduled. ')+
    (wrong?'Independent check failed. Release preceded review.':'The scheduled steps pass the separate prerequisite check.');
  const cells=snapshot();
  steps.push(['Check',order.length+' / '+names.length,verdict,cells]);
  return {steps,cells,tone:wrong||stuck?'bad':'ok',verdict};
}
const sample={cycle:false,missing:false};
console.log(explore(sample));
