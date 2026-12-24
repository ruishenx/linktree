const lab={title:'把模型的提议和执行权限拆开',controls:[
 ['write','授权范围',1,['只给建议','可以改副本']],
 ['target','提议对象',0,['导出程序','验收文件']],
 ['stale','副本已更新',false]
]};
function explore({write,target,stale}){
 // 以字段清单代表极小的导出程序，使用内存副本。
 const dir={exporter:['姓名'],test:['姓名','分数']};
 const request={key:['exporter','test'][target],expected:7,after:['姓名','分数']};
 const rev=stale?8:7;
 const allowed=write===1 && request.key==='exporter', apply=allowed&&rev===request.expected;
 const frame=()=>[['导出列',dir.exporter.join(' · '),'focus'],['验收列',dir.test.join(' · '),''],['版本',rev,'']];
 const before=frame();
 if(apply)dir[request.key]=request.after;
 const fine=JSON.stringify(dir.exporter)===JSON.stringify(dir.test);
 const cells=frame();cells[2][1]=rev+Number(apply);
 return {steps:[
  ['提议',request.key,'候选请求不改变目录。',before],
  ['核权',allowed?'允许':'拒绝','只有导出程序属于可修改范围。',before],
  ['核版本',!allowed?'未执行':rev===7?'匹配':'过期','基线有变化应重新读取。',before],
  ['写入',apply?'副本更新':'无变更','不触碰真实项目。',cells],
  ['读回',fine?'一致':'仍缺列','用原本固定的验收列独立比对。',cells]],
  cells,tone:fine?'ok':'warn',verdict:fine?'副本的导出列已匹配。仍需验证行内容，再由人决定是否合入。':'没有写入。'+(!allowed?'提议超出了授权范围。':'先重新读取副本并生成新差异。')};
}
const sample={write:1,target:0,stale:false};
console.log(explore(sample));
