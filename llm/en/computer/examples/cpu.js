const lab = { title:'Run three RV32I instructions', controls:[
  ['ch','Output character',0,['A','B','0']],
  ['ram','Redirect final write to RAM',false],
  ['discard','Write constant to zero register',false]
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
  let pc=0, output='Empty', data='No write', cells;
  // Only fields required by these three instructions. Instruction and data spaces are separate.
  while (pc<program.length*4) {
    const w=program[pc/4], op=w&127;
    const rd=w>>7&31, rs1=w>>15&31, rs2=w>>20&31;
    let name, note;
    if (op===0x37) {
      name='LUI'; x[rd]=(w & 0xfffff000)>>>0;
      note='Write the device base address to x'+rd+'.';
    } else if (op===0x13) {
      name='ADDI'; x[rd]=(x[rs1]+(w>>20))>>>0;
      note=rd?'The register holds a character code. Nothing has been sent.':'Writes to x0 are discarded.';
    } else if (op===0x23) {
      name='SB';
      const addr=(x[rs1]+((w>>25)<<5 | (w>>7&31)))>>>0;
      const byte=x[rs2]&255;
      if (addr===0x10000000) output=byte===0?'NUL':String.fromCharCode(byte);
      else if (addr===0) data=String(byte);
      else throw Error('Address absent on this board');
      note='Write byte '+byte+' to address '+hex(addr)+'.';
    } else throw Error('Unsupported instruction');
    x[0]=0;
    cells=[['Next PC',String(pc+4),''],['x1',hex(x[1]),pc===0?'focus':''],
      ['x2',String(x[2]),pc===4?'focus':''],['RAM[0]',data,data==='No write'?'':'warn'],
      ['Terminal',output,output==='Empty'?'':'ok']];
    steps.push(['PC '+pc+' · '+name,hex(w),note,cells]);
    pc+=4;
  }
  return {steps,cells,tone:ram||discard?'warn':'ok',
    verdict:ram?'Only RAM changed. No byte reached the terminal.':
      discard?'The terminal received control byte 0, shown as NUL.':'Terminal shows “'+output+'” after three instructions.'};
}
const sample = {ch:0,ram:false,discard:false};
console.log(explore(sample));
