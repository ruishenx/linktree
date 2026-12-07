import {runSystem} from './systems.mjs';
import {writeFile} from 'node:fs/promises';
const [mode='echo',message=mode==='board'?'A':'hello',...args]=process.argv.slice(2);
const inputs={mode,message};let pcap,trace;
for(const arg of args){
  const pos=arg.indexOf('='),key=arg.slice(0,pos),value=arg.slice(pos+1);
  if(pos<1)throw Error('Expected option=value');
  if(key==='pcap')pcap=value;
  else if(key==='trace')trace=value;
  else if(['bandwidthMbps','delayUs','queueCapacity','dropNthIPv4','backgroundFrames','steps'].includes(key))inputs[key]=Number(value);
  else throw Error('Unknown option '+key);
}
const r=await runSystem(inputs);
console.log(JSON.stringify({ok:r.ok,status:r.status,summary:r.summary,events:r.events.length},null,2));
if(pcap&&r.pcap)await writeFile(pcap,r.pcap);
if(trace)await writeFile(trace,JSON.stringify(r.events,null,2)+'\n');
if(!r.ok)process.exitCode=2;

