import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Network,runDemo} from './network.mjs';

const root=fileURLToPath(new URL('./',import.meta.url));
const macA=[2,0,0,0,1,2],gwA=[2,0,0,0,1,1],macB=[2,0,0,0,2,2],gwB=[2,0,0,0,2,1];
const ipA=[10,0,1,2],ipB=[10,0,2,2],routerA=[10,0,1,1],routerB=[10,0,2,1];
const get16=(f,p)=>(f[p]<<8)|f[p+1];
const put16=(f,p,v)=>{f[p]=v>>>8;f[p+1]=v;};
function checksum(data) {
  let total=0;
  for(let i=0;i<data.length;i+=2)total+=(data[i]<<8)|(data[i+1]??0);
  while(total>>>16)total=(total&65535)+(total>>>16);
  return (~total)&65535;
}
function arp(mac,ip,targetIp,reply=false,targetMac=null){
  const f=new Uint8Array(42);
  f.set(reply?targetMac:Array(6).fill(255));f.set(mac,6);put16(f,12,0x806);
  f.set([0,1,8,0,6,4,0,reply?2:1],14);f.set(mac,22);f.set(ip,28);
  if(reply)f.set(targetMac,32);f.set(targetIp,38);
  return f;
}
function udp(payload,ttl=64){
  const p=Uint8Array.from(payload);const f=new Uint8Array(42+p.length);
  f.set(gwA);f.set(macA,6);put16(f,12,0x800);f[14]=0x45;put16(f,16,28+p.length);
  f[22]=ttl;f[23]=17;f.set(ipA,26);f.set(ipB,30);put16(f,24,checksum(f.subarray(14,34)));
  put16(f,34,41001);put16(f,36,41002);put16(f,38,8+p.length);f.set(p,42);
  const check=checksum([...ipA,...ipB,0,17,0,8+p.length,...f.subarray(34)]);
  put16(f,40,check||0xffff);return f;
}
function until(network,predicate){
  for(let i=0;i<1024;i++){
    const v=predicate();if(v)return v;
    const time=network.nextEventTime();if(time===null)return null;network.advance(time);
  }
  throw Error('event budget');
}
function drain(n){while(n.nextEventTime()!==null)n.advance(n.nextEventTime());}

test('eight cold-cache ARP/UDP transmissions and deterministic causal records',()=>{
  const d=runDemo('hello');
  assert.equal(d.reply,'hello');assert.equal(d.elapsedUs,8*(48+50));assert.equal(d.network.captures.length,8);
  const frames=d.network.captures.filter(c=>get16(c.frame,12)===0x800);
  assert.deepEqual(frames.map(c=>[c.link,c.frame[22]]),[['A>R',64],['R>B',63],['B>R',64],['R>A',63]]);
  for(const {frame:f} of frames){
    assert.equal(checksum(f.subarray(14,34)),0);
    const len=get16(f,38);
    assert.equal(checksum([...f.slice(26,34),0,17,len>>8,len&255,...f.slice(34,34+len)]),0);
  }
  const ids=new Set();
  for(const e of d.events){if(e.parentId!==null) assert.ok(ids.has(e.parentId));assert.ok(!ids.has(e.id));ids.add(e.id);}
  assert.deepEqual(d.pcap,runDemo('hello').pcap);
  assert.equal(runDemo('',{}).reply,'');assert.deepEqual(runDemo(new Uint8Array([0,255,14])).replyBytes,new Uint8Array([0,255,14]));
});

test('gateway resolution and forwarding using ONLY raw guest frames; router never substitutes a guest endpoint',()=>{
  const n=new Network();
  assert.ok(n.send('A',arp(macA,ipA,routerA)));
  assert.equal(n.lastTx.A.eventId,1);
  const answer=until(n,()=>n.takeRx('A'));
  assert.equal(n.nowUs,196);assert.deepEqual([...answer.slice(22,28)],gwA);assert.deepEqual([...answer.slice(28,32)],routerA);
  assert.equal(get16(answer,20),2);assert.equal(n.events[n.lastRx.A.eventId-1].kind,'arrive');
  assert.ok(n.send('A',udp([11,22,33])));
  const query=until(n,()=>n.takeRx('B'));assert.equal(get16(query,12),0x806);assert.equal(get16(query,20),1);assert.deepEqual([...query.slice(38,42)],ipB);
  assert.ok(n.send('B',arp(macB,ipB,routerB,true,gwB)));
  const routed=until(n,()=>n.takeRx('B'));assert.equal(get16(routed,12),0x800);assert.deepEqual([...routed.slice(0,6)],macB);assert.deepEqual([...routed.slice(6,12)],gwB);
  assert.equal(routed[22],63);assert.equal(checksum(routed.slice(14,34)),0);assert.deepEqual([...routed.slice(42,45)],[11,22,33]);
  drain(n);assert.equal(n.takeRx('A'),null);assert.equal(n.events.some(e=>e.kind==='host-echo'),false);
});

test('deterministic queue overflow and input controls affect arrival time',()=>{
  const q=runDemo('x',{queueCapacity:2,backgroundFrames:2});
  assert.equal(q.delivered,false);assert.ok(q.events.some(e=>e.reason==='queue-full'&&e.link==='A>R'));
  const c=runDemo('x',{queueCapacity:3,backgroundFrames:2});
  assert.equal(c.delivered,true);assert.equal(c.elapsedUs,784+2*Math.ceil(128*8/10));
  assert.equal(runDemo('x',{delayUs:75}).elapsedUs,984);
  assert.equal(runDemo('x',{bandwidthMbps:1,delayUs:0}).elapsedUs,3840);
  for(const nth of [1,2])assert.equal(runDemo('x',{dropNthIPv4:nth}).events.filter(e=>e.reason==='policy').length,1);
  const lostReturn=runDemo('received-at-B',{dropNthIPv4:2});
  assert.deepEqual(lostReturn.receivedBytes,new TextEncoder().encode('received-at-B'));assert.equal(lostReturn.replyBytes,null);assert.equal(lostReturn.delivered,false);
  assert.equal(runDemo('lost-on-first-hop',{dropNthIPv4:1}).receivedBytes,null);
  assert.throws(()=>new Network({queueCapacity:0}),RangeError);
  assert.throws(()=>runDemo('x'.repeat(1473)),RangeError);assert.equal(runDemo('x'.repeat(1472)).reply.length,1472);
});

test('checksum, TTL, parser and ARP negative cases are visible at the correct location',()=>{
  const faults=[
    ['ttl-expired',udp([1],1)],
    ['ipv4-checksum',(()=>{const f=udp([1]);f[24]^=1;return f;})()],
    ['invalid-ipv4',(()=>{const f=udp([1]);f[14]=0x44;return f;})()],
    ['invalid-arp',(()=>{const f=arp(macA,ipA,routerA);f[18]=0;return f;})()],
    ['destination-mac',(()=>{const f=udp([1]);f[0]=99;return f;})()],
  ];
  for(const [reason,frame] of faults){const n=new Network();n.send('A',frame);drain(n);assert.ok(n.events.some(e=>e.kind==='drop'&&e.reason===reason&&e.link==='A>R'),reason);}
  // An unpopulated address in a directly attached /24 triggers ARP for that address.
  const unpopulated=udp([1]);unpopulated[33]=17;put16(unpopulated,24,0);put16(unpopulated,24,checksum(unpopulated.slice(14,34)));
  const t=new Network();t.send('A',unpopulated);
  const request=until(t,()=>t.takeRx('B'));assert.deepEqual([...request.slice(38,42)],[10,0,2,17]);
  drain(t);assert.ok(t.events.some(e=>e.reason==='arp-timeout'));
  const nowhere=udp([1]);nowhere[32]=3;put16(nowhere,24,0);put16(nowhere,24,checksum(nowhere.slice(14,34)));
  const absent=new Network();absent.send('A',nowhere);drain(absent);assert.ok(absent.events.some(e=>e.reason==='no-route'));
  // The IPv4 checksum is still valid: only the receiving transport endpoint detects a changed payload.
  const checked=runDemo('warm-neighbor-cache').network, damaged=udp([1,2,3]);
  damaged[44]^=0x80;
  checked.send('A',damaged);drain(checked);
  assert.ok(checked.events.some(e=>e.reason==='udp-checksum'&&e.link==='R>B'));
  const z=new Network();assert.equal(z.send('B',new Uint8Array(8)),false);assert.equal(z.events[0].reason,'runt');
  assert.throws(()=>t.advance(0),RangeError);
});

test('native and WASM C++ produce byte-identical independently parsed Ethernet PCAP',()=>{
  const dir=mkdtempSync(join(tmpdir(),'m4netsim-'));
  try{
    const exe=join(dir,'sim');const pcap=join(dir,'test.pcap');
    execFileSync('c++',['-std=c++17','-O2','net.cpp','cli.cpp','-o',exe],{cwd:root});
    const out=execFileSync(exe,['--message','你好','--pcap',pcap],{encoding:'utf8'});assert.match(out,/reply=你好/);
    const bytes=readFileSync(pcap);const d=runDemo('你好');
    assert.deepEqual([...bytes],[...d.pcap]);assert.equal(bytes.readUInt32LE(),0xa1b2c3d4);assert.equal(bytes.readUInt32LE(20),1);
    let count=0,pos=24,last=0;
    while(pos<bytes.length){const t=bytes.readUInt32LE(pos)*1e6+bytes.readUInt32LE(pos+4),len=bytes.readUInt32LE(pos+8);
      assert.ok(t>=last);assert.equal(len,bytes.readUInt32LE(pos+12));assert.ok(len>=60);pos+=16+len;last=t;count++;}
    assert.equal(count,8);assert.equal(pos,bytes.length);assert.ok(d.network.pcap('A>R').length<d.pcap.length);
  }finally{rmSync(dir,{recursive:true,force:true});}
});
