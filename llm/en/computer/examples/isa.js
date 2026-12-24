const lab = { title:'Assemble and decode a store', controls:[
  ['off','Signed byte offset',-4,-2048,2047,1],
  ['base','Base address',4096,2048,8192,256],
  ['reg','Source register',2,0,31,1]
] };
function explore({off,base,reg}) {
  const imm=off & 4095;
  const high=imm>>>5, low=imm & 31;
  // S format. rs1 is x1. funct3=0 stores a byte.
  const w=((high<<25) | (reg<<20) | (1<<15) | (low<<7) | 0x23)>>>0;
  const raw=(w>>>25)*32 + (w>>>7&31);
  const signed=raw>=2048 ? raw-4096 : raw;
  const addr=(base+signed)>>>0;
  const fmt=(n,len)=>n.toString(2).padStart(len,'0');
  const cells=[['31…25',fmt(high,7),'focus'],['24…20',fmt(reg,5),'ok'],
    ['19…15','00001','ok'],['14…12','000',''],['11…7',fmt(low,5),'focus'],
    ['6…0','0100011','']];
  return {steps:[
    ['Assemble','sb x'+reg+', '+off+'(x1)','x1 stores the base. The source register supplies the data.',cells.map(c=>c[2]==='focus'?[c[0],'·','']:c)],
    ['Split offset',fmt(high,7)+' | '+fmt(low,5),'The two blue fields form twelve bits.',cells.map(c=>c[2]==='focus'?c:[c[0],'·',''])],
    ['Instruction','0x'+w.toString(16).padStart(8,'0'),'Register indices use five bits.'],
    ['Recover',String(signed),'Combine into '+raw+', then read as signed 12-bit two’s complement.'],
    ['Effective address',String(addr),'Base address '+base+' plus offset '+signed+'.']
  ],cells,tone:'ok',verdict:'Target address '+addr+'. Without sign extension it would be '+(base+raw)+'.'};
}
const sample = {off:-4,base:4096,reg:2};
console.log(explore(sample));
