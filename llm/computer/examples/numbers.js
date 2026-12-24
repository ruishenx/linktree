const lab = { title:'固定四位，切换整数读法', controls:[
  ['a','输入 A',7,0,15,1],['b','输入 B',1,0,15,1],
  ['signed','按补码解释',true]
] };
function explore({a,b,signed}) {
  const view = n => signed && n>=8 ? n-16 : n;
  const low = (a+b)&15;
  const exact = view(a)+view(b);
  const overflow = exact!==view(low);
  const bits = n => n.toString(2).padStart(4,'0');
  const cells = [['A',bits(a),''],['B',bits(b),''],['进位',String((a+b)>>4),'focus'],
    ['低四位',bits(low),overflow?'warn':'ok']];
  const reveal = n => cells.map(([k,v,c],i)=>i<n?[k,v,c]:[k,'·','']);
  return {steps:[
    ['按约定读',view(a)+' 和 '+view(b),signed?'最高位权重为 −8。':'最高位权重为 8。',reveal(2)],
    ['数学和',String(exact),'先用足够宽的整数计算。',reveal(2)],
    ['截取',bits(low),'只写回低四位，查看高位进位。'],
    ['重读',String(view(low)),'与数学和比较即可知道结果能否表示。']
  ],cells,tone:overflow?'warn':'ok',
    verdict:exact+' 写回后读成 '+view(low)+'。'+(overflow?'超出所选范围。':'所选读法下结果可表示。')};
}
const sample = {a:7,b:1,signed:true};
console.log(explore(sample));
