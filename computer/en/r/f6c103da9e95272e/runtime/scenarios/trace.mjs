// Compact a long polling guest trace without creating synthetic guest activity.
const hex = n => '0x' + (n >>> 0).toString(16).padStart(8,'0');
const calls = ['','role','input','send','recv','report','yield','pulse','exit'];
const eventNames = ['','Boot kernel','Task switch','System call','Access fault','Timer','ARP resolved','UDP sent','UDP received','Heartbeat','Adapter to protocol stack'];
export {hex};
export class Trace {
  constructor() { this.events=[]; this.guestState={A:{},B:{}}; this.counts=new Map(); this.netMap=new Map(); this.cursor=0; }
  add(host,kind,detail,time,parent=null) {
    const id=this.events.length+1;
    this.events.push({id,parent,time:String(time),host,kind,detail});
    return id;
  }
  guest(host,log,clock,origin) {
    const arg=log.value & 0xffffff, tag=log.value>>>24;
    const time=clock==null?'tick '+log.tick:clock+' µs · tick '+log.tick;
    let kind, detail='', limit=3, key=log.kind;
    if(log.kind==='marker'){
      kind=eventNames[tag]??'Kernel event'; key+=':'+tag+':'+arg;
      if(tag===1) detail='Boot role '+(arg===0?'A':'B');
      else if(tag===2||tag===5||tag===9) detail='Task '+arg;
      else if(tag===3) {detail='Task '+(arg>>>8)+' · '+(calls[arg&255]??(arg&255)); if([3,5].includes(arg&255))limit=64;}
      else if(tag===4)detail='Task '+(arg>>>16)+' · mcause '+(arg&65535);
      else if(tag===7||tag===8) {detail=arg+' bytes';limit=64;}
      else if(tag===10) {detail='EtherType 0x'+arg.toString(16);limit=64;}
      else detail='Arguments '+hex(arg);
    }else if(log.kind==='trap'){
      kind='Enter trap handler';key+=':'+log.value;detail='mcause '+hex(log.value)+' · PC '+hex(log.pc);
    }else if(log.kind==='mret'){
      kind='Return from trap';detail='PC '+hex(log.pc);
    }else return;
    const counted=host+':'+key, count=(this.counts.get(counted)??0)+1;
    this.counts.set(counted,count);
    if(count>limit)return;
    // Cross-layer edges use specific kernel operations. Adjacent timer or scheduling
    // events are concurrent context, so they do not become a packet's causal parent.
    const state=this.guestState[host];
    let parent=null;
    if(log.kind==='marker'){
      const call=arg&255;
      if(tag===10)parent=origin;
      else if(tag===8||tag===6)parent=state.frame;
      else if(tag===7)parent=state.send;
      else if(tag===3 && call===3)parent=state.report??state.input;
      else if(tag===3 && call===4)parent=state.udpIn;
      else if(tag===3 && call===5)parent=state.recv;
    }
    const id=this.add(host,kind,detail,time,parent);
    if(log.kind==='marker'){
      if(tag===10)state.frame=id;
      if(tag===8)state.udpIn=id;
      if(tag===3){
        const name=calls[arg&255];
        if(name)state[name]=id;
      }
    }
  }
  network(list,origin=null) {
    let first=true;
    while(this.cursor<list.length) {
      const e=list[this.cursor++];
      const details=[e.link,e.reason,e.bytes==null?'':e.bytes+' B',e.frameId==null?'':'Frame '+e.frameId];
      const id=this.add('Network',String(e.kind),details.filter(Boolean).join(' · '),e.timeUs+' µs',
        this.netMap.get(e.parentId)??(first?origin:null));
      this.netMap.set(e.id,id);
      first=false;
    }
  }
}

