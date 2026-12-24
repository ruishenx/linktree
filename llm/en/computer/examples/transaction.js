const lab = { title:'Two reads, two commit orders', controls:[
  ['mode','Update method',0,['Overwrite using old value','Add to current','Check version']],
  ['reverse','B commits first',false],
  ['overlap','Both read old version',true]
] };
function explore({mode,reverse,overlap}){
  let score=80,version=7,blocked=0;
  const people=[{name:'A',delta:2},{name:'B',delta:3}],steps=[];
  if(reverse) people.reverse();
  const cells=()=>[['Stored score',score+'','focus'],['Version','V'+version,''],
    ...people.map(p=>[p.name,p.state||'Unread',p.state==='Conflict'?'warn':''])];
  function read(p){
    p.before=score;
    p.v=version;
    p.state=score+' points';
    steps.push([p.name+' reads','V'+version,'Planned increase · '+p.delta+' points.',cells()]);
  }
  function write(p){
    const conflict=mode===2&&p.v!==version;
    if(conflict) blocked++;
    else {
      score=(mode===1?score:p.before)+p.delta;
      version++;
    }
    p.state=conflict?'Conflict':'Saved';
    steps.push([p.name+' commits',p.state,conflict?'Stale version no longer matches.':'Now '+score+' points.',cells()]);
  }
  const [a,b]=people;
  read(a);
  if(overlap) read(b);
  write(a);
  if(!overlap) read(b);
  write(b);
  return {steps,cells:cells(),tone:blocked?'warn':score===85?'ok':'bad',
    verdict:'Final score · '+score+' points. '+(blocked?'One blocked. Check before resubmitting.':score===85?'Both independent changes survived.':'Both reported success but one was overwritten.')};
}
const sample={mode:0,reverse:false,overlap:true};
console.log(explore(sample));
