/* Pure learning models and a browser-only controller. All times are virtual. */
function integer(value, min, max, label) {
  if (!/^-?\d+$/.test(String(value).trim())) throw Error(label+'需要一个十进制整数');
  const n=Number(value);
  if (!Number.isSafeInteger(n) || n<min || n>max) throw Error(label+'须在 '+min+' 至 '+max+' 之间');
  return n;
}
function numbers(value, min, max, limit, label) {
  const list=String(value).trim().split(/[\s,，]+/u);
  if (list.length>limit) throw Error(label+'最多 '+limit+' 项');
  return list.map(v=>integer(v,min,max,label));
}
function hex(value,n=2) { return '0x'+(value>>>0).toString(16).toUpperCase().padStart(n,'0'); }
function bin4(n) {return n.toString(2).padStart(4,'0');}
function us(value) {return Number(value.toFixed(3));}
const field=(key,label,value,options=null)=>({key,label,value,options});
const record=(summary,head,rows)=>({summary,head,rows});

function adder(v) {
  const a=integer(v.a,0,15,'输入 A'), b=integer(v.b,0,15,'输入 B');
  const q=integer(v.q,0,15,'原寄存器');
  let carry=0,sum=0;
  const rows=[];
  for(let i=0;i<4;i++) {
    const x=(a>>i)&1,y=(b>>i)&1,total=x+y+carry;
    rows.push(['D'+i,x,y,carry,total&1,total>>1]);
    sum|=(total&1)<<i; carry=total>>1;
  }
  const overflow=Number(((a^b)&8)===0 && ((a^sum)&8)!==0);
  const next=v.edge==='上升沿' ? sum : q;
  return record('组合输出 '+bin4(sum)+'，最高位进位 '+carry+'，有符号溢出 '+overflow+'；寄存器 Q 为 '+bin4(next)+'。',['位','A','B','进位入','结果','进位出'],rows);
}

function encoding(v) {
  const base=integer(v.base,0,0x100000,'装载地址');
  if(base%4) throw Error('这段程序按 4 字节对齐，请输入 4 的倍数');
  const delta=integer(v.delta,-2048,2047,'加数'), x=integer(v.x,-100000,100000,'实参');
  const add=(((delta&4095)<<20)|(10<<15)|(10<<7)|0x13)>>>0;
  const row=(pc,word,op,effect)=>[hex(pc,8),hex(word,8),[0,8,16,24].map(s=>(word>>>s&255).toString(16).padStart(2,'0')).join(' '),op,effect];
  return record('a0 返回 '+(x+delta)+'；两条指令共 8 字节。',['取指 PC','指令字','内存中低址→高址','汇编','效果'],[
    row(base,add,'addi a0, a0, '+delta,x+' → '+(x+delta)),row(base+4,0x8067,'jalr x0, 0(ra)','返回调用者')
  ]);
}

function cache(v) {
  const slots=integer(v.slots,1,16,'槽数'),line=integer(v.line,1,16,'块长');
  const pattern=v.pattern;
  const data=pattern==='自定义' ? numbers(v.address,0,4095,64,'字节地址') :
    Array.from({length:16},(_,i)=>pattern==='4×4 行优先'?i:(i%4)*4+Math.floor(i/4));
  const tags=Array(slots).fill(null);let misses=0;
  const rows=data.map((a,i)=>{
    const block=Math.floor(a/line),set=block%slots,old=tags[set],hit=old===block;
    if(!hit)misses++;
    tags[set]=block;
    return [i+1,a,block,set,old===null?'空':old,hit?'命中':'从 RAM 取块 '+block];
  });
  return record(data.length+' 次读，取块 '+misses+' 次，命中 '+(data.length-misses)+' 次；按 '+line+' 字节/块共从 RAM 搬运 '+line*misses+' 字节。',['步','地址','块号','槽号','原块','访问结果'],rows);
}

function pipeline(v) {
  const instructions=String(v.program).trim().toUpperCase().split(/[;；\n]+/).map(s=>s.trim());
  if(!instructions.length || instructions.length>12)throw Error('请输入 1 至 12 条指令，用分号分隔');
  const ready=new Map(),rows=[];let lastID=1;
  instructions.forEach((s,i)=>{
    const m=/^(LD|ADD)\s+(R[1-7])(?:\s*,\s*(R[1-7]))?$/.exec(s);
    if(!m || (m[1]==='ADD')!==Boolean(m[3]))throw Error('写法示例：LD R1; ADD R2,R1。每条 ADD 把源寄存器加 1 后写回目标。');
    const id=Math.max(lastID+1,2),data=m[3]&&ready.get(m[3]);
    const ex=data ? Math.max(id+1,v.bypass==='开启' ? data.forward : data.wb+1):id+1;
    const stall=ex-id-1;
    ready.set(m[2],{forward:ex+(m[1]==='LD'?2:1),wb:ex+2});
    rows.push([i+1,s,id,ex,ex+1,ex+2,stall]);lastID=id+stall;
  });
  return record('最后一次写回在周期 '+rows.at(-1)[5]+'；无相依时为 '+(instructions.length+4)+'。',['序','指令','进入 ID','EX','MEM','WB','停顿'],rows);
}

function trap(v) {
  const mode=v.mode,addr=integer(v.addr,0,65535,'访问地址'),pc=integer(v.pc,0,65532,'指令地址');
  if(pc%4)throw Error('指令地址需要按 4 字节对齐');
  if(v.action==='ECALL'){
    const cause=mode==='U'?8:11;
    return record('陷入处理程序；只有处理程序约定跳过此 ECALL 时才返回 '+hex(pc+4,4)+'。',['时刻','特权','PC 或 CSR','动作'],[
      ['指令前',mode,hex(pc,4),'执行 ECALL'],['陷入','M','mepc='+hex(pc,4)+' · mcause='+cause,'保存触发指令地址'],['内核','M','mepc='+hex(pc+4,4),'处理已识别的调用，向前移 4'],['MRET',mode,hex(pc+4,4),'在原特权级继续']
    ]);
  }
  const allowed=mode==='M'||(addr>=0x4000&&addr<0x8000);
  return record(allowed?'访问成功，PC 进入下一条指令。':'访问异常，目标内存没有改变；简单的终止策略停止当前任务。',['时刻','特权','PC 或 CSR','动作'],[
    ['指令前',mode,hex(pc,4),'读取地址 '+hex(addr,4)],['检查',mode,'[0x4000,0x8000)','单字节读；M 在此模型中管理全部内存'],allowed?['完成',mode,hex(pc+4,4),'读成功']:['陷入','M','mcause=5 · mepc='+hex(pc,4),'load access fault']
  ]);
}

function schedule(v) {
  const jobs=numbers(v.jobs,1,30,6,'任务 CPU 时间'),q=integer(v.q,1,20,'时间片'),cost=integer(v.cost,0,5,'换任务开销');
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
  return record('完成时刻 '+end.join(' / ')+'，首次获 CPU 的时刻 '+first.join(' / ')+'。换任务 '+switches+' 次，总耗时 '+time+' 拍。',['任务','调度点','开始运行','本段结束','剩余'],rows);
}

function translate(v) {
  const addresses=numbers(v.addr,0,255,24,'虚拟地址'),bits=integer(v.bits,2,5,'页内位数'),size=2**bits;
  const entries=numbers(v.map,-1,31,32,'页框映射');
  const rows=addresses.map(va=>{
    const vpn=Math.floor(va/size),off=va%size,pfn=entries[vpn]??-1;
    return [va,vpn,off,pfn<0?'无映射':pfn,pfn<0?'缺页':pfn*size+off];
  });
  return record('页大小 '+size+' 字节，'+rows.filter(r=>r[4]==='缺页').length+' 次访问缺少映射。',['虚拟地址','虚页号','页内位移','物理页框','物理地址/结果'],rows);
}

const encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
const BLOCK=128,DISK_BYTES=3*BLOCK;
function blockPayload(text){
  const bytes=encoder.encode(text);
  if(bytes.length>120)throw Error('单文件内容最多 120 个 UTF-8 字节');
  return bytes;
}
function header(image,block,length) {image.set([0x43,0x53,0x46,0x31,block,length],0)}
export function readDisk(image){
  if(image.length!==DISK_BYTES || image[0]!==67||image[1]!==83||image[2]!==70||image[3]!==49||![1,2].includes(image[4])||image[5]>120)
    throw Error('镜像须为本站导出的 384 字节 CSF1 文件');
  const at=image[4]*BLOCK,bytes=image.slice(at,at+image[5]);
  return {block:image[4],length:bytes.length,text:decoder.decode(bytes),bytes};
}
function disk(v){
  const old=blockPayload(v.old),newer=blockPayload(v.next),image=new Uint8Array(DISK_BYTES);
  image.set(old,BLOCK);header(image,1,old.length);
  const writes=v.order==='先数据后目录'?['data','dir']:['dir','data'];
  const completed=integer(v.cut,0,2,'断电前落盘次数'),rows=[['初始','目录指向块 1',hex(image[4]),'旧字节已落盘']];
  for(let i=0;i<completed;i++){
    if(writes[i]==='data'){image.set(newer,2*BLOCK);rows.push([i+1,'写块 2',hex(image[4]),'写入 '+newer.length+' 字节']);}
    else{header(image,2,newer.length);rows.push([i+1,'改目录块 0',hex(image[4]),'长度 '+image[5]]);}
  }
  const restored=readDisk(image);
  const printable=JSON.stringify(restored.text);
  rows.push(['重启','丢弃内存、读镜像','块 '+restored.block,printable]);
  return {...record('重启后 /note 含 '+restored.length+' 字节，内容 '+printable+'。',['时刻','操作','目录指向','数据'],rows),image};
}

function link(v){
  const length=integer(v.length,1,2000,'帧长'),mbps=integer(v.rate,1,1000,'带宽'),delay=integer(v.delay,0,100000,'传播时间');
  const arrivals=numbers(v.arrivals,0,1000000,32,'到达时刻'),cap=integer(v.cap,0,16,'等待槽数');
  if(arrivals.some((t,i)=>i>0&&t<arrivals[i-1]))throw Error('到达时刻请按从小到大输入');
  const service=8*length/mbps,departures=[],rows=[];let drops=0,tail=0;
  for(const [i,t] of arrivals.entries()){
    while(departures.length && departures[0]<=t+1e-9)departures.shift();
    if(departures.length>cap){drops++;rows.push([i+1,t,'—','—','—','队满丢弃']);continue;}
    const start=Math.max(t,tail);tail=start+service;departures.push(tail);
    rows.push([i+1,t,us(start),us(tail),us(tail+delay),us(start-t)]);
  }
  return record('每帧串行化 '+us(service)+' µs；每个交付帧随后传播 '+delay+' µs。丢弃 '+drops+' / '+arrivals.length+' 帧。',['帧','入站 µs','起发','发毕','末位抵达','等待 µs / 结果'],rows);
}

const hostNet={
  '10.0.1.2':'02:00:00:00:01:02','10.0.1.3':'02:00:00:00:01:03','10.0.2.2':'02:00:00:00:02:02',
  '10.0.1.1':'02:00:00:00:01:01','10.0.2.1':'02:00:00:00:02:01'
};
function route(v){
  const dest=v.dest.trim(),parts=dest.split('.');
  if(parts.length!==4||parts.some(s=>!/^(0|[1-9]\d{0,2})$/.test(s)||+s>255))throw Error('请输入标准点分十进制 IPv4 地址');
  const ttl=integer(v.ttl,1,255,'TTL'),src='10.0.1.2',rows=[];
  let result='';
  const local=dest.startsWith('10.0.1.');
  const dir=(who,next)=>{if(v.arp==='空'||!hostNet[next])rows.push([who,'ARP',next,'广播询问',hostNet[next]?'收到应答':'无人应答']);};
  if(dest===src){rows.push(['A','本地交付',dest,'回到自身',ttl]);result='无需发送链路帧';}
  else{
    const next=local?dest:'10.0.1.1';dir('A',next);
    if(!hostNet[next])result='未知邻居，未交付';
    else{
      rows.push(['A','IPv4',dest,hostNet[next],ttl]);
      if(local || dest==='10.0.2.1')result='交付给目的节点';
      else if(ttl<=1){result='TTL 用尽';rows.push(['路由器','丢弃',dest,'—',result]);}
      else if(!dest.startsWith('10.0.2.')){result='无匹配路由';rows.push(['路由器','丢弃',dest,'—',result]);}
      else{dir('路由器',dest);
        if(!hostNet[dest])result='未知邻居，未交付';
        else{rows.push(['路由器','转发 IPv4',dest,hostNet[dest],ttl-1]);result='到达 '+dest;}
      }
    }
  }
  return record(result+'。A 使用 /24 掩码和默认网关 10.0.1.1。',['观察点','动作','IP 目标或查询','下一跳 MAC','TTL / 结果'],rows);
}

function transport(v){
  const n=integer(v.count,1,8,'消息数'),delay=integer(v.delay,1,50,'单向延时'),timeout=integer(v.timeout,1,200,'超时');
  const firstLoss=v.loss,rows=[],events=[];let order=0,current=0,attempt=0,accepted=0,transmissions=0,failed=false;
  function push(at,type,seq,generation){events.push({at,type,seq,generation,order:order++});}
  function send(at){
    attempt++;transmissions++;
    rows.push([at,'发送方','发送 #'+current,'第 '+attempt+' 次']);
    if(!(current===0&&attempt===1&&firstLoss==='首份数据丢失'))push(at+delay,'data',current,attempt);
    else rows.push([at,'链路','丢弃首份数据','发送方仍等 ACK']);
    push(at+timeout,'timeout',current,attempt);
  }
  send(0);
  while(events.length){
    events.sort((a,b)=>a.at-b.at||Number(a.type==='timeout')-Number(b.type==='timeout')||a.order-b.order);
    const e=events.shift(),t=e.at,s=e.seq;
    if(e.type==='data'){
      const fresh=s===accepted;
      if(fresh)accepted++;
      rows.push([t,'接收方',fresh?'交付 #'+s:'识别重复 #'+s,'回 ACK '+s]);
      if(!(s===0&&e.generation===1&&firstLoss==='首份 ACK 丢失'))push(t+delay,'ack',s,e.generation);
      else rows.push([t,'链路','丢弃首份 ACK','接收方已交付']);
    }else if(e.type==='ack'&&s===current&&!failed){
      rows.push([t,'发送方','确认 #'+s,'完成本条']);current++;attempt=0;
      if(current<n)send(t);
    }else if(e.type==='timeout'&&s===current&&attempt===e.generation&&!failed){
      if(attempt>=5){failed=true;rows.push([t,'发送方','五次发送后放弃','接收结果可能未知']);}
      else{rows.push([t,'发送方','超时 #'+s,'再次发送']);send(t);}
    }
  }
  return record('发送 '+transmissions+' 份，接收应用交付 '+accepted+' 条，发送方确认 '+current+' 条。'+(failed?'达到重试上限。':''),['时间 ms','观察点','事件','后续'],rows);
}

function endpoint(v){
  const n=integer(v.n,1,10000,'块数'),wire=integer(v.wire,0,1000,'链路错误'),disk=integer(v.disk,0,1000,'落盘错误');
  const linkGood=(1-wire/10000)**n,storeGood=(1-disk/10000)**n,success=linkGood*storeGood;
  const pct=p=>(p*100).toFixed(3)+'%';
  return record('模型中单次完整文件正确率为 '+pct(success)+'。回读并以理想摘要核对，报告失败的概率为 '+pct(1-success)+'；这次核对本身没有修复任何块。',['观察事件','概率','可见的位置'],[['链路各块均正确',pct(linkGood),'链路接收端'],['落盘各块均正确',pct(storeGood),'存储之后'],['整个文件正确',pct(success),'端点回读并核对']]);
}

export const labs={
 adder:{title:'观察进位与时钟沿',fields:[field('a','A，0–15','7'),field('b','B，0–15','1'),field('q','原寄存器，0–15','3'),field('edge','观察时刻','上升沿',['沿到来前','上升沿'])],run:adder},
 encoding:{title:'从 C 的加常数到机器字',fields:[field('delta','加数 K','-1'),field('x','实参 x','7'),field('base','装载字节地址','4096')],run:encoding},
 cache:{title:'追踪直接映射缓存',fields:[field('pattern','访问次序','4×4 行优先',['4×4 行优先','4×4 列优先','自定义']),field('address','自定义字节地址','0 4 0 4'),field('slots','缓存槽数','2'),field('line','每块字节','4')],run:cache},
 pipeline:{title:'逐条查看流水线相依',fields:[field('program','用分号分隔微指令','LD R1; ADD R2,R1; ADD R3,R2'),field('bypass','旁路','开启',['开启','关闭'])],run:pipeline},
 trap:{title:'跟踪一次控制权移交',fields:[field('mode','原特权级','U',['U','M']),field('action','动作','ECALL',['ECALL','读一字节']),field('pc','指令地址（十进制）','16400'),field('addr','读地址（十进制）','24')],run:trap},
 schedule:{title:'重放 CPU 就绪队列',fields:[field('jobs','各任务所需拍数','5 2'),field('policy','策略','轮转',['轮转','FIFO']),field('q','时间片','2'),field('cost','换任务开销（拍）','0')],run:schedule},
 translate:{title:'手动翻译虚拟地址',fields:[field('addr','虚拟地址序列','1 17 33 63'),field('bits','页内位数','4'),field('map','虚页对应物理框，-1 表示无映射','3 0 -1 2')],run:translate},
 disk:{title:'改写 /note，断电，再读取镜像',fields:[field('old','旧文件内容','旧稿'),field('next','新文件内容','新稿'),field('order','写入顺序','先数据后目录',['先数据后目录','先目录后数据']),field('cut','已写几块就断电','1',['0','1','2'])],run:disk},
 link:{title:'逐帧排队和传播',fields:[field('length','每帧字节数','1000'),field('rate','带宽 Mbps','8'),field('delay','传播时间 µs','50'),field('arrivals','到达时刻 µs','0 0 0'),field('cap','等待槽（另有一个发送位）','1')],run:link},
 route:{title:'每一跳把帧交给谁',fields:[field('dest','目的 IPv4','10.0.2.2'),field('ttl','初始 TTL','2'),field('arp','已知邻居缓存','空',['空','已知邻居都已缓存'])],run:route},
 transport:{title:'等待确认还是再次发送',fields:[field('count','应用消息条数','2'),field('delay','单向延时 ms','5'),field('timeout','超时 ms','15'),field('loss','故障注入','首份 ACK 丢失',['无丢失','首份数据丢失','首份 ACK 丢失'])],run:transport},
 endpoint:{title:'端点能发现多少损坏',fields:[field('n','文件块数','100'),field('wire','单块链路错误 / 万','1'),field('disk','单块落盘错误 / 万','2')],run:endpoint}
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
      if(f.size!==DISK_BYTES)throw Error('镜像须为 384 字节');
      const snapshot=readDisk(new Uint8Array(await f.arrayBuffer()));
      answer.textContent='重新挂载后的 /note：块 '+snapshot.block+'，'+snapshot.length+' 字节，'+JSON.stringify(snapshot.text);
    }catch(e){answer.textContent=e.message;}
  });
  section.querySelector('[data-disk-save]')?.addEventListener('click',()=>{
    run();if(!current?.image)return;
    const url=URL.createObjectURL(new Blob([current.image],{type:'application/octet-stream'})),a=document.createElement('a');
    a.href=url;a.download='course-disk.csf';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  });
}
if(typeof document!=='undefined') document.querySelectorAll('[data-course]').forEach(mount);

