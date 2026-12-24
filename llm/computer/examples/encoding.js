const lab = { title:'按字节截断，再解码', controls:[
  ['kind','输入',0,['A中B','A🌱B','ABC','AéB']],
  ['limit','最多保留的字节',3,1,6,1],
  ['strict','拒绝非法序列',true]
] };
function explore({kind,limit,strict}) {
  const s = ['A中B','A🌱B','ABC','Ae\u0301B'][kind];
  const bytes = new TextEncoder().encode(s);
  const hex = n => n.toString(16).padStart(2,'0').toUpperCase();
  // 用实际 UTF-8 字节切片，而非字符串的下标。
  const kept = bytes.slice(0,limit);
  const render = n => Array.from(bytes,(b,i) =>
    ['字节 '+i,hex(b),i<n?'ok':'warn']);
  let text,valid=true;
  try { text = new TextDecoder('utf-8',{fatal:true}).decode(kept); }
  catch { valid=false; text = strict?'拒绝解码':new TextDecoder().decode(kept); }
  const cells = render(kept.length);
  return {steps:[
    ['输入',s,Array.from(s).length+' 个码点，JavaScript 长度为 '+s.length+' 个 UTF-16 码元。',render(bytes.length)],
    ['编码',bytes.length+' B','格中是 UTF-8 字节的十六进制值。',render(bytes.length)],
    ['切片',kept.length+' B','橙色尾部被舍弃。',cells],
    ['解码',text,valid?'边界合法并不保证内容齐全。':'切断了一个多字节序列。',cells]
  ],cells,tone:valid?(kept.length===bytes.length?'ok':'warn'):'bad',
    verdict:'解码结果「'+text+'」。'+(kept.length===bytes.length?'所有字节都保留。':
      valid?'字节仍然合法，原文已有缺失。':strict?'需要重新取完整输入。':'替代符无法恢复遗失的字节。')};
}
const sample = {kind:0,limit:3,strict:true};
console.log(explore(sample));
