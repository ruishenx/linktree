import {Trace,hex} from './trace.mjs';

const encoder=new TextEncoder(),decoder=new TextDecoder();
const assets=new Map();
async function loadBytes(path) {
  if(!assets.has(path)) assets.set(path,(async()=>{
    const url=new URL(path,import.meta.url);
    if(url.protocol==='file:' && typeof process!=='undefined') {
      const {readFile}=await import('node:fs/promises');
      return new Uint8Array(await readFile(url));
    }
    const response=await fetch(url);
    if(!response.ok) throw Error('无法读取 '+path+' ('+response.status+')');
    return new Uint8Array(await response.arrayBuffer());
  })().catch(error=>{assets.delete(path);throw error;}));
  return assets.get(path);
}
let compiled;
async function makeBoards(mode,input) {
  const {Board}=await import('../machine/m2/board.mjs');
  const image=mode==='board'?'../machine/m2/bare.bin':'../kernel/kernel.bin';
  compiled??=loadBytes('../machine/m2/board.wasm').then(bytes=>WebAssembly.compile(bytes)).catch(e=>{compiled=undefined;throw e;});
  const [module,guest]=await Promise.all([compiled,loadBytes(image)]);
  return Object.fromEntries((mode==='echo'?['A','B']:['A']).map((host,i)=>[host,new Board(module,guest,i,i===0?input:new Uint8Array())]));
}
function number(input,name,fallback,min,max) {
  const val=Number(input[name]??fallback);
  if(!Number.isInteger(val)||val<min||val>max)throw Error(name+' 需要是 '+min+' 至 '+max+' 的整数。');
  return val;
}
function options(o) {
  const message=String(o.message??'hello'),input=encoder.encode(message);
  if(input.length<1||input.length>96)throw Error('消息需为 1–96 个 UTF-8 字节。');
  const mode=o.mode;
  if(!['board','kernel','network','echo'].includes(mode))throw Error('未知实验。');
  if(mode==='board' && !/^[\x20-\x7e]$/.test(message))throw Error('裸机程序读取一个可打印 ASCII 字符。');
  return {mode,message,input,bandwidthMbps:number(o,'bandwidthMbps',10,1,100),delayUs:number(o,'delayUs',50,0,1000),
    queueCapacity:number(o,'queueCapacity',8,1,16),dropNthIPv4:number(o,'dropNthIPv4',0,0,8),backgroundFrames:number(o,'backgroundFrames',0,0,16),
    steps:number(o,'steps',mode==='board'?300:12000,1,mode==='board'?20000:100000)};
}
const field=(label,value)=>({label,value:String(value)});
function drain(board,fn){for(let v;(v=board.takeLog())!==null;)fn(v);}
function dataHex(bytes){return [...bytes].map(n=>n.toString(16).padStart(2,'0')).join(' ');}
const equal=(a,b)=>a!=null&&a.length===b.length&&a.every((v,i)=>v===b[i]);
function peek(b){return typeof b.word==='function'?hex(b.word(b.pc)):'—';}

async function single(o) {
  const board=(await makeBoards(o.mode,o.input)).A, trace=new Trace(), uart=[];
  const tasks=new Set(), faults=new Set();let timers=0,done=null;
  function collect(log) {
    if(log.kind==='uart'&&uart.length<256)uart.push(log.value&255);
    if(log.kind==='marker'){
      const tag=log.value>>>24,arg=log.value&0xffffff;
      if(tag===2)tasks.add(arg);if(tag===4)faults.add(arg>>>16);if(tag===5)timers++;
    }
    trace.guest('A',log,null,null);
  }
  if(o.mode==='board'){
    for(let n=0;n<o.steps&&!done;n++){
      const pc=board.pc,word=peek(board),before=board.registers.slice();
      board.step(1);
      const after=board.registers,dif=[];
      for(let i=1;i<32;i++)if(before[i]!==after[i])dif.push('x'+i+'='+hex(after[i]));
      if(n<160)trace.add('A','取指 / 写回',hex(pc)+' · '+word+' → '+hex(board.pc)+(dif.length?' · '+dif.join(' '):''),'tick '+board.ticks);
      drain(board,collect);done=board.takeReport();
    }
  }else{
    for(let n=0;n<o.steps;n+=64){board.step(Math.min(64,o.steps-n));drain(board,collect);}
  }
  const status=o.mode==='board'?(done?'裸机程序已提交结果':'已执行指定步数'):'已执行指定步数';
  return {ok:true,status,summary:[field('已推进时隙',board.ticks),field('PC / 特权',hex(board.pc)+' / '+board.privilege),
    field('串口',decoder.decode(Uint8Array.from(uart))||'尚无输出'),...(o.mode==='board'?[field('程序提交的字节',done?dataHex(done):'尚未提交')]:
    [field('已运行任务',[...tasks].join('、')||'启动中'),field('定时器事件',timers),field('隔离的任务',[...faults].join('、')||'尚未触发')])],
    events:trace.events};
}
export async function runSystem(input){
  const o=options(input);
  if(o.mode==='board'||o.mode==='kernel')return single(o);
  const {Network,runDemo}=await import('../netsim/network.mjs');
  if(o.mode==='network'){
    const result=runDemo(o.message,o),trace=new Trace();
    trace.network(result.events);
    const ok=equal(result.receivedBytes,o.input)&&equal(result.replyBytes,o.input);
    return {ok,status:ok?'模型端点收到原样回声':'本次运行未收到完整回声',
      summary:[field('发送',o.message),field('B 收到',result.received??'未送达'),field('A 收到',result.reply??'未送达'),
      field('模拟时间',result.elapsedUs+' µs')],events:trace.events,pcap:result.pcap};
  }
  return coupled(o,new Network(o));
}
async function coupled(o,net) {
  const boards=await makeBoards('echo',o.input),trace=new Trace(),hosts=['A','B'],received={A:null,B:null};
  const lastRx={},rxOrigins={A:[],B:[]};let injected=false,time=0;
  // Virtual time advances 1 µs for each 64 board slots per host. Both run at every frontier.
  const slots=64,stopUs=30000;
  for(;time<stopUs;time++){
    for(const host of hosts){
      const board=boards[host];
      board.step(slots);
      drain(board,log=>{
        if(log.kind==='marker' && (log.value>>>24)===10)lastRx[host]=rxOrigins[host].shift()??null;
        trace.guest(host,log,time,lastRx[host]);
      });
      for(let f;(f=board.takeTx())!==null;){
        const type=(f[12]<<8)|f[13];
        if(host==='A' && type===0x0800 && !injected){
          injected=true;
          if(o.backgroundFrames){
            const parent=trace.add('背景负载','注入以太帧',o.backgroundFrames+' × 128 B，占用 A 的同向队列',time+' µs');
            net.injectBackground('A',o.backgroundFrames);trace.network(net.events,parent);
          }
        }
        const guest=trace.guestState[host];
        const arpReply=type===0x0806 && f[20]===0 && f[21]===2;
        const parent=arpReply?guest.frame:guest.send;
        const id=trace.add(host,'驱动提交以太帧','EtherType '+hex(type)+' · '+f.length+' B',time+' µs',parent);
        net.send(host,f);trace.network(net.events,id);
      }
      for(let msg;(msg=board.takeReport())!==null;){
        received[host]=msg;trace.add(host,'用户程序报告',decoder.decode(msg)+' · '+dataHex(msg),time+' µs',trace.guestState[host].report);
      }
    }
    if(received.A&&received.B)break;
    const next=net.nextEventTime();
    net.advance(time+1);
    if(next===null || next>time+1)continue;
    trace.network(net.events);
    for(const host of hosts){
      for(let f;(f=net.takeRx(host))!==null;){
        const parent=trace.netMap.get(net.lastRx[host].eventId);
        const accepted=boards[host].receive(f);
        const id=trace.add(host,accepted?'网卡接收完整帧':'网卡接收队列已满',f.length+' B',(time+1)+' µs',parent);
        if(accepted)rxOrigins[host].push(id);
      }
    }
  }
  const ok=equal(received.A,o.input)&&equal(received.B,o.input);
  const label=h=>received[h]===null?'未收到':decoder.decode(received[h]);
  return {ok,status:ok?'两个用户程序已逐字节核对回声':'达到观察上限，尚无完整回声',
    summary:[field('发送消息',o.message),field('B 用户进程',label('B')),field('A 回声',label('A')),
      field('原始 UTF-8',dataHex(o.input)),field('模拟时间',time+' µs'),field('双方各自时隙',boards.A.ticks)],
    events:trace.events,pcap:net.pcap()};
}
