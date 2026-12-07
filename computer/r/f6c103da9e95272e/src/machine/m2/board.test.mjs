import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync, mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {Board} from './board.mjs';
const path = s => fileURLToPath(new URL(s, import.meta.url));
const wasm = new WebAssembly.Module(readFileSync(path('board.wasm')));
const bare = readFileSync(path('bare.bin'));
const I=(rd,rs,i,f=0,op=0x13)=>(i<<20)|(rs<<15)|(f<<12)|(rd<<7)|op;
const R=(rd,a,b,f=0,h=0)=>h<<25|b<<20|a<<15|f<<12|rd<<7|0x33;
const U=(rd,hi,op=0x37)=>hi<<12|rd<<7|op;
const S=(a,r,imm=0,f=2)=>(imm>>5&127)<<25|r<<20|a<<15|f<<12|(imm&31)<<7|0x23;
const B=(a,b,f,d)=>(d>>12&1)<<31|(d>>5&63)<<25|b<<20|a<<15|f<<12|(d>>1&15)<<8|(d>>11&1)<<7|0x63;
const J=(rd,d)=>(d>>20&1)<<31|(d>>1&1023)<<21|(d>>11&1)<<20|(d>>12&255)<<12|rd<<7|0x6f;
const CSR=(f,rd,a,r)=>a<<20|r<<15|f<<12|rd<<7|0x73;
const li=(r,n)=>I(r,0,n);
const csrw=(address,r)=>CSR(1,0,address,r);
const loop=J(0,0), mret=0x30200073;
function image(...sections) {
  const n=Math.max(...sections.map(([a,words])=>a+4*words.length));
  const out=new Uint8Array(n);
  const view=new DataView(out.buffer);
  for (const [a,words] of sections) words.forEach((w,i)=>view.setUint32(a+i*4,w>>>0,true));
  return out;
}
const program=words=>image([0,words]);
const boot=(words,slots)=>{const b=new Board(wasm,program(words));b.step(slots);return b;};
function logs(b) {const result=[];let event;while((event=b.takeLog()))result.push(event);return result;}
function guest(words, section=0x200, cfg=0xf00) {
  const setup=[li(1,0x100),csrw(0x305,1),li(1,0x80),csrw(0x3b0,1),li(1,0xc0),
    csrw(0x3b1,1), U(1,(cfg+0x800)>>>12), I(1,1,cfg&0xfff),csrw(0x3a0,1),
    li(1,section),csrw(0x341,1),mret];
  const b=new Board(wasm,image([0,setup],[0x100,[loop]],[section,words]));
  b.step(setup.length);
  assert.equal(b.privilege,'U');
  return b;
}

test('WASM engine has no host imports; two boards have independent RAM, CPUs and local queues',()=>{
  assert.deepEqual(WebAssembly.Module.imports(wasm),[]);
  const a=new Board(wasm,bare,0,Uint8Array.of(98)), b=new Board(wasm,bare,1,Uint8Array.of(33));
  a.step(100);assert.equal(b.pc,0);assert.equal(b.ticks,0);b.step(100);
  assert.deepEqual(a.takeReport(),Uint8Array.of(66));assert.deepEqual(b.takeReport(),Uint8Array.of(33));
  assert.deepEqual([...a.registers.slice(18,20)],[98,66]);
  assert.equal(logs(a).find(x=>x.kind==='uart').value,66);
  assert.equal(a.takeTx(),null);assert.equal(b.takeReport(),null);
  assert.throws(()=>a.step(100001));assert.throws(()=>a.setInput(new Uint8Array(1537)));
});

test('RV32I immediate/register ALU and AUIPC, JAL, JALR, FENCE',()=>{
  let b=boot([li(1,-4),li(2,2),R(3,1,2),R(4,2,1,0,0x20),R(5,2,2,1),R(6,1,2,2),R(7,1,2,3),
    R(8,1,2,4),R(9,1,2,5),R(10,1,2,5,32),R(11,1,2,6),R(12,1,2,7),
    I(13,1,-1,2),I(14,2,-1,3),I(15,2,1,1),I(16,1,2,5),I(17,1,0x402,5),
    I(18,1,-1,4),I(19,2,4,6),I(20,1,7,7),U(21,1,0x17),0x0ff0000f,loop],32);
  assert.deepEqual([...b.registers.slice(3,22)],[
    0xfffffffe,6,8,1,0,0xfffffffe,0x3fffffff,0xffffffff,0xfffffffe,0,1,1,4,0x3fffffff,0xffffffff,3,6,4,4096+80]);
  b=boot([J(1,12),li(5,9),J(0,12),I(3,1,1,0,0x67),li(5,7),loop],10);
  assert.equal(b.pc,20);assert.equal(b.registers[1],4);assert.equal(b.registers[3],16);assert.equal(b.registers[5],9);
});

test('all six branch comparisons: signed, unsigned and equal',()=>{
  for(const [f,a,b,takes] of [[0,3,3,true],[0,3,2,false],[1,3,2,true],[1,3,3,false],[4,-1,1,true],[4,1,-1,false],
    [5,2,-1,true],[5,-1,1,false],[6,-1,2,false],[6,2,-1,true],[7,-1,2,true],[7,2,-1,false]]) {
    const m=boot([li(1,a),li(2,b),B(1,2,f,8),li(3,1),loop],8);
    assert.equal(m.registers[3],takes?0:1);
  }
});

test('LB/LBU/LH/LHU/LW and SB/SH/SW operate little endian, misalignment traps',()=>{
  const b=boot([li(1,0x180),li(2,-2),S(1,2),I(3,1,0,0,3),I(4,1,0,4,3),I(5,1,0,1,3),I(6,1,0,5,3),
    li(2,3),S(1,2,0,0),li(2,9),S(1,2,2,1),I(7,1,0,2,3),loop],18);
  assert.deepEqual([...b.registers.slice(3,8)],[0xfffffffe,254,0xfffffffe,65534,0x9ff03]);
  assert.deepEqual([...b.readMemory(0x180,4)],[3,255,9,0]);
  for(const [instruction,cause] of [[I(1,0,1,1,3),4],[S(0,1,1,2),6],[B(0,0,0,2),0],[0xffffffff,2],[0x73,11],[0x100073,3]]) {
    const m=boot([instruction],1);assert.equal(m.readCsr(0x342),cause);
  }
});

test('Zicsr read/write/set/clear and protected writes',()=>{
  const b=boot([li(1,3),CSR(1,2,0x340,1),CSR(6,3,0x340,4),CSR(7,4,0x340,2),CSR(5,5,0x340,11),
    li(1,16),CSR(2,6,0x340,1),li(1,3),CSR(3,7,0x340,1),CSR(2,8,0x340,0),loop],16);
  assert.deepEqual([...b.registers.slice(2,9)],[0,3,7,5,11,27,24]);
  assert.equal(b.readCsr(0x340),24);
  assert.equal(boot([CSR(1,0,0xf14,0)],1).readCsr(0x342),2);
});

test('MRET enters U; TOR region admits user RAM yet blocks kernel RAM, MMIO, CSR and execute',()=>{
  let b=guest([li(3,0x280),li(4,90),S(3,4),I(5,3,0,2,3),0x73]);b.step(5);
  assert.equal(b.registers[5],90);assert.equal(b.privilege,'M');assert.equal(b.pc,0x100);
  assert.equal(b.readCsr(0x342),8);assert.equal(b.readCsr(0x341),0x210);assert.equal((b.readCsr(0x300)>>11)&3,0);
  for(const [words,cause,tval] of [[[S(0,0)],7,0],[[I(1,0,0,2,3)],5,0],[[U(1,0x10001),I(2,1,0,2,3)],5,0x10001000],
    [[csrw(0x340,0)],2,csrw(0x340,0)>>>0],[[J(0,-0x200),0],1,0]]) {
    b=guest(words);b.step(words.length);
    assert.equal(b.privilege,'M');assert.equal(b.readCsr(0x342),cause);assert.equal(b.readCsr(0x343),tval);
  }
});

test('CLINT timer virtual ticks, vectored machine timer interrupt, MPIE and precise mepc',()=>{
  const words=[U(1,0x02004),li(2,42),S(1,2),S(1,0,4),li(1,0x101),csrw(0x305,1),
    li(1,128),csrw(0x304,1),CSR(6,0,0x300,8),loop];
  const b=new Board(wasm,image([0,words],[0x11c,[loop]]));b.step(41);
  assert.equal(b.pc,36);assert.equal(b.readCsr(0x344),0);b.step(1);
  assert.equal(b.pc,0x11c);assert.equal(b.readCsr(0x342),0x80000007);
  assert.equal(b.readCsr(0x341),36);assert.equal(b.readCsr(0x300)&0x88,0x80);
  const t=logs(b).find(e=>e.kind==='trap');assert.equal(t.tick,42);assert.equal(t.pc,36);
});

test('locked TOR blocks M stores and freezes the previous lower bound',()=>{
  // The immutable region [0x200,0x300) grants read access only (TOR+R+L).
  const words=[li(1,0x100),csrw(0x305,1),li(1,0x80),csrw(0x3b0,1),li(1,0xc0),csrw(0x3b1,1),
    U(1,9),I(1,1,-1792),csrw(0x3a0,1),csrw(0x3b0,0),csrw(0x3b1,0),
    li(2,0x200),li(3,7),S(2,3)];
  const b=new Board(wasm,image([0,words],[0x100,[loop]]));b.step(words.length);
  assert.equal(b.privilege,'M');assert.equal(b.readCsr(0x342),7);
  assert.equal(b.readCsr(0x3b0),0x80);assert.equal(b.readCsr(0x3b1),0xc0);
  assert.equal(b.readCsr(0x3a0),0x8900);
});

test('MPRV can restrict a machine-mode data access to the user region',()=>{
  const words=[li(1,0x100),csrw(0x305,1),U(1,0x20),csrw(0x300,1),I(2,0,0,2,3)];
  const b=new Board(wasm,image([0,words],[0x100,[loop]]));b.step(words.length);
  assert.equal(b.privilege,'M');assert.equal(b.readCsr(0x342),5);assert.equal(b.readCsr(0x343),0);
});

test('optional ROM boots code, stays read-only; unmapped writes fault precisely',()=>{
  const b=new Board(wasm,program([U(1,0x20000),I(0,1,0,0,0x67)]));
  b.loadROM(program([li(5,24),S(1,5)]));b.step(3);assert.equal(b.pc,0x20000004);
  assert.equal(b.word(0x20000000),li(5,24));b.step(1);
  assert.equal(b.readCsr(0x342),7);assert.equal(b.readCsr(0x343),0x20000000);
});

test('teaching NIC exchanges exact bytes and explicitly bounds queue capacity',()=>{
  const words=[U(1,0x10001),I(2,1,20,2,3),I(3,1,24,2,3),S(1,3,12),I(4,1,24,2,3),
    S(1,4,12),li(5,1),S(1,5,16),S(1,3,28),S(1,5,32),loop];
  const b=new Board(wasm,program(words));assert.ok(b.receive(Uint8Array.of(0,255)));
  b.step(14);assert.equal(b.registers[2],2);assert.deepEqual(b.takeTx(),Uint8Array.of(0,255));assert.deepEqual(b.takeReport(),Uint8Array.of(0));
  assert.equal(b.takeTx(),null);for(let i=0;i<8;i++)assert.ok(b.receive(Uint8Array.of(i)));
  assert.equal(b.receive(Uint8Array.of(9)),false);assert.equal(b.deviceDrops,1);
});

test('native C++ and browser WASM agree for the compiled C guest and an independent instruction vector',()=>{
  const dir=mkdtempSync(join(tmpdir(),'teaching-rv32-'));
  try {
    const exe=join(dir,'board'), raw=join(dir,'input.bin');
    execFileSync(process.env.CXX || 'c++',['-std=c++17','-O2',path('board.cpp'),path('native.cpp'),'-o',exe]);
    const vectors=[[bare,'r',100],[bare,'7',120],[bare,'',80],[program([li(1,-1),li(2,4),R(6,1,2),S(0,6,0x200),I(7,0,0x200,2,3),loop]),'',80]];
    for(const [code,input,steps] of vectors) {
      writeFileSync(raw,code);const native=JSON.parse(execFileSync(exe,[raw,input,String(steps)],{encoding:'utf8'}));
      const b=new Board(wasm,code,0,new TextEncoder().encode(input));b.step(steps);
      assert.equal(native.pc,b.pc);assert.deepEqual(native.registers,[...b.registers]);
      assert.equal(native.ticks,b.ticks);assert.equal(native.mcause,b.readCsr(0x342));
      const report=b.takeReport();assert.deepEqual(native.reports,report?[[...report]]:[]);
      assert.deepEqual(native.uart,logs(b).filter(e=>e.kind==='uart').map(e=>e.value));
    }
  } finally {rmSync(dir,{recursive:true,force:true});}
});
