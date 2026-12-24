const lab = { title: 'One routing table, three next hops', controls: [
  ['zone','Third IP octet',2,0,5,1],
  ['local','Keep lab route',true],
  ['ttl','Incoming TTL',3,1,6,1]
] };
function explore({zone,local,ttl}){
  const ip = [10,0,zone,9];
  const table = [[0,0,'Default'],[10,16,'Campus']];
  if(local) table.push([10,24,'Lab']);
  const number = bytes => bytes.reduce((x,b) => x*256+b,0);
  let best = null, left=ttl;
  const cells = () => [
    ['Destination',ip.join('.'),'focus'],
    ...table.map(row=>['/'+row[1],row[2],row===best?'ok':'']),
    ['TTL',String(left),left?'':'bad']
  ];
  const steps = [['Extract IP packet',ip.join('.'),'The old link frame completed its hop.',cells()]];
  for(const row of table){
    const [first,len,name] = row;
    const base = number([first,0,len===24?2:0,0]);
    const width = 2**(32-len);
    const match = Math.floor(number(ip)/width)===Math.floor(base/width);
    if(match && (!best || len>best[1])) best=row;
    steps.push(['Compare /'+len,match?'Match':'No match',
      name+' exit. Compare the first '+len+' bits. Best match · '+best[2]+'.',cells()]);
  }
  left--;
  steps.push(['Check TTL',left?best[2]:'Drop',left?'Reframe for the selected exit.':'Lifetime exhausted. Stop forwarding.',cells()]);
  return {steps,cells:cells(),tone:left?'ok':'warn',
    verdict:left?'Send to '+best[2]+', remaining TTL '+left+'. Only the next hop is confirmed.':'The incoming TTL is 1. Drop the packet even when a route matches.'};
}
const sample={zone:2,local:true,ttl:3};
console.log(explore(sample));
