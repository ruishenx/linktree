const lab = { title:'让后一条加法等到正确数据', controls:[
  ['load','第一条为内存读取',true],
  ['uses','后一条需要第一条的结果',true],
  ['bypass','允许结果旁路',true]
] };
function explore({load,uses,bypass}) {
  // 同一拍允许先写回、后读寄存器。旁路输入在 EX 开始前要就绪。
  const ready=load?4:3;
  const ex=uses?Math.max(4,bypass?ready+1:6):4;
  const end=ex+2,wait=ex-4;
  const steps=[], names=['取指','译码','执行','访存级','写回'];
  for (let t=1;t<=end;t++) {
    const first=names[t-1]||'完成';
    const second=t<2?'待发':t===2?'取指':t===3?'译码':
      t<ex?'等待':names[t-ex+2];
    const cells=names.map((stage,i)=>{
      const a=first===stage, b=second===stage || (second==='等待' && i===1);
      return [stage,a?(load?'LW':'ADD'):b?(second==='等待'?'停':'ADD₂'):'·',
        a?'focus':b?(second==='等待'?'warn':'ok'):''];
    });
    steps.push(['第 '+t+' 拍',first+' / '+second,
      t===ex?'第二条使用操作数。':t===ready?'第一条在本拍末尾算出数据。':
      second==='等待'?'第二条留在译码级，执行级出现空位。':'蓝色跟踪第一条，绿色跟踪第二条。',cells]);
  }
  return {steps,cells:steps.at(-1)[3],tone:wait?'warn':'ok',
    verdict:'第二条在第 '+ex+' 拍进入执行，共停 '+wait+' 拍，两条指令在第 '+end+' 拍完成。'};
}
const sample = {load:true,uses:true,bypass:true};
console.log(explore(sample));
