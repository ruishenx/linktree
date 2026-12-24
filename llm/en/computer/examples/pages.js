const lab = { title:'Translate a virtual address', controls:[
  ['addr','Virtual address',37,0,63,1],
  ['process','Process',0,['Process A','Process B']],
  ['write','Write request',false]
] };
function explore({addr,process,write}) {
  // Each entry is  [Frame number, Writable]. Page 1 maps to the same read-only frame in both tables.
  const tables=[[[5,true],[3,false],[7,true],null],
                [[1,true],[3,false],[4,true],null]];
  const page=Math.floor(addr/16), offset=addr%16;
  const table=tables[process], item=table[page];
  const allowed=!!item && (!write || item[1]);
  const cells=table.map((r,i)=>['Virtual page '+i,r?'Frame '+r[0]+(r[1]?' · writable':' · read-only'):'Unmapped',
    i===page?(allowed?'ok':'bad'):'']);
  const msg=!item?'No mapping':!allowed?'Write denied':'Allow';
  const result=allowed?String(item[0]*16+offset):'No access';
  return {steps:[
    ['Split address','Page '+page+' + '+offset,'High bits select the page. Offset stays the same.',cells.map(c=>[c[0],'·',''])],
    ['Select table',process?'Process B':'Process A','Use the current process table. Look up entry '+page+'.',cells.map(([k,v,c])=>[k,v,c?'focus':''])],
    ['Permissions',msg,write?'Request one byte for writing.':'Request one byte for reading.'],
    ['Result',result,allowed?'Physical address = frame number × 16 + offset.':'Access blocked. The system takes over.']
  ],cells,tone:allowed?'ok':'warn',
    verdict:'Virtual address '+addr+', '+(allowed?'physical address '+result+'.':msg+'. No target access.')};
}
const sample = {addr:37,process:0,write:false};
console.log(explore(sample));
