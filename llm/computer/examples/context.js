const lab={title:'删掉身份，保留同一种失败',controls:[
 ['kind','交给模型的字段',2,['整条虚构记录','替换成 AB','替换成木乙']],
 ['limit','字节上限',4,1,7,1],['note','额外保留备注',false]
]};
function explore({kind,limit,note}){
 const fake={姓名:'李甲',班级:'示例班',备注:'虚构示例'};
 const sample=kind?{姓名:['','AB','木乙'][kind]}:{...fake};
 if(note)sample.备注=fake.备注;
 function test(text){
   const buf=new TextEncoder().encode(text), head=buf.slice(0,limit);
   let outcome;
   try{outcome=new TextDecoder('utf-8',{fatal:true}).decode(head)===text?'完整':'被截短'}
   catch{outcome='解码失败'}
   return {n:buf.length,m:head.length,outcome};
 }
 const before=test(fake.姓名),after=test(sample.姓名);
 const same=JSON.stringify(before)===JSON.stringify(after);
 const clean=kind>0&&!note;
 const cells=[['姓名',sample.姓名,'focus'],['班级',sample.班级??'已移除',sample.班级?'warn':'ok'],['备注',sample.备注??'已移除',sample.备注?'warn':'ok']];
 return {steps:[['基线',before.outcome,'原记录的姓名有 '+before.n+' 字节。'],
  ['投影',Object.keys(sample).length+' 字段','仅传递必要字段。'],['切片',after.m+' / '+after.n,'取字节前缀。'],
  ['复测',after.outcome,'对比输入长度、保留长度以及解码状态。']],
  cells,tone:same&&clean?'ok':'warn',verdict:(same?'通过本例的特征对照。':'未保留原特征。')+(!clean?'仍有不必要的原始字段。':'已移除附加字段。')};
}
const sample={kind:2,limit:4,note:false};
console.log(explore(sample));
