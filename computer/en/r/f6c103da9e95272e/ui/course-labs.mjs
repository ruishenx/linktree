/* Pure learning models and a browser-only controller. All times are virtual. */
function integer(value, min, max, label) {
  if (!/^-?\d+$/.test(String(value).trim())) throw Error(label+'requires a decimal integer');
  const n=Number(value);
  if (!Number.isSafeInteger(n) || n<min || n>max) throw Error(label+' must be from '+min+' to '+max+' inclusive');
  return n;
}
function numbers(value, min, max, limit, label) {
  const list=String(value).trim().split(/[\s,，]+/u);
  if (list.length>limit) throw Error(label+' allows at most '+limit+' items');
  return list.map(v=>integer(v,min,max,label));
}
function hex(value,n=2) { return '0x'+(value>>>0).toString(16).toUpperCase().padStart(n,'0'); }
function bin4(n) {return n.toString(2).padStart(4,'0');}
function us(value) {return Number(value.toFixed(3));}
const field=(key,label,value,options=null)=>({key,label,value,options});
const record=(summary,head,rows)=>({summary,head,rows});

function adder(v) {
  const a=integer(v.a,0,15,'Input A'), b=integer(v.b,0,15,'Input B');
  const q=integer(v.q,0,15,'Previous register');
  let carry=0,sum=0;
  const rows=[];
  for(let i=0;i<4;i++) {
    const x=(a>>i)&1,y=(b>>i)&1,total=x+y+carry;
    rows.push(['D'+i,x,y,carry,total&1,total>>1]);
    sum|=(total&1)<<i; carry=total>>1;
  }
  const overflow=Number(((a^b)&8)===0 && ((a^sum)&8)!==0);
  const next=v.edge==='Rising edge' ? sum : q;
  return record('Combinational output '+bin4(sum)+', carry-out '+carry+', signed overflow '+overflow+'. Register Q is '+bin4(next)+'.',['bit','A','B','Carry in','Result','Carry out'],rows);
}

function encoding(v) {
  const base=integer(v.base,0,0x100000,'Load address');
  if(base%4) throw Error('This program is four-byte aligned. Enter a multiple of 4.');
  const delta=integer(v.delta,-2048,2047,'Addend'), x=integer(v.x,-100000,100000,'Argument');
  const add=(((delta&4095)<<20)|(10<<15)|(10<<7)|0x13)>>>0;
  const row=(pc,word,op,effect)=>[hex(pc,8),hex(word,8),[0,8,16,24].map(s=>(word>>>s&255).toString(16).padStart(2,'0')).join(' '),op,effect];
  return record('a0 returns '+(x+delta)+'. The two instructions occupy 8 bytes.',['Fetch PC','Instruction word','Low → high address','Assembly','Effect'],[
    row(base,add,'addi a0, a0, '+delta,x+' → '+(x+delta)),row(base+4,0x8067,'jalr x0, 0(ra)','Return to caller')
  ]);
}

function cache(v) {
  const slots=integer(v.slots,1,16,'Slot count'),line=integer(v.line,1,16,'Block length');
  const pattern=v.pattern;
  const data=pattern==='Custom' ? numbers(v.address,0,4095,64,'Byte address') :
    Array.from({length:16},(_,i)=>pattern==='4×4 row-major'?i:(i%4)*4+Math.floor(i/4));
  const tags=Array(slots).fill(null);let misses=0;
  const rows=data.map((a,i)=>{
    const block=Math.floor(a/line),set=block%slots,old=tags[set],hit=old===block;
    if(!hit)misses++;
    tags[set]=block;
    return [i+1,a,block,set,old===null?'Empty':old,hit?'Hit':'Fetch RAM block '+block];
  });
  return record(data.length+' reads, '+misses+' fills, '+(data.length-misses)+' hits. At '+line+' bytes/block, RAM transfers '+line*misses+' bytes.',['Step','Address','Block number','Slot number','Previous block','Access result'],rows);
}

function pipeline(v) {
  const instructions=String(v.program).trim().toUpperCase().split(/[;；\n]+/).map(s=>s.trim());
  if(!instructions.length || instructions.length>12)throw Error('Enter 1 to 12 instructions separated by semicolons.');
  const ready=new Map(),rows=[];let lastID=1;
  instructions.forEach((s,i)=>{
    const m=/^(LD|ADD)\s+(R[1-7])(?:\s*,\s*(R[1-7]))?$/.exec(s);
    if(!m || (m[1]==='ADD')!==Boolean(m[3]))throw Error('Example: LD R1; ADD R2,R1. Each ADD increments the source into the destination.');
    const id=Math.max(lastID+1,2),data=m[3]&&ready.get(m[3]);
    const ex=data ? Math.max(id+1,v.bypass==='On' ? data.forward : data.wb+1):id+1;
    const stall=ex-id-1;
    ready.set(m[2],{forward:ex+(m[1]==='LD'?2:1),wb:ex+2});
    rows.push([i+1,s,id,ex,ex+1,ex+2,stall]);lastID=id+stall;
  });
  return record('Final writeback in cycle '+rows.at(-1)[5]+'. Without dependencies: '+(instructions.length+4)+'.',['No.','Instruction','Enter ID','EX','MEM','WB','Stalls'],rows);
}

function trap(v) {
  const mode=v.mode,addr=integer(v.addr,0,65535,'Access address'),pc=integer(v.pc,0,65532,'Instruction address');
  if(pc%4)throw Error('The instruction address must be four-byte aligned.');
  if(v.action==='ECALL'){
    const cause=mode==='U'?8:11;
    return record('Enter the handler. If it advances past this ECALL, return to '+hex(pc+4,4)+'.',['Time','Privilege','PC or CSR','Action'],[
      ['Before instruction',mode,hex(pc,4),'Execute ECALL'],['Trap','M','mepc='+hex(pc,4)+' · mcause='+cause,'Save faulting instruction address'],['Kernel','M','mepc='+hex(pc+4,4),'Handle recognized call and advance by 4'],['MRET',mode,hex(pc+4,4),'Resume at original privilege']
    ]);
  }
  const allowed=mode==='M'||(addr>=0x4000&&addr<0x8000);
  return record(allowed?'Access succeeds. PC advances to the next instruction.':'Access fault. Target memory is unchanged. The simple termination policy stops the task.',['Time','Privilege','PC or CSR','Action'],[
    ['Before instruction',mode,hex(pc,4),'Read address '+hex(addr,4)],['Check',mode,'[0x4000,0x8000)','Single-byte read. M manages all memory in this model.'],allowed?['Complete',mode,hex(pc+4,4),'Read succeeded']:['Trap','M','mcause=5 · mepc='+hex(pc,4),'load access fault']
  ]);
}

function schedule(v) {
  const jobs=numbers(v.jobs,1,30,6,'Task CPU time'),q=integer(v.q,1,20,'Time slice'),cost=integer(v.cost,0,5,'Task switch cost');
  const remain=[...jobs],queue=jobs.map((_,i)=>i),first=Array(jobs.length).fill(null),end=[],rows=[];
  let time=0,switches=0,last=-1;
  while(queue.length){
    const i=queue.shift();const from=time;
    if(last>=0 && last!==i){time+=cost;switches++}
    if(first[i]===null)first[i]=time;
    const work=v.policy==='FIFO'?remain[i]:Math.min(remain[i],q);
    rows.push([String.fromCharCode(65+i),from,time,time+work,remain[i]-work]);
    time+=work;remain[i]-=work;last=i;
    if(remain[i])queue.push(i);else end[i]=time;
  }
  return record('Completion times '+end.join(' / ')+', first CPU times '+first.join(' / ')+'. Task switches: '+switches+' , total time '+time+' ticks.',['Task','Scheduling point','Start','Segment end','Remaining'],rows);
}

function translate(v) {
  const addresses=numbers(v.addr,0,255,24,'Virtual address'),bits=integer(v.bits,2,5,'Offset bits'),size=2**bits;
  const entries=numbers(v.map,-1,31,32,'Frame mapping');
  const rows=addresses.map(va=>{
    const vpn=Math.floor(va/size),off=va%size,pfn=entries[vpn]??-1;
    return [va,vpn,off,pfn<0?'Unmapped':pfn,pfn<0?'Page fault':pfn*size+off];
  });
  return record('Page size '+size+' bytes, '+rows.filter(r=>r[4]==='Page fault').length+' unmapped access(es).',['Virtual address','Virtual page','Page offset','Physical frame','Physical address/result'],rows);
}

const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
const BLOCK=128,DISK_BYTES=3*BLOCK;
function blockPayload(text){
  const bytes=encoder.encode(text);
  if(bytes.length>120)throw Error('A file may hold up to 120 UTF-8 bytes.');
  return bytes;
}
function header(image,block,length) {image.set([0x43,0x53,0x46,0x31,block,length],0)}
export function readDisk(image){
  if(image.length!==DISK_BYTES || image[0]!==67||image[1]!==83||image[2]!==70||image[3]!==49||![1,2].includes(image[4])||image[5]>120)
    throw Error('Use a 384-byte CSF1 image exported from this site.');
  const at=image[4]*BLOCK,bytes=image.slice(at,at+image[5]);
  return {block:image[4],length:bytes.length,text:decoder.decode(bytes),bytes};
}
function disk(v){
  const old=blockPayload(v.old),newer=blockPayload(v.next),image=new Uint8Array(DISK_BYTES);
  image.set(old,BLOCK);header(image,1,old.length);
  const writes=v.order==='Data before directory'?['data','dir']:['dir','data'];
  const completed=integer(v.cut,0,2,'Writes completed before power cut'),rows=[['Initial','Directory points to block 1',hex(image[4]),'Old bytes persisted']];
  for(let i=0;i<completed;i++){
    if(writes[i]==='data'){image.set(newer,2*BLOCK);rows.push([i+1,'Write block 2',hex(image[4]),'Write '+newer.length+' bytes']);}
    else{header(image,2,newer.length);rows.push([i+1,'Update directory block 0',hex(image[4]),'Length '+image[5]]);}
  }
  const restored=readDisk(image);
  const printable=JSON.stringify(restored.text);
  rows.push(['Restart','Discard memory and read image','Block '+restored.block,printable]);
  return {...record('After restart /note contains '+restored.length+' bytes, content '+printable+'.',['Time','Operation','Directory points to','Data'],rows),image};
}

function link(v){
  const length=integer(v.length,1,2000,'Frame length'),mbps=integer(v.rate,1,1000,'Bandwidth'),delay=integer(v.delay,0,100000,'Propagation time');
  const arrivals=numbers(v.arrivals,0,1000000,32,'Arrival time'),cap=integer(v.cap,0,16,'Waiting slots');
  if(arrivals.some((t,i)=>i>0&&t<arrivals[i-1]))throw Error('Enter arrival times in nondecreasing order.');
  const service=8*length/mbps,departures=[],rows=[];let drops=0,tail=0;
  for(const [i,t] of arrivals.entries()){
    while(departures.length && departures[0]<=t+1e-9)departures.shift();
    if(departures.length>cap){drops++;rows.push([i+1,t,'—','—','—','Dropped: queue full']);continue;}
    const start=Math.max(t,tail);tail=start+service;departures.push(tail);
    rows.push([i+1,t,us(start),us(tail),us(tail+delay),us(start-t)]);
  }
  return record('Serialization per frame: '+us(service)+' µs. Each delivered frame then propagates for '+delay+' µs. Dropped: '+drops+' / '+arrivals.length+' frames.',['Frame','Arrival µs','Send starts','Send ends','Last bit arrives','Wait µs / result'],rows);
}

const hostNet={
  '10.0.1.2':'02:00:00:00:01:02','10.0.1.3':'02:00:00:00:01:03','10.0.2.2':'02:00:00:00:02:02',
  '10.0.1.1':'02:00:00:00:01:01','10.0.2.1':'02:00:00:00:02:01'
};
function route(v){
  const dest=v.dest.trim(),parts=dest.split('.');
  if(parts.length!==4||parts.some(s=>!/^(0|[1-9]\d{0,2})$/.test(s)||+s>255))throw Error('Enter an IPv4 address in dotted decimal notation.');
  const ttl=integer(v.ttl,1,255,'TTL'),src='10.0.1.2',rows=[];
  let result='';
  const local=dest.startsWith('10.0.1.');
  const dir=(who,next)=>{if(v.arp==='Empty'||!hostNet[next])rows.push([who,'ARP',next,'Broadcast query',hostNet[next]?'Reply received':'No reply']);};
  if(dest===src){rows.push(['A','Local delivery',dest,'Loop back to self',ttl]);result='No link frame needed';}
  else{
    const next=local?dest:'10.0.1.1';dir('A',next);
    if(!hostNet[next])result='Unknown neighbor, undelivered';
    else{
      rows.push(['A','IPv4',dest,hostNet[next],ttl]);
      if(local || dest==='10.0.2.1')result='Deliver to destination';
      else if(ttl<=1){result='TTL expired';rows.push(['Router','Drop',dest,'—',result]);}
      else if(!dest.startsWith('10.0.2.')){result='No matching route';rows.push(['Router','Drop',dest,'—',result]);}
      else{dir('Router',dest);
        if(!hostNet[dest])result='Unknown neighbor, undelivered';
        else{rows.push(['Router','Forward IPv4',dest,hostNet[dest],ttl-1]);result='Arrival '+dest;}
      }
    }
  }
  return record(result+'. A uses a /24 mask and default gateway 10.0.1.1.',['Observation point','Action','IP destination or query','Next-hop MAC','TTL / result'],rows);
}

function transport(v){
  const n=integer(v.count,1,8,'Message count'),delay=integer(v.delay,1,50,'One-way delay'),timeout=integer(v.timeout,1,200,'Timeout');
  const firstLoss=v.loss,rows=[],events=[];let order=0,current=0,attempt=0,accepted=0,transmissions=0,failed=false;
  function push(at,type,seq,generation){events.push({at,type,seq,generation,order:order++});}
  function send(at){
    attempt++;transmissions++;
    rows.push([at,'Sender','Send #'+current,'attempt '+attempt+' ']);
    if(!(current===0&&attempt===1&&firstLoss==='First data lost'))push(at+delay,'data',current,attempt);
    else rows.push([at,'Link','Drop first data','Sender still awaits ACK']);
    push(at+timeout,'timeout',current,attempt);
  }
  send(0);
  while(events.length){
    events.sort((a,b)=>a.at-b.at||Number(a.type==='timeout')-Number(b.type==='timeout')||a.order-b.order);
    const e=events.shift(),t=e.at,s=e.seq;
    if(e.type==='data'){
      const fresh=s===accepted;
      if(fresh)accepted++;
      rows.push([t,'Receiver',fresh?'Deliver #'+s:'Duplicate #'+s,'Return ACK '+s]);
      if(!(s===0&&e.generation===1&&firstLoss==='First ACK lost'))push(t+delay,'ack',s,e.generation);
      else rows.push([t,'Link','Drop first ACK','Receiver has delivered']);
    }else if(e.type==='ack'&&s===current&&!failed){
      rows.push([t,'Sender','Acknowledge #'+s,'Message complete']);current++;attempt=0;
      if(current<n)send(t);
    }else if(e.type==='timeout'&&s===current&&attempt===e.generation&&!failed){
      if(attempt>=5){failed=true;rows.push([t,'Sender','Give up after five sends','Receipt may be unknown']);}
      else{rows.push([t,'Sender','Timeout #'+s,'Retransmit']);send(t);}
    }
  }
  return record('Sent '+transmissions+' copies, application delivered '+accepted+' messages, sender acknowledged '+current+' messages.'+(failed?'Retry limit reached.':''),['Time ms','Observation point','Event','Next'],rows);
}

function endpoint(v){
  const n=integer(v.n,1,10000,'Block count'),wire=integer(v.wire,0,1000,'Link error'),disk=integer(v.disk,0,1000,'Storage error');
  const linkGood=(1-wire/10000)**n,storeGood=(1-disk/10000)**n,success=linkGood*storeGood;
  const pct=p=>(p*100).toFixed(3)+'%';
  return record('Probability of a correct file on one attempt: '+pct(success)+'. With ideal digest verification on readback, failure is reported with probability '+pct(1-success)+'. Verification alone repairs no blocks.',['Observed event','Probability','Observable at'],[['All link blocks correct',pct(linkGood),'Link receiver'],['All persisted blocks correct',pct(storeGood),'After storage'],['Entire file correct',pct(success),'Endpoint readback and verification']]);
}

export const labs={
 adder:{title:'Inspect carries and clock edges',fields:[field('a','A, 0–15','7'),field('b','B, 0–15','1'),field('q','Previous register, 0–15','3'),field('edge','Observation time','Rising edge',['Before the edge','Rising edge'])],run:adder},
 encoding:{title:'From a C addend to an instruction word',fields:[field('delta','Addend K','-1'),field('x','Argument x','7'),field('base','Load byte address','4096')],run:encoding},
 cache:{title:'Trace a direct-mapped cache',fields:[field('pattern','Access order','4×4 row-major',['4×4 row-major','4×4 column-major','Custom']),field('address','Custom byte addresses','0 4 0 4'),field('slots','Cache slots','2'),field('line','Bytes per block','4')],run:cache},
 pipeline:{title:'Inspect pipeline dependencies',fields:[field('program','Microinstructions separated by semicolons','LD R1; ADD R2,R1; ADD R3,R2'),field('bypass','Forwarding','On',['On','Off'])],run:pipeline},
 trap:{title:'Trace a transfer of control',fields:[field('mode','Initial privilege','U',['U','M']),field('action','Action','ECALL',['ECALL','Read one byte']),field('pc','Instruction address (decimal)','16400'),field('addr','Read address (decimal)','24')],run:trap},
 schedule:{title:'Replay the CPU ready queue',fields:[field('jobs','Ticks per task','5 2'),field('policy','Policy','Round robin',['Round robin','FIFO']),field('q','Time slice','2'),field('cost','Switch cost (ticks)','0')],run:schedule},
 translate:{title:'Translate virtual addresses',fields:[field('addr','Virtual address sequence','1 17 33 63'),field('bits','Offset bits','4'),field('map','Frame per virtual page, -1 for unmapped','3 0 -1 2')],run:translate},
 disk:{title:'Rewrite /note, cut power and read the image',fields:[field('old','Old file content','旧稿'),field('next','New file content','新稿'),field('order','Write order','Data before directory',['Data before directory','Directory before data']),field('cut','Writes before power cut','1',['0','1','2'])],run:disk},
 link:{title:'Queue and propagate frames',fields:[field('length','Bytes per frame','1000'),field('rate','Bandwidth Mbps','8'),field('delay','Propagation µs','50'),field('arrivals','Arrival times µs','0 0 0'),field('cap','Waiting slots (plus one transmitting frame)','1')],run:link},
 route:{title:'Who receives each hop’s frame?',fields:[field('dest','Destination IPv4','10.0.2.2'),field('ttl','Initial TTL','2'),field('arp','Known-neighbor cache','Empty',['Empty','All known neighbors cached'])],run:route},
 transport:{title:'Wait for an acknowledgment or retry',fields:[field('count','Application messages','2'),field('delay','One-way delay ms','5'),field('timeout','Timeout ms','15'),field('loss','Fault injection','First ACK lost',['No loss','First data lost','First ACK lost'])],run:transport},
 endpoint:{title:'How much corruption can endpoints detect?',fields:[field('n','File blocks','100'),field('wire','Link errors per 10,000 blocks','1'),field('disk','Storage errors per 10,000 blocks','2')],run:endpoint}
};

export function defaults(id) {return Object.fromEntries(labs[id].fields.map(f=>[f.key,f.value]));}
function fillTable(table,{head,rows}){
  const tr=(values,tag)=>{const row=document.createElement('tr');for(const v of values){const cell=document.createElement(tag);cell.textContent=String(v);if(tag==='th')cell.scope='col';row.append(cell);}return row;};
  const thead=document.createElement('thead'),body=document.createElement('tbody');
  thead.append(tr(head,'th'));for(const row of rows)body.append(tr(row,'td'));
  table.replaceChildren(thead,body);
}
function mount(section){
  const id=section.dataset.course,model=labs[id],form=section.querySelector('form');
  const output=section.querySelector('output'),table=section.querySelector('table');
  let current;
  function run(){
    try {
      current=model.run(Object.fromEntries(new FormData(form)));output.textContent=current.summary;fillTable(table,current);
      section.querySelector('[data-course-error]').textContent='';
    }catch(e){current=null;output.textContent='';table.replaceChildren();section.querySelector('[data-course-error]').textContent=e.message;}
  }
  form.addEventListener('submit',e=>{e.preventDefault();run();});
  form.addEventListener('change',e=>{if(e.target.tagName==='SELECT')run();});
  const reload=section.querySelector('input[type=file]');
  if(reload)reload.addEventListener('change',async()=>{
    const f=reload.files[0],answer=section.querySelector('[data-disk-result]');
    if(!f)return;
    try{
      if(f.size!==DISK_BYTES)throw Error('Image must be 384 bytes');
      const snapshot=readDisk(new Uint8Array(await f.arrayBuffer()));
      answer.textContent='Remounted /note: block '+snapshot.block+', '+snapshot.length+' bytes, '+JSON.stringify(snapshot.text);
    }catch(e){answer.textContent=e.message;}
  });
  section.querySelector('[data-disk-save]')?.addEventListener('click',()=>{
    run();if(!current?.image)return;
    const url=URL.createObjectURL(new Blob([current.image],{type:'application/octet-stream'})),a=document.createElement('a');
    a.href=url;a.download='course-disk.csf';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  });
}
if(typeof document!=='undefined') document.querySelectorAll('[data-course]').forEach(mount);

