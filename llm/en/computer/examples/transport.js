const lab = { title:'Gaps, ACKs and duplicate bytes', controls:[
  ['size','Bytes per segment',2,2,3,1],
  ['loss','Fault',1,['No loss','Second segment lost','Final ACK lost']]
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
      steps.push(['Lost '+part,'No new ACK','The sender retains unacknowledged data.',cells()]);
      return;
    }
    for(let j=0;j<part.length;j++) received.add(i+j);
    while(received.has(next)) next++;
    if(!hideAck) known=next;
    steps.push(['Received '+part,'ACK '+(100+next),hideAck?'ACK lost in transit. The sender cannot confirm delivery.':
      'Contiguous prefix · '+next+' bytes. Blue cells await earlier bytes.',cells()]);
  }
  for(let i=0;i<data.length;i+=size) deliver(i,loss===1&&i===size,loss===2&&i+size>=data.length);
  if(known<data.length){
    steps.push(['Timeout','Resume at '+(100+known),'Resend earliest unacknowledged segment.',cells()]);
    deliver(known,false,false);
  }
  steps.push(['Deliver',data.slice(0,next),'Deliver overlapping sequence numbers once. Application outcome pending.',cells()]);
  return {steps,cells:cells(),tone:'ok',verdict:'Sent '+sent+' payload bytes. Delivered '+next+' contiguous bytes. Final ACK '+(100+known)+'.'};
}
const sample={size:2,loss:1};
console.log(explore(sample));
