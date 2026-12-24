const lab = { title:'拼出并读回一条存储指令', controls:[
  ['off','带符号字节偏移',-4,-2048,2047,1],
  ['base','基地址',4096,2048,8192,256],
  ['reg','源寄存器编号',2,0,31,1]
] };
function explore({off,base,reg}) {
  const imm=off & 4095;
  const high=imm>>>5, low=imm & 31;
  // S 型，rs1 固定为 x1。funct3=0 对应存一个字节。
  const w=((high<<25) | (reg<<20) | (1<<15) | (low<<7) | 0x23)>>>0;
  const raw=(w>>>25)*32 + (w>>>7&31);
  const signed=raw>=2048 ? raw-4096 : raw;
  const addr=(base+signed)>>>0;
  const fmt=(n,len)=>n.toString(2).padStart(len,'0');
  const cells=[['31…25',fmt(high,7),'focus'],['24…20',fmt(reg,5),'ok'],
    ['19…15','00001','ok'],['14…12','000',''],['11…7',fmt(low,5),'focus'],
    ['6…0','0100011','']];
  return {steps:[
    ['汇编','sb x'+reg+', '+off+'(x1)','x1 保存基地址。源寄存器给出待写入的数据。',cells.map(c=>c[2]==='focus'?[c[0],'·','']:c)],
    ['拆偏移',fmt(high,7)+' | '+fmt(low,5),'蓝色两段拼在一起共十二位。',cells.map(c=>c[2]==='focus'?c:[c[0],'·',''])],
    ['指令字','0x'+w.toString(16).padStart(8,'0'),'寄存器编号占五位。'],
    ['复原',String(signed),'先拼成 '+raw+'，再按十二位补码读。'],
    ['有效地址',String(addr),'基地址 '+base+' 加偏移 '+signed+'。']
  ],cells,tone:'ok',verdict:'目标地址为 '+addr+'，如果忘记符号扩展，算出的地址为 '+(base+raw)+'。'};
}
const sample = {off:-4,base:4096,reg:2};
console.log(explore(sample));
