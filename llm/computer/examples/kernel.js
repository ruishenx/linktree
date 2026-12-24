const lab = { title: '只把指定的几个字节交给内核', controls: [
  ['start','首地址',105,100,108,1], ['n','字节数',3,1,5,1],
  ['writable','输出端可写',true]
]};
function explore({start,n,writable}) {
  const base=100, memory='HELLOABC', end=base+memory.length;
  const steps=[];
  let out='';
  function snapshot(view) {
    return [...memory].map((ch,i)=>{
      const used=base+i>=start && base+i<start+n;
      return [String(base+i),ch,used?view:''];
    }).concat([['输出',out||'空',out?'ok':''],['上界',String(end),'warn']]);
  }
  steps.push(['申请写入',start+' 起','发起请求的进程给出首地址和字节数。',snapshot('focus')]);
  steps.push(['进入内核','查描述符','先查该进程的输出端是否允许写入。',snapshot('focus')]);
  let error='';
  if(!writable) error='描述符不可写';
  else if(start<base || start>=end || n>end-start) error='范围越界';
  steps.push(['核对请求',error||'通过',error||'请求覆盖的每个字节都在可读区。',snapshot(error?'bad':'ok')]);
  if(!error) out=memory.slice(start-base,start-base+n);
  const tone=error?'bad':'ok', cells=snapshot(tone);
  steps.push(['返回用户态',error?'拒绝':out.length+' 字节',error?'未向输出端提交任何内容。':'只按本次确认的字节数推进进度。',cells]);
  return {steps,cells,tone,verdict:error?error+'，输出仍为空。':'输出 '+out+'，共 '+out.length+' 字节。'};
}
const sample={start:105,n:3,writable:true};
console.log(explore(sample));
