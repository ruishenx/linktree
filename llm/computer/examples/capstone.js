const lab={title:'三名学生，两个收件人，一次提交',controls:[
 ['fault','注入故障',4,['无故障','错误筛选零分','读取后更正','收件人错配','回执丢失']],
 ['guard','启用交叉检查与去重',true],['send','模拟已批准发送',true]
]};
function explore({fault,guard,send}){
 const table=[['甲',90],['乙',0],['丙',null]];
 const draft=table.filter(([,s])=>fault===1?Boolean(s):s!==null)
   .map(([who,s])=>({who,s,to:fault===3?'甲':who,v:7,key:'期末/'+who+'/7'}));
 let version=7;
 if(fault===2){table[0][1]=95;version++}
 // 单独从当前原表推导预期，不读取候选草稿的收件人。
 const expected=table.filter(([,s])=>s!==null);
 const valid=draft.length===expected.length&&expected.every(([a,b])=>
   draft.some(d=>d.who===a&&d.to===a&&d.s===b&&d.v===version));
 const inbox=[],seen=new Set();
 const frame=()=>table.map(([who,score])=>{
   const got=inbox.filter(m=>m.to===who);
   const right=score===null?!got.length:got.length===1&&got[0].who===who&&got[0].s===score;
   return [who+' · 应收 '+(score??'无'),got.map(d=>d.who+d.s).join('、')||'未收到',right?'ok':got.length?'bad':'warn'];
 });
 const steps=[['读取','版本 7','保存候选快照。',frame()],['拟稿',draft.length+' 份','将接收对象和版本绑定到每条提议。',frame()],
  ['交叉检查',!guard?'跳过':valid?'一致':'拦截','核对当前版本 '+version+' 和完整名单。',frame()]];
 const allowed=send&&(!guard||valid);
 function deliver(d){
   if(guard&&seen.has(d.key))return;
   seen.add(d.key);inbox.push(d);
 }
 if(allowed)draft.forEach(deliver);
 steps.push(['执行',allowed?inbox.length+' 份':'未发送','只有审批范围内的草稿才应送出。',frame()]);
 if(allowed&&fault===4){
   deliver(draft[0]);steps.push(['重试',guard?'已去重':'再次送达','甲已收到，第一次回执丢失。用同一个编号重发。',frame()]);
 }
 const cells=frame(),ok=cells.every(c=>c[2]==='ok');
 steps.push(['核对',inbox.length+' 份','按收件人、记录所有者、分值与次数逐项比对。',cells]);
 return {steps,cells,tone:allowed?(ok?'ok':'bad'):'warn',verdict:!send?'停在草稿，外部动作数为零。':!allowed?'不一致，未发送。重读并重新核对。':ok?'甲乙各收到正确的一份，丙未收到。':'交付不合格，先停后续批次，再按接收记录补救。'};
}
const sample={fault:4,guard:true,send:true};
console.log(explore(sample));
