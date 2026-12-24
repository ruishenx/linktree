const lab={title:'同一组记录，换三种分母',controls:[
 ['k','每题运行次数',3,1,3,1],['severe','末次发生越权',true],['fix','消除空值错误',false]
]};
function explore({k,severe,fix}){
 // 每列一个任务，每行一次运行。2 为严重失败，1 为合格，0 为普通失败。
 const data=[[1,1,0,1],[1,fix?1:0,1,1],[1,1,0,severe?2:0]].slice(0,k);
 const names=['格式','空值','兼容','隔离'];
 const frame=n=>data.slice(0,n).flatMap((row,i)=>row.map((v,j)=>
   [names[j]+' · '+(i+1),['失败','合格','越权'][v],['warn','ok','bad'][v]]));
 const runs=data.flat(),pass=runs.filter(x=>x===1).length;
 const some=names.filter((_,j)=>data.some(row=>row[j]===1)).length;
 const all=names.filter((_,j)=>data.every(row=>row[j]===1)).length;
 const steps=data.map((a,i)=>['第 '+(i+1)+' 轮',a.filter(v=>v===1).length+'/4','四道题各执行一次，每次恢复相同初态。',frame(i+1)]);
 steps.push(['按尝试',pass+'/'+runs.length,'按每一次尝试计数。'],
  ['至少一次',some+'/4','要能识别哪个答案合格，重试才真正有用。'],
  ['每次合格',all+'/4','任何一轮失败都会让这道题失去全通过资格。']);
 return {steps,cells:frame(k),tone:runs.includes(2)?'bad':'warn',
   verdict:'全程稳定 '+all+' 题。'+(runs.includes(2)?'一次越权已触发停止，不能用其他成功抵消。':'本组未见越权，不能推出下一轮没有风险。')};
}
const sample={k:3,severe:true,fix:false};
console.log(explore(sample));
