const lab = { title:'同时核对最快和最慢路径', controls:[
  ['period','时钟周期（ns）',10,5,16,1],
  ['max','最长组合延迟（ns）',6,4,10,1],
  ['fix','两条路径都增加 1 ns 延迟',false]
] };
function explore({period,max,fix}) {
  // 教学模型的所有延迟用 ns 表示，假定无时钟偏斜。
  const added=Number(fix);
  const first=1+1+added;  // 最早输出改变 + 最短路径
  const last=2+max+added; // 最晚输出稳定 + 最长路径
  const hold=first-3;
  const setup=period-1-last;
  const unit=x=>x+' ns';
  const state=x=>x<0?'bad':x===0?'warn':'ok';
  const cells=[['最早变化',unit(first),'focus'],['保持余量',unit(hold),state(hold)],
    ['最晚稳定',unit(last),'focus'],['建立余量',unit(setup),state(setup)]];
  const reveal = n => cells.map(([k,v,c],i)=>i<n?[k,v,c]:[k,'·','']);
  return {steps:[
    ['发射','0 ns','两个寄存器同一拍采样，旧值仍需保持。',reveal(0)],
    ['保持检查',unit(hold),'最快路径到达不得早于 3 ns。',reveal(2)],
    ['传播',unit(last),'最迟稳定时间包含发射寄存器与组合路径。',reveal(3)],
    ['建立检查',unit(setup),'最晚必须在 '+unit(period-1)+' 稳定。']
  ],cells,tone:state(Math.min(hold,setup)),
  verdict:'本组合'+(Math.min(hold,setup)<0?'不能保证正确采样。':'满足简化约束。')+
    '保持余量 '+unit(hold)+'，建立余量 '+unit(setup)+'。'};
}
const sample = {period:10,max:6,fix:false};
console.log(explore(sample));
