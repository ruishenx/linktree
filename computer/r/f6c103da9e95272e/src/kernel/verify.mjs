// Independently run actual endpoint images against the project's C++ router.
// node kernel/verify.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Board} from '../machine/m2/board.mjs';
import {Network} from '../netsim/network.mjs';
const wasm = await WebAssembly.compile(await readFile(new URL('../machine/m2/board.wasm', import.meta.url)));
const image = new Uint8Array(await readFile(new URL('./kernel.bin', import.meta.url)));
const hosts = ['A','B'];
const encoder = new TextEncoder();

function scenario(payload, dropNthIPv4 = 0) {
  const boards = [new Board(wasm, image, 0, payload), new Board(wasm, image, 1)];
  const net = new Network({dropNthIPv4});
  const reports = [[],[]], uart = ['',''];
  const markers = [new Set(),new Set()];
  for (let tick=0; tick<170000; tick+=128) {
    for (const [i,host] of hosts.entries()) {
      const board=boards[i];
      board.step(128);
      for (let f; (f=board.takeTx()); ) net.send(host,f);
      for (let b; (b=board.takeReport()); ) reports[i].push(b);
      for (let e; (e=board.takeLog()); ) {
        if (e.kind==='uart') uart[i]+=String.fromCharCode(e.value);
        if (e.kind==='marker') markers[i].add(e.value>>>0);
      }
    }
    net.advance(tick+128);
    for (const [i,host] of hosts.entries()) {
      for (let f; (f=net.takeRx(host)); ) assert(boards[i].receive(f));
    }
    if (reports[0].length && reports[1].length && uart.every(s=>s.includes('M3 SURVIVOR'))) break;
  }
  assert(uart.every(s=>s.includes('M3 FAULT t2 cause=00000005') && s.includes('M3 TIMER') && s.includes('M3 SURVIVOR')),JSON.stringify(uart));
  for (const m of markers) {
    assert(m.has(0x04020005));                         // Real U load fault in task 2.
    assert(m.has(0x02000000) && m.has(0x02000001));  // Scheduler actually dispatched the two survivors.
  }
  if (dropNthIPv4) {
    assert(net.events.some(e=>e.kind==='drop' && e.reason==='policy'));
    assert.deepEqual(reports,[[],[]]);
    return;
  }
  for (const [i,packets] of reports.entries()) {
    assert.equal(packets.length,1);
    assert.deepEqual(packets[0],payload);
    assert(markers[i].has(0x03000005));                // User issued S_REPORT.
    assert(markers[i].has((0x07<<24) | payload.length));
    assert(markers[i].has((0x08<<24) | payload.length));
  }
  const frames=net.captures.filter(p=>p.frame[12]===8 && p.frame[13]===0);
  const byLink=new Map(frames.map(p=>[p.link,p.frame]));
  assert.equal(byLink.size,4);
  assert.equal(byLink.get('A>R')[22],64); assert.equal(byLink.get('R>B')[22],63);
  assert.equal(byLink.get('B>R')[22],64); assert.equal(byLink.get('R>A')[22],63);
  for (const [name,f] of byLink) {
    const load16=(index)=>(f[index]<<8) | f[index+1];
    const aToB=name==='A>R'||name==='R>B';
    assert.equal(load16(34),aToB?41001:41002);
    assert.equal(load16(36),aToB?41002:41001);
    assert.equal(load16(38),8+payload.length);
    assert.deepEqual(f.slice(42,42+payload.length),payload);
    function onesSum(bytes) {
      let sum=0;
      for (let i=0; i<bytes.length; i+=2) sum+=bytes[i]*256+(bytes[i+1]??0);
      while (sum>65535) sum=(sum&65535)+(sum>>>16);
      return sum;
    }
    assert.equal(onesSum(f.slice(14,34)),65535);
    const udpLen=load16(38);
    assert.notEqual(load16(40),0);
    const parts=[...f.slice(26,34),0,17,udpLen>>8,udpLen&255,...f.slice(34,34+udpLen)];
    assert.equal(onesSum(parts),65535);
  }
  assert(net.captures.some(p=>p.frame[12]===8 && p.frame[13]===6));     // Real ARP on wire.
}
scenario(encoder.encode('hello，教学机！'));
scenario(Uint8Array.from({length:256},(_,i)=>i));
scenario(encoder.encode('do not deliver'),1);
console.log('Guest checks passed: U-mode fault isolation / timer / ARP / valid IPv4+UDP checksums / two app echoes / deterministic drop.');
