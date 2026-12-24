const lab = { title:'把进程地址翻译成物理地址', controls:[
  ['addr','虚拟地址',37,0,63,1],
  ['process','选择进程',0,['进程甲','进程乙']],
  ['write','请求写入',false]
] };
function explore({addr,process,write}) {
  // 每个条目为 [页框号, 允许写]。两张表的第 1 页共享同一只读页框。
  const tables=[[[5,true],[3,false],[7,true],null],
                [[1,true],[3,false],[4,true],null]];
  const page=Math.floor(addr/16), offset=addr%16;
  const table=tables[process], item=table[page];
  const allowed=!!item && (!write || item[1]);
  const cells=table.map((r,i)=>['虚页 '+i,r?'框 '+r[0]+(r[1]?' 可写':' 只读'):'未映射',
    i===page?(allowed?'ok':'bad'):'']);
  const msg=!item?'无映射':!allowed?'无写权限':'允许';
  const result=allowed?String(item[0]*16+offset):'不访存';
  return {steps:[
    ['拆地址',page+' 页 + '+offset,'高位选页，页内偏移保持不变。',cells.map(c=>[c[0],'·',''])],
    ['选页表',process?'进程乙':'进程甲','用当前进程的页表查询第 '+page+' 项。',cells.map(([k,v,c])=>[k,v,c?'focus':''])],
    ['权限',msg,write?'请求修改一个字节。':'请求读取一个字节。'],
    ['结果',result,allowed?'物理地址等于页框号乘 16 加偏移。':'本次访问被阻止，交给系统处理。']
  ],cells,tone:allowed?'ok':'warn',
    verdict:'虚拟地址 '+addr+'，'+(allowed?'对应物理地址 '+result+'。':msg+'，没有执行目标访问。')};
}
const sample = {addr:37,process:0,write:false};
console.log(explore(sample));
