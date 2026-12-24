const lab = { title: '一张路由表，三个可选出口', controls: [
  ['zone','目的 IP 第三段',2,0,5,1],
  ['local','保留机房路由',true],
  ['ttl','到达时的 TTL',3,1,6,1]
] };
function explore({zone,local,ttl}){
  const ip = [10,0,zone,9];
  const table = [[0,0,'默认'],[10,16,'校区']];
  if(local) table.push([10,24,'机房']);
  const number = bytes => bytes.reduce((x,b) => x*256+b,0);
  let best = null, left=ttl;
  const cells = () => [
    ['目的',ip.join('.'),'focus'],
    ...table.map(row=>['/'+row[1],row[2],row===best?'ok':'']),
    ['TTL',String(left),left?'':'bad']
  ];
  const steps = [['取出 IP 包',ip.join('.'),'旧链路帧已完成这一跳。',cells()]];
  for(const row of table){
    const [first,len,name] = row;
    const base = number([first,0,len===24?2:0,0]);
    const width = 2**(32-len);
    const match = Math.floor(number(ip)/width)===Math.floor(base/width);
    if(match && (!best || len>best[1])) best=row;
    steps.push(['比较 /'+len,match?'匹配':'不匹配',
      name+'出口比较前 '+len+' 位。当前最具体的是'+best[2]+'。',cells()]);
  }
  left--;
  steps.push(['检查 TTL',left?best[2]:'丢弃',left?'重新成帧送往所选出口。':'寿命耗尽，停止转发。',cells()]);
  return {steps,cells:cells(),tone:left?'ok':'warn',
    verdict:left?'发往'+best[2]+'，剩余 TTL 为 '+left+'。这里只确认下一跳。':'到达时 TTL 只有 1，选中出口也不能继续转发。'};
}
const sample={zone:2,local:true,ttl:3};
console.log(explore(sample));
