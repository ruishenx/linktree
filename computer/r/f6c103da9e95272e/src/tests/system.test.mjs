import test from 'node:test';
import assert from 'node:assert/strict';
import {runSystem} from '../scenarios/systems.mjs';

const run=(mode,message,extra={})=>runSystem({mode,message,...extra});
const summary=r=>Object.fromEntries(r.summary.map(({label,value})=>[label,value]));
const hasDrop=(result,reason)=>result.events.some(row=>row.kind==='drop'&&row.detail.includes(reason));

test('compiled C changes lowercase and preserves punctuation; step-one starts at reset',async()=>{
  assert.equal(summary(await run('board','q'))['串口'],'Q');
  assert.equal(summary(await run('board','!'))['串口'],'!');
  const first=await run('board','q',{steps:1});
  assert.equal(first.events.length,1);
  assert.match(first.events[0].detail,/0x00000000/);
});
test('a failed U task is isolated while another task makes progress',async()=>{
  const s=summary(await run('kernel','K',{steps:100000}));
  assert.equal(s['隔离的任务'],'2');
  assert.ok(Number(s['定时器事件'])>0);
  assert.match(s['串口'],/M3 FAULT[\s\S]*M3 SURVIVOR/);
});
for(const mode of ['network','echo']){
  test(mode+' receives all encoded bytes and reproduces event times and capture',async()=>{
    for(const msg of ['a','你好，CPU','界'.repeat(32)]){
      const a=await run(mode,msg),b=await run(mode,msg);
      assert.equal(a.ok,true);assert.deepEqual(a,b);
      assert.ok(a.pcap.length>24);
      assert.ok(a.events.every(e=>e.parent==null||e.parent<e.id));
    }
  });
  test(mode+' distinguishes outbound loss, return loss, and outbound queue saturation',async()=>{
    const msg='DROP';
    const outbound=await run(mode,msg,{dropNthIPv4:1});
    const inbound=await run(mode,msg,{dropNthIPv4:2});
    const full=await run(mode,msg,{queueCapacity:1,backgroundFrames:1});
    assert.ok(!outbound.ok&&hasDrop(outbound,'policy'));
    assert.ok(!inbound.ok&&hasDrop(inbound,'policy'));
    assert.ok(!full.ok&&hasDrop(full,'queue-full'));
    const bKey=mode==='network'?'B 收到':'B 用户进程';
    assert.notEqual(summary(outbound)[bKey],msg);
    assert.equal(summary(inbound)[bKey],msg);
  });
}
test('the successful guest report can be followed back to A input via both NICs and the router',async()=>{
  const result=await run('echo','chain');
  let row=result.events.find(e=>e.kind==='用户程序报告'&&e.host==='A');
  const chain=[];
  while(row){chain.push(row);row=result.events.find(e=>e.id===row.parent);}
  for(const host of ['A','B'])assert.ok(chain.some(e=>e.host===host&&e.kind==='网卡接收完整帧'));
  assert.ok(chain.some(e=>e.kind==='route'));
  assert.ok(chain.some(e=>e.host==='A'&&e.detail.includes('input')));
});
test('UTF-8 length, empty input, fractional bandwidth and invalid modes are rejected before execution',async()=>{
  for(const x of [{mode:'echo',message:'界'.repeat(33)},{mode:'echo',message:''},{mode:'board',message:'汉'},{mode:'echo',bandwidthMbps:2.5},{mode:'none'}])
    await assert.rejects(runSystem(x));
});

