const lab = { title:'保存回执和读回时刻', controls:[
  ['policy','确认条件',1,['只等 A','另等任一副本应用','等两个副本应用']],
  ['where','从哪台读',2,['A','B','C']],
  ['wait','收到确认后再等（毫秒）',0,0,100,10]
] };
function explore({policy,where,wait}){
  const applied=[0,20,80], names=['A','B','C'];
  const ack=[...applied].sort((a,b)=>a-b)[policy], read=ack+wait;
  const view=t=>applied.map((time,i)=>[names[i],time<=t?'V8 · 85':'V7 · 80',time<=t?'ok':'warn']);
  const steps=[['写入 A','0 ms','主机本地已持久保存第 8 版。',view(0)]];
  for(let i=1;i<3;i++){
    if(applied[i]<=ack) steps.push([names[i]+' 应用',applied[i]+' ms','日志已重放，查询可以读到第 8 版。',view(applied[i])]);
  }
  steps.push(['回复成功',ack+' ms','满足当前确认条件。',view(ack)]);
  const fresh=applied[where]<=read;
  steps.push(['读取 '+names[where],read+' ms',fresh?'该节点已应用本次更新。':'该节点仍停留在第 7 版。',view(read)]);
  return {steps,cells:view(read),tone:fresh?'ok':'warn',
    verdict:'等待确认 '+ack+' ms。再过 '+wait+' ms 从 '+names[where]+' 读到 '+(fresh?'85 分。':'80 分，写入并未因此失效。')};
}
const sample={policy:1,where:2,wait:0};
console.log(explore(sample));
