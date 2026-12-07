import {runSystem} from './systems.mjs';
self.onmessage=async event=>{
  try{
    const result=await runSystem(event.data),transfer=result.pcap?[result.pcap.buffer]:[];
    self.postMessage({type:'result',result},transfer);
  }catch(error){self.postMessage({type:'error',message:error.message||String(error)});}
};
