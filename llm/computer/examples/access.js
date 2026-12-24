const lab = { title:'给不同读者准备最小结果', controls:[
  ['role','模拟身份',0,['学生甲','一班教师','统计助手','未确认']],
  ['published','乙已发布',false],
  ['self','甲已发布',true]
] };
function explore({role,published,self}){
  const rows=[
    {id:'甲',room:1,score:80,comment:'补证明',pub:self},
    {id:'乙',room:1,score:90,comment:'补样例',pub:published},
    {id:'丙',room:2,score:70,comment:'再验算',pub:true}
  ];
  const who=['学生甲','一班教师','统计助手','未确认'][role];
  const chosen=rows.filter(r=>{
    if(role===0) return r.id==='甲' && r.pub;
    if(role===1) return r.room===1;
    if(role===2) return r.room===1 && r.pub;
    return false;
  });
  // 只有允许交付的字段才能进入输出。
  let out=[];
  if(role===0) out=chosen.map(r=>r.id+' '+r.score);
  if(role===1) out=chosen.map(r=>r.id+' '+r.score+' '+r.comment);
  if(role===2 && chosen.length>=2){
    const sum=chosen.reduce((s,r)=>s+r.score,0);
    out=['均分 '+sum/chosen.length];
  }
  const reason=role===2?'已发布样本不足两条。':role===3?'身份未确认。':'个人成绩尚未发布。';
  const cells=rows.map(r=>[r.id+' · '+r.room+' 班',chosen.includes(r)?'参与':'排除',chosen.includes(r)?'focus':'']);
  const steps=[
    ['模拟身份',who,'用已给定的身份选择规则。'],
    ['内部选行',chosen.length+' 行','蓝色表示可用于本次计算，不意味着交付明细。',cells],
    ['处理字段',role===2?'求均分':role===1?'含评语':role===0?'限本人':'拒绝','检查允许的输出类型。'],
    ['交付结果',out.length+' 项',out.length?out.join('，'):reason]
  ];
  return {steps,cells,tone:out.length?'ok':'warn',verdict:out.length?'接收者只得到 '+out.join('，')+'。':'不交付记录。'+reason};
}
const sample={role:0,published:false,self:true};
console.log(explore(sample));
