const lab = { title:'缺口、确认与重复字节', controls:[
  ['size','每段字节数',2,2,3,1],
  ['loss','故障',1,['无丢失','第二段丢失','末次确认丢失']]
] };
function explore({size,loss}){
  const data='ABCDEF', received=new Set(), steps=[];
  let next=0, known=0, sent=0;
  function cells(){
    return [...data].map((c,k)=>[String(100+k),received.has(k)?c:'·',
      k<next?'ok':received.has(k)?'focus':'']);
  }
  function deliver(i,drop,hideAck){
    const part=data.slice(i,i+size);
    sent+=part.length;
    if(drop){
      steps.push(['丢失 '+part,'无新确认','发送端仍保留未确认的数据。',cells()]);
      return;
    }
    for(let j=0;j<part.length;j++) received.add(i+j);
    while(received.has(next)) next++;
    if(!hideAck) known=next;
    steps.push(['收到 '+part,'ACK '+(100+next),hideAck?'确认在回程丢失，发送端尚未得知。':
      '已连续收到 '+next+' 字节，蓝色格还在等待前面的字节。',cells()]);
  }
  for(let i=0;i<data.length;i+=size) deliver(i,loss===1&&i===size,loss===2&&i+size>=data.length);
  if(known<data.length){
    steps.push(['重传超时','从 '+(100+known),'重发最早未确认的一段。',cells()]);
    deliver(known,false,false);
  }
  steps.push(['交给应用',data.slice(0,next),'重叠序号只交付一次，业务结果仍待确认。',cells()]);
  return {steps,cells:cells(),tone:'ok',verdict:'发送了 '+sent+' 字节载荷，连续交付 '+next+' 字节。最终确认号为 '+(100+known)+'。'};
}
const sample={size:2,loss:1};
console.log(explore(sample));
