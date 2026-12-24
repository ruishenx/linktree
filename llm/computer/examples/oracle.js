const lab={title:'四个样本能抓住几种错误？',controls:[
 ['suite','验收集',1,['仅正常分','补临界值','再补零分','补空值']],
 ['shared','错误地让被测程序给答案',false]
]};
function explore({suite,shared}){
 const cases=[[86,'合格'],[60,'合格'],[0,'未合格'],[null,'待确认']].slice(0,suite+1);
 const grade=x=>x===null?'待确认':x>=60?'合格':'未合格';
 const candidates=[x=>x===60?'未合格':grade(x),x=>x===0?'待确认':grade(x),x=>x===null?'未合格':grade(x)];
 const names=['边界改严','零变空','空变零'];
 const found=candidates.map(fn=>cases.find(([x,answer])=>fn(x)!==(shared?fn(x):answer)));
 const cells=found.map((c,i)=>[names[i],c?'拦下':'漏过',c?'ok':'bad']);
 const steps=found.map((c,i)=>[names[i],c?'检出':'未检出',c?'样本 '+(c[0]??'空')+' 暴露错误。':'当前验收没有发现这种差别。',cells.map((x,j)=>j<=i?x:[names[j],'待测',''])]);
 const count=found.filter(Boolean).length;
 return {steps,cells,tone:count===3?'ok':'warn',verdict:'发现 '+count+'/3 种故意引入的错误。'+
   (shared?'实现与答案完全同源，测试不能识别这些错误。':'分母只包含这三种错误。')};
}
const sample={suite:1,shared:false};
console.log(explore(sample));
