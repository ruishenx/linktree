import test from 'node:test';
import assert from 'node:assert/strict';
import {labs,defaults,readDisk} from '../site-assets/course-labs.mjs';
const run=(id,patch={})=>labs[id].run({...defaults(id),...patch});

test('all course models deliver populated, rectangular, finite traces',()=>{
  for(const key of Object.keys(labs)){
    const {head,rows,summary}=run(key);
    assert(rows.length>0);assert(summary.length>0);
    rows.forEach(r=>{assert.equal(r.length,head.length);r.forEach(v=>assert(!(typeof v==='number'&&!Number.isFinite(v))));});
  }
});
test('four-bit adder exhausts 256 vectors including signed and unsigned overflow',()=>{
  for(let a=0;a<16;a++)for(let b=0;b<16;b++){
    const {rows,summary}=run('adder',{a,b,edge:'沿到来前',q:'15'});
    assert.equal(rows.reduce((n,r,i)=>n+(r[4]<<i),0),(a+b)&15);
    assert.equal(rows[3][5],a+b>=16?1:0);
    const sa=a<8?a:a-16,sb=b<8?b:b-16;
    assert(summary.includes('有符号溢出 '+Number(sa+sb>7||sa+sb< -8)));
    assert(summary.includes('Q 为 1111'));
  }
});
test('signed ADDI fields, alignment, and immediate bounds',()=>{
  for(const k of [-2048,-1,0,1,2047]){
    const {rows}=run('encoding',{delta:k});
    const bytes=rows[0][2].split(' ').map(v=>Number.parseInt(v,16));
    const word=new DataView(Uint8Array.from(bytes).buffer).getUint32(0,true);
    assert.equal(word>>20,k);assert.equal((word>>>15)&31,10);assert.equal((word>>>7)&31,10);
  }
  assert.throws(()=>run('encoding',{delta:2048}));assert.throws(()=>run('encoding',{base:1001}));
});
test('cache trace distinguishes spatial reuse, conflict, and sufficient slots',()=>{
  const misses=r=>r.rows.filter(row=>row[5]!=='命中').length;
  assert.equal(misses(run('cache')),4);assert.equal(misses(run('cache',{pattern:'4×4 列优先'})),16);
  assert.equal(misses(run('cache',{pattern:'4×4 列优先',slots:4})),4);
  assert.equal(misses(run('cache',{pattern:'自定义',address:'0,8 0 8'})),4);
});
test('pipeline timing includes load-use and writeback stalls',()=>{
  assert.equal(run('pipeline').rows.at(-1)[5],8);
  assert.equal(run('pipeline',{bypass:'关闭'}).rows.at(-1)[5],11);
  assert.equal(run('pipeline',{program:'LD R1; ADD R3,R2'}).rows.at(-1)[5],6);
  assert.throws(()=>run('pipeline',{program:'LD R9'}));
});
test('trap boundary and source privilege',()=>{
  assert(run('trap').rows[1][2].includes('mcause=8'));
  assert(run('trap',{mode:'M'}).rows[1][2].includes('mcause=11'));
  for(const [addr,ok] of [[16383,false],[16384,true],[32767,true],[32768,false]]){
    assert.equal(run('trap',{action:'读一字节',addr}).rows.at(-1)[0],ok?'完成':'陷入');
  }
});
test('round-robin vs FIFO and task switching overhead',()=>{
  assert.deepEqual(run('schedule').rows.map(r=>r[0]),['A','B','A','A']);
  assert.equal(run('schedule',{policy:'FIFO'}).rows.at(-1)[3],7);
  assert.equal(run('schedule',{jobs:'2 2 2',q:1,cost:1}).rows.at(-1)[3],11);
  assert.equal(run('schedule',{jobs:'5',q:1,cost:3}).rows.at(-1)[3],5);
});
test('page translation preserves offset, missing mappings and aliases',()=>{
  assert.deepEqual(run('translate').rows.map(r=>r[4]),[49,1,'缺页',47]);
  assert.deepEqual(run('translate',{addr:'1 17',map:'0 0'}).rows.map(r=>r[4]),[1,1]);
});
test('snapshot round trips all crash points, UTF-8 and zero length',()=>{
  for(const order of ['先数据后目录','先目录后数据']){
    for(const cut of ['0','1','2']){
      const state=readDisk(run('disk',{old:'🍐',next:'星',order,cut}).image.slice());
      assert.equal(state.text,cut==='0'?'🍐':cut==='2'?'星':order==='先数据后目录'?'🍐':'\0'.repeat(3));
    }
  }
  assert.equal(readDisk(run('disk',{next:'',cut:'2'}).image).length,0);
  assert.throws(()=>readDisk(new Uint8Array(384)));
  assert.throws(()=>run('disk',{next:'我'.repeat(41)}));
});
test('simultaneous arrivals, exact service boundary, and propagation independent of occupancy',()=>{
  let r=run('link');assert.equal(r.rows[0][4],1050);assert.equal(r.rows[1][4],2050);assert.equal(r.rows[2][5],'队满丢弃');
  r=run('link',{arrivals:'0 1000 2000',cap:'0'});assert.deepEqual(r.rows.map(a=>a[5]),[0,0,0]);
  assert.equal(run('link',{delay:'1000'}).rows[1][5],1000);
  assert.throws(()=>run('link',{arrivals:'1 0'}));assert.throws(()=>run('link',{rate:''}));
});
test('router distinguishes local, unknown neighbor, unroutable network, expired TTL, warm ARP',()=>{
  assert(run('route').summary.includes('到达 10.0.2.2'));
  assert(run('route',{ttl:1}).summary.includes('TTL 用尽'));
  assert(run('route',{dest:'10.0.1.3',ttl:1}).summary.includes('交付'));
  assert(run('route',{dest:'10.0.3.3'}).summary.includes('无匹配路由'));
  const r=run('route',{dest:'10.0.2.99',arp:'已知邻居都已缓存'});
  assert(r.summary.includes('未知邻居'));assert(r.rows.some(row=>row[4]==='无人应答'));
  assert(!run('route',{arp:'已知邻居都已缓存'}).rows.some(row=>row[1]==='ARP'));
  assert.throws(()=>run('route',{dest:'10.0.2.999'}));
});
test('lost data, lost ACK and timeout are distinguishable; no duplicate app deliveries',()=>{
  for(const loss of ['无丢失','首份数据丢失','首份 ACK 丢失']){
    const r=run('transport',{loss});
    assert.equal(r.rows.filter(row=>String(row[2]).startsWith('交付')).length,2);
    if(loss==='首份 ACK 丢失')assert(r.rows.some(row=>row[2].includes('识别重复')));
  }
  const eq=run('transport',{count:1,loss:'无丢失',delay:5,timeout:10});
  assert(eq.summary.includes('发送 1 份'));
  const abandon=run('transport',{count:1,loss:'无丢失',delay:10,timeout:1});
  assert(abandon.summary.includes('发送 5 份，接收应用交付 1 条，发送方确认 0 条'));
});
test('independent block model boundary probabilities',()=>{
  assert(run('endpoint',{wire:0,disk:0}).summary.includes('100.000%'));
  const r=run('endpoint',{n:1,wire:1000,disk:1000});
  assert.equal(r.rows[2][1],'81.000%');assert.throws(()=>run('endpoint',{n:0}));
});

