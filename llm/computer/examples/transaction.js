const lab = { title:'两次读取，两个提交顺序', controls:[
  ['mode','变更方法',0,['旧值覆盖','当前值加分','检查版本']],
  ['reverse','乙先提交',false],
  ['overlap','两人同时读旧版',true]
] };
function explore({mode,reverse,overlap}){
  let score=80,version=7,blocked=0;
  const people=[{name:'甲',delta:2},{name:'乙',delta:3}],steps=[];
  if(reverse) people.reverse();
  const cells=()=>[['库内分数',score+'','focus'],['版本','V'+version,''],
    ...people.map(p=>[p.name,p.state||'未读',p.state==='冲突'?'warn':''])];
  function read(p){
    p.before=score;
    p.v=version;
    p.state=score+' 分';
    steps.push([p.name+'读取','V'+version,'计划加 '+p.delta+' 分。',cells()]);
  }
  function write(p){
    const conflict=mode===2&&p.v!==version;
    if(conflict) blocked++;
    else {
      score=(mode===1?score:p.before)+p.delta;
      version++;
    }
    p.state=conflict?'冲突':'已保存';
    steps.push([p.name+'提交',p.state,conflict?'旧版本不再满足更新条件。':'现在是 '+score+' 分。',cells()]);
  }
  const [a,b]=people;
  read(a);
  if(overlap) read(b);
  write(a);
  if(!overlap) read(b);
  write(b);
  return {steps,cells:cells(),tone:blocked?'warn':score===85?'ok':'bad',
    verdict:'最终 '+score+' 分。'+(blocked?'拦下一笔，需核对后再提交。':score===85?'两笔独立加分都已保留。':'两次都报告成功，但有一笔被覆盖。')};
}
const sample={mode:0,reverse:false,overlap:true};
console.log(explore(sample));
