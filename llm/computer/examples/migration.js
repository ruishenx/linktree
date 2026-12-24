const lab = { title:'三条旧记录与一个新精度', controls:[
  ['miss','漏掉同步写入',true],
  ['zero','误把空值当零',false],
  ['decimal','试写新成绩 83.5',false]
] };
function explore({miss,zero,decimal}){
  const old=[83,null,0], next=[],steps=[];
  const convert=x=>x===null?null:x*10;
  const fmt=x=>x===null?'空':x===undefined?'—':String(x);
  const cells=()=>old.map((x,i)=>['甲乙丙'[i]+' · 旧/新',fmt(x)+' / '+fmt(next[i]),
    next[i]===undefined?'':convert(x)===next[i]?'ok':'bad']);
  steps.push(['扩展','3 行','新增一列，旧列仍可读取。',cells()]);
  for(const x of old) next.push(zero&&x===null?0:convert(x));
  steps.push(['回填','单位 × 10','既要换单位，也要保留空值的含义。',cells()]);
  old[0]=84;
  if(!miss) next[0]=convert(old[0]);
  steps.push(['甲改分','84 分',miss?'只有旧列更新。':'两列同时更新。',cells()]);
  const bad=old.filter((x,i)=>convert(x)!==next[i]).length;
  steps.push(['逐行核对',bad+' 行有差异','把每一行与应有的转换值比较。',cells()]);
  const extra=decimal?835:830, reversible=extra%10===0;
  const view=[...cells(),['试写值',String(extra),reversible?'ok':'warn']];
  steps.push(['另测恢复',reversible?'可还原':'丢精度','试写 '+extra/10+' 分，旧列仅能表示整数。',view]);
  return {steps,cells:view,tone:bad?'bad':reversible?'ok':'warn',
    verdict:'旧数据有 '+bad+' 行差异。'+(!reversible?'试写值无法无损退回旧列。':bad?'暂停切换，先修复差异。':'本组样本通过，仍需全量核验与恢复演练。')};
}
const sample={miss:true,zero:false,decimal:false};
console.log(explore(sample));
