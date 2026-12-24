const lab={title:'每完成一项，就划掉它的出边',controls:[
  ['cycle','计分反过来等校对',false],['missing','遗漏校对到发布的边',false]
]};
function explore({cycle,missing}){
  const names=['答卷','名单','计分','校对','发布'];
  const required=[[0,2],[1,3],[2,3],[3,4]];
  const edges=missing?required.slice(0,-1):required.slice();
  if(cycle) edges.push([3,2]);
  const out=names.map(()=>[]), deg=names.map(()=>0), queue=[], order=[], steps=[];
  for(const [a,b] of edges){out[a].push(b);deg[b]++;}
  names.forEach((_,i)=>{if(deg[i]===0)queue.push(i);});
  const snapshot=()=>names.map((v,i)=>[v,order.includes(i)?'完成':deg[i]+' 入边',
    order.includes(i)?'ok':deg[i]?'':'focus']);
  steps.push(['建图',edges.length+' 条边',edges.map(([i,j])=>names[i]+'→'+names[j]).join('，'),snapshot()]);
  for(let head=0;head<queue.length;head++){
    const x=queue[head]; order.push(x);
    for(const y of out[x]) if(--deg[y]===0) queue.push(y);
    const ready=queue.slice(head+1).map(i=>names[i]);
    steps.push(['完成',names[x],ready.length?'就绪队列为 '+ready.join('、'):'就绪队列已空。',snapshot()]);
  }
  const wrong=required.some(([a,b])=>order.includes(b)&&(!order.includes(a)||order.indexOf(a)>order.indexOf(b)));
  const stuck=order.length<names.length;
  const verdict=(stuck?'有环，仍有 '+(names.length-order.length)+' 项受阻。':'图内任务都排完了。')+
    (wrong?'按独立约束复查，发布早于校对完成。':'已排出的步骤符合本例的独立前置要求。');
  const cells=snapshot();
  steps.push(['核对',order.length+' / '+names.length,verdict,cells]);
  return {steps,cells,tone:wrong||stuck?'bad':'ok',verdict};
}
const sample={cycle:false,missing:false};
console.log(explore(sample));
