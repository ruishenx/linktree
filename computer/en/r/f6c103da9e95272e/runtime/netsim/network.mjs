/** Browser and Node adapter for the same freestanding C++ network. */
const wasmUrl = new URL('./network.wasm', import.meta.url);
async function loadModule() {
  if (wasmUrl.protocol === 'file:' && typeof process === 'object' && process.versions?.node) {
    const fs = await import('node:fs/promises');
    return WebAssembly.compile(await fs.readFile(wasmUrl));
  }
  const res = await fetch(wasmUrl);
  if (!res.ok) throw new Error('Network emulator failed to load: HTTP ' + res.status);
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
  if (!Number.isInteger(v) || v < low || v > high) throw new RangeError(name + ' range: ' + low + '–' + high);
  return v;
};
function side(host) {
  if (host === 'A') return 0;
  if (host === 'B') return 1;
  throw new RangeError('Endpoint must be A or B');
}
export class Network {
  constructor({bandwidthMbps=10, delayUs=50, queueCapacity=8, dropNthIPv4=0}={}) {
    if (!Number.isFinite(bandwidthMbps) || bandwidthMbps<0.001 || bandwidthMbps>10000) throw new RangeError('Bandwidth must be 0.001–10000 Mbps');
    const kbps=Math.round(bandwidthMbps*1000);
    int('Propagation delay (µs)',delayUs,0,10000000);
    int('Transmit queue capacity',queueCapacity,1,64);
    int('Routable packet number to drop',dropNthIPv4,0,0x7fffffff);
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
    if(!(frame instanceof Uint8Array)) throw new TypeError('Expected a Uint8Array Ethernet frame');
    int('Frame bytes',frame.length,0,1514);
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
    int('Target simulation time',toUs,this.nowUs,maxTime);
    if(!this.core.net_advance(toUs)) throw new RangeError('Invalid simulation time');
  }
  injectBackground(host,count,length=128){
    return this.core.net_background(side(host),int('Background frames',count,0,256),int('Frame length',length,60,1514));
  }
  pcap(link=null){
    if(link!==null && !links.includes(link))throw new RangeError('Unknown link');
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
  if(!(text instanceof Uint8Array))throw new TypeError('Message must be a string or Uint8Array');
  int('UDP payload bytes',text.length,0,1472);
  const network=new Network(options);
  network._buffer().set(text);
  const ttl=int('TTL',options.ttl??64,1,255);
  const burst=int('Background frames',options.backgroundFrames??0,0,256);
  if(!network.core.net_demo_start(text.length,ttl,burst))throw new Error('Could not initialize model endpoint');
  let next; while((next=network.nextEventTime())!==null)network.advance(next);
  const receivedLength=network.core.net_demo_received();
  const receivedBytes=receivedLength<0?null:network._buffer().slice(0,receivedLength);
  const len=network.core.net_demo_result();
  const replyBytes=len<0?null:network._buffer().slice(0,len);
  return {network,delivered:len>=0,receivedBytes,received:receivedBytes===null?null:new TextDecoder().decode(receivedBytes),reply:replyBytes===null?null:new TextDecoder().decode(replyBytes),replyBytes,elapsedUs:network.nowUs,events:network.events,pcap:network.pcap()};
}
