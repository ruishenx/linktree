const lab = { title:'运行三条 RV32I 指令', controls:[
  ['ch','待输出字符',0,['A','B','0']],
  ['ram','把最后一条改写到 RAM',false],
  ['discard','常量写入零寄存器',false]
] };
function explore({ch,ram,discard}) {
  const code='AB0'.charCodeAt(ch);
  const program=[
    0x100000b7,                         // lui  x1,0x10000
    code<<20 | (discard?0:2)<<7 | 0x13, // addi x2,x0,65
    2<<20 | (ram?0:1)<<15 | 0x23       // sb   x2,0(x1)
  ];
  const x=Array(32).fill(0), steps=[];
  const hex=n=>'0x'+(n>>>0).toString(16).padStart(8,'0');
  let pc=0, output='空', data='未写', cells;
  // 只实现本例三种指令的必要字段，独立的指令与数据空间。
  while (pc<program.length*4) {
    const w=program[pc/4], op=w&127;
    const rd=w>>7&31, rs1=w>>15&31, rs2=w>>20&31;
    let name, note;
    if (op===0x37) {
      name='LUI'; x[rd]=(w & 0xfffff000)>>>0;
      note='把设备基地址写进 x'+rd+'。';
    } else if (op===0x13) {
      name='ADDI'; x[rd]=(x[rs1]+(w>>20))>>>0;
      note=rd?'寄存器得到字符编码，尚未输出。':'写入 x0 的结果被丢弃。';
    } else if (op===0x23) {
      name='SB';
      const addr=(x[rs1]+((w>>25)<<5 | (w>>7&31)))>>>0;
      const byte=x[rs2]&255;
      if (addr===0x10000000) output=byte===0?'NUL':String.fromCharCode(byte);
      else if (addr===0) data=String(byte);
      else throw Error('板上没有这个地址');
      note='向 '+hex(addr)+' 写入 '+byte+'。';
    } else throw Error('未实现的指令');
    x[0]=0;
    cells=[['下个 PC',String(pc+4),''],['x1',hex(x[1]),pc===0?'focus':''],
      ['x2',String(x[2]),pc===4?'focus':''],['RAM[0]',data,data==='未写'?'':'warn'],
      ['终端',output,output==='空'?'':'ok']];
    steps.push(['PC '+pc+' · '+name,hex(w),note,cells]);
    pc+=4;
  }
  return {steps,cells,tone:ram||discard?'warn':'ok',
    verdict:ram?'这次只写入 RAM，终端没有收到字节。':
      discard?'终端收到控制字节 0，图中用 NUL 代替不可见字符。':'终端显示「'+output+'」，共执行三条指令。'};
}
const sample = {ch:0,ram:false,discard:false};
console.log(explore(sample));
