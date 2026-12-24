const lab = { title:'Acknowledgment and read time', controls:[
  ['policy','Acknowledge after',1,['A commits','One replica catches up','Both replicas catch up']],
  ['where','Read from',2,['A','B','C']],
  ['wait','Delay after acknowledgment (ms)',0,0,100,10]
] };
function explore({policy,where,wait}){
  const applied=[0,20,80], names=['A','B','C'];
  const ack=[...applied].sort((a,b)=>a-b)[policy], read=ack+wait;
  const view=t=>applied.map((time,i)=>[names[i],time<=t?'V8 · 85':'V7 · 80',time<=t?'ok':'warn']);
  const steps=[['Write A','0 ms','Version 8 is durable on the primary.',view(0)]];
  for(let i=1;i<3;i++){
    if(applied[i]<=ack) steps.push(['Apply on '+names[i],applied[i]+' ms','Log replayed. Queries see version 8.',view(applied[i])]);
  }
  steps.push(['Acknowledge',ack+' ms','Current acknowledgment rule satisfied.',view(ack)]);
  const fresh=applied[where]<=read;
  steps.push(['Read '+names[where],read+' ms',fresh?'This node applied the update.':'Still on version 7.',view(read)]);
  return {steps,cells:view(read),tone:fresh?'ok':'warn',
    verdict:'Acknowledgment took '+ack+' ms. After another '+wait+' ms, a read from '+names[where]+' returned '+(fresh?'85 points.':'80 points. The write remains valid.')};
}
const sample={policy:1,where:2,wait:0};
console.log(explore(sample));
