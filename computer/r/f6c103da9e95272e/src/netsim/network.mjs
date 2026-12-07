/** Browser and Node adapter for the same freestanding C++ network. */
const wasmUrl = new URL('./network.wasm', import.meta.url);
async function loadModule() {
  if (wasmUrl.protocol === 'file:' && typeof process === 'object' && process.versions?.node) {
    const fs = await import('node:fs/promises');
    return WebAssembly.compile(await fs.readFile(wasmUrl));
  }
  const res = await fetch(wasmUrl);
  if (!res.ok) throw new Error('网络仿真器加载失败：HTTP ' + res.status);
  return WebAssembly.compile(await res.arrayBuffer());
}
const compiled = await loadModule();
const kinds = ['enqueue','start','wire','arrive','drop','arp-request','arp-reply','arp-learn','route','wait-arp','host-udp','host-echo','host-reply','background','background-sink','host-receive'];
const reasons = ['','queue-full','policy','runt','destination-mac','invalid-arp','invalid-ipv4','ipv4-checksum','ttl-expired','no-route','arp-pending-full','arp-timeout','rx-full','unsupported-ethertype','invalid-udp','udp-checksum','resource-limit','frame-too-large','router-local'];
const links = ['A>R','R>A','B>R','R>B'];
const maxTime = 0x7fffffff;
const captureLimit = 4096;
const traceLimit = 32768;
const int = (name, v, low, high) => {
  if (!Number.isInteger(v) || v < low || v > high) throw new RangeError(name + ' 范围为 ' + low + '–' + high);
  return v;
};
function side(host) {
  if (host === 'A') return 0;
  if (host === 'B') return 1;
  throw new RangeError('端点须为 A 或 B');
}
export class Network {
  constructor({bandwidthMbps=10, delayUs=50, queueCapacity=8, dropNthIPv4=0}={}) {
    if (!Number.isFinite(bandwidthMbps) || bandwidthMbps<0.001 || bandwidthMbps>10000) throw new RangeError('带宽范围为 0.001–10000 Mbps');
    const kbps=Math.round(bandwidthMbps*1000);
    int('传播时延（µs）',delayUs,0,10000000);
    int('发送队列容量',queueCapacity,1,64);
    int('丢弃第几个可路由数据包',dropNthIPv4,0,0x7fffffff);
    this.events=[]; this.captures=[]; this.truncatedEvents=0; this.truncatedCaptures=0;
    this.lastTx={A:null,B:null}; this.lastRx={A:null,B:null};
    this._nextId=0; this._byFrame=new Map();
    const env={
      emit_event:(timeUs,kind,link,bytes,reason,frameId,parentFrameId)=>{
        const id=++this._nextId;
        const parentId=this._byFrame.get(frameId) ?? this._byFrame.get(parentFrameId) ?? null;
        const item={id,timeUs,kind:kinds[kind],link:links[link],bytes,reason:reasons[reason],frameId,parentId,parentFrameId:parentFrameId||null};
        if(this.events.length<traceLimit) this.events.push(item); else this.truncatedEvents++;
        this._last=item;
        this._byFrame.set(frameId,id);
        // Parent references and delivery metadata only need recent frames.
        if(this._byFrame.size>8192) this._byFrame.delete(this._byFrame.keys().next().value);
      },
      emit_wire:(timeUs,link,ptr,length)=>{
        if(this.captures.length<captureLimit) this.captures.push({timeUs,link:links[link],frameId:this._last.frameId,frame:new Uint8Array(this.core.memory.buffer,ptr,length).slice()});
        else this.truncatedCaptures++;
      },
    };
    this.core=new WebAssembly.Instance(compiled,{env}).exports;
    this.core.net_init(kbps,delayUs,queueCapacity,dropNthIPv4);
  }
  get nowUs(){ return this.core.net_now(); }
  nextEventTime(){ const t=this.core.net_next()>>>0; return t===0xffffffff?null:t; }
  _buffer(){ return new Uint8Array(this.core.memory.buffer,this.core.net_buffer(),1514); }
  send(host,frame){
    const h=side(host);
    if(!(frame instanceof Uint8Array)) throw new TypeError('需要 Uint8Array 以太帧');
    int('帧字节数',frame.length,0,1514);
    this._buffer().set(frame);
    const ok=Boolean(this.core.net_send(h,frame.length));
    this.lastTx[host]={frameId:this._last.frameId,eventId:this._last.id};
    return ok;
  }
  takeRx(host){
    const len=this.core.net_rx(side(host)); if(len<0)return null;
    const id=this.core.net_rx_id();
    this.lastRx[host]={frameId:id,eventId:this._byFrame.get(id)??null};
    return this._buffer().slice(0,len);
  }
  advance(toUs){
    int('目标模拟时间',toUs,this.nowUs,maxTime);
    if(!this.core.net_advance(toUs)) throw new RangeError('无效的模拟时间');
  }
  injectBackground(host,count,length=128){
    return this.core.net_background(side(host),int('背景帧数',count,0,256),int('帧长',length,60,1514));
  }
  pcap(link=null){
    if(link!==null && !links.includes(link))throw new RangeError('未知链路');
    const packets=link===null?this.captures:this.captures.filter(p=>p.link===link);
    const bytes=new Uint8Array(24+packets.reduce((total,p)=>total+16+p.frame.length,0));
    const dv=new DataView(bytes.buffer);
    dv.setUint32(0,0xa1b2c3d4,true);dv.setUint16(4,2,true);dv.setUint16(6,4,true);
    dv.setUint32(16,65535,true);dv.setUint32(20,1,true); // LINKTYPE_ETHERNET
    let pos=24;
    for(const p of packets){
      dv.setUint32(pos,Math.floor(p.timeUs/1000000),true);
      dv.setUint32(pos+4,p.timeUs%1000000,true);
      dv.setUint32(pos+8,p.frame.length,true);dv.setUint32(pos+12,p.frame.length,true);
      bytes.set(p.frame,pos+16);pos+=16+p.frame.length;
    }
    return bytes;
  }
}
export function runDemo(message='hello',options={}){
  const text=typeof message==='string'?new TextEncoder().encode(message):message;
  if(!(text instanceof Uint8Array))throw new TypeError('消息须为字符串或 Uint8Array');
  int('UDP 载荷字节数',text.length,0,1472);
  const network=new Network(options);
  network._buffer().set(text);
  const ttl=int('TTL',options.ttl??64,1,255);
  const burst=int('背景帧数',options.backgroundFrames??0,0,256);
  if(!network.core.net_demo_start(text.length,ttl,burst))throw new Error('无法初始化模型端点');
  let next; while((next=network.nextEventTime())!==null)network.advance(next);
  const receivedLength=network.core.net_demo_received();
  const receivedBytes=receivedLength<0?null:network._buffer().slice(0,receivedLength);
  const len=network.core.net_demo_result();
  const replyBytes=len<0?null:network._buffer().slice(0,len);
  return {network,delivered:len>=0,receivedBytes,received:receivedBytes===null?null:new TextDecoder().decode(receivedBytes),reply:replyBytes===null?null:new TextDecoder().decode(replyBytes),replyBytes,elapsedUs:network.nowUs,events:network.events,pcap:network.pcap()};
}
