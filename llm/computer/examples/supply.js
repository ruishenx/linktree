const lab={title:'在两个干净目录重建同一份源码',controls:[
 ['lock','固定解析结果',false],['update','仓库出现新版',true],['stamp','把构建时间写进输出',false]
]};
function explore({lock,update,stamp}){
 // 模拟仓库只提供两个候选，都在指定范围内。
 function build(t){
   const versions=t&&update?['1.0.0','1.1.0']:['1.0.0'];
   const v=lock?'1.0.0':versions.at(-1);
   const date=['2026','12','23'].join(v==='1.0.0'?'-':'/');
   const outputs=['教师端','学生端'].map(name=>name+' '+date+(stamp?' #'+t:''));
   return {v,outputs};
 }
 const a=build(0),b=build(1);
 const changed=a.outputs.filter((s,i)=>s!==b.outputs[i]).length;
 return {steps:[['依赖范围','1.x','格式化器由共享的报表库引入。'],
 ['首次构建',a.v,a.outputs.join('，')],['再次构建',b.v,b.outputs.join('，')],
 ['比对',changed+' 处不同','逐个比较两份导出文本，保留所有字符。']],
 cells:[['旧版本',a.v,''],['新版本',b.v,a.v===b.v?'ok':'warn'],['教师端',b.outputs[0].slice(4),'focus'],['学生端',b.outputs[1].slice(4),'focus']],
 tone:changed?'warn':'ok',verdict:changed?(a.v===b.v?'依赖相同，变化来自时间。':'共享依赖同时影响两个应用。'+(stamp?'另有时间差异。':'')):'本例两份产物相同，功能是否正确仍需测试。'};
}
const sample={lock:false,update:true,stamp:false};
console.log(explore(sample));
