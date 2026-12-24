const lab={title:'四份记录，三种平均分',controls:[
 ['rule','纳入条件',0,['只算已评分','按全班人数','跳过所有假值']],
 ['mark','甲的分数',90,0,100,1],['extra','丙已补录 60 分',false]
]};
function explore({rule,mark,extra}){
 const scores=[mark,0,extra?60:null,null],state=['已评','已评',extra?'已评':'未录','缺考'];
 const use=scores.map((x,i)=>[state[i]==='已评',true,Boolean(x)][rule]);
 const grid=n=>scores.map((v,i)=>['甲乙丙丁'[i]+' · '+state[i],v??'空',i>=n?'':use[i]?'ok':'warn']);
 let sum=0,count=0;
 const steps=scores.map((x,i)=>{
   if(use[i]){sum+=x??0;count++}
   return ['处理'+'甲乙丙丁'[i],sum+' ÷ '+count,
    (use[i]?'计入本行，':'跳过本行，')+'累计总分 '+sum+'，分母 '+count+'。',grid(i+1)];
 });
 const mean=count?+(sum/count).toFixed(2):'未定义';
 const right=use.every((u,i)=>u===(state[i]==='已评'));
 steps.push(['平均分',mean,'先审计哪些行进入了分母，再核对最后的除法。']);
 return {steps,cells:grid(4),tone:right?'ok':'bad',verdict:'均分 '+mean+'。'+
   (right?'符合只统计已评分的约定。':'纳入名单偏离约定，即使均分碰巧相等也不能通过。')};
}
const sample={rule:0,mark:90,extra:false};
console.log(explore(sample));
