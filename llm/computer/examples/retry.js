const lab = { title:'一张更正单，两次请求',controls:[
  ['loss','故障',1,['首次请求丢失','回执丢失']],
  ['newKey','重试换新编号',false],
  ['change','重试改成加 3 分',false]
] };
function explore({loss,newKey,change}){
  let score=80,conflict=false;
  const records=new Map(),steps=[];
  const cells=()=>[['成绩',score+' 分','focus'],...['K1','K2'].map(k=>[k,
    records.has(k)?'+'+records.get(k).add:'空',records.has(k)?'ok':''])];
  function apply(id,add){
    const old=records.get(id);
    if(old){
      conflict=old.add!==add;
      return conflict?'同号参数冲突':'复用 '+old.score+' 分回执';
    }
    // 教学模型把修改和保存回执视为一个不可分的动作。
    score+=add;
    records.set(id,{add,score});
    return '已应用 +'+add;
  }
  steps.push(['首次尝试','K1','只打算加一次 2 分。',cells()]);
  const first=loss===0?'未到达':apply('K1',2);
  steps.push(['服务端',first,'客户端没有收到回执。',cells()]);
  const key=newKey?'K2':'K1', add=change?3:2;
  steps.push(['超时再试',key+' · +'+add,'服务端只能依据实际收到的记录判断。',cells()]);
  const outcome=apply(key,add);
  steps.push(['处理重试',outcome,conflict?'同号已有不同内容，拒绝改写。':'读取最后的业务记录数量。',cells()]);
  return {steps,cells:cells(),tone:conflict?'warn':score===82?'ok':'bad',
    verdict:'实际写入 '+records.size+' 笔，最终 '+score+' 分。'+(conflict?'需要人工核实意图。':score===82?'目标分数符合原始意图。':'与一次加 2 分的原始意图不符。')};
}
const sample={loss:1,newKey:false,change:false};
console.log(explore(sample));
