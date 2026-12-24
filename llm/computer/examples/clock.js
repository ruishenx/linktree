const lab = { title:'长按一次，数一数提交脉冲', controls:[
  ['ticks','按下持续拍数',3,1,5,1],
  ['edge','只认从低到高的变化',true],
  ['bounce','加入一拍意外松开再按下',false]
] };
function explore({ticks,edge,bounce}) {
  const input=[0,...Array(ticks).fill(1),...(bounce?[0,1]:[]),0];
  const steps=[];
  let q=0,count=0,cells;
  input.forEach((d,i)=>{
    const old=q;
    // 先读取上一拍的 Q，再将本拍的 D 写回。
    const pulse=edge?d & (1-old):d;
    count+=pulse;
    q=d;
    cells=[['采样 D',String(d),'focus'],['旧 Q',String(old),''],
      ['提交',String(pulse),pulse?'ok':''],['新 Q',String(q),'focus'],
      ['累计',String(count),count>1?'warn':'']];
    steps.push(['第 '+(i+1)+' 拍',old+' → '+q,
      pulse?'产生一次提交请求。':'这一拍没有发送。',cells]);
  });
  return {steps,cells,tone:count===1?'ok':'warn',
    verdict:'一次手指动作，电路发出 '+count+' 次请求。'+
      (count>1?'检查长按或抖动形成的重复信号。':'本组输入只触发了一次。')};
}
const sample = {ticks:3,edge:true,bounce:false};
console.log(explore(sample));
