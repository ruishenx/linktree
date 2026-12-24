const lab = { title:'Truncate bytes and decode', controls:[
  ['kind','Input',0,['A中B','A🌱B','ABC','AéB']],
  ['limit','Byte budget',3,1,6,1],
  ['strict','Reject invalid sequences',true]
] };
function explore({kind,limit,strict}) {
  const s = ['A中B','A🌱B','ABC','Ae\u0301B'][kind];
  const bytes = new TextEncoder().encode(s);
  const hex = n => n.toString(16).padStart(2,'0').toUpperCase();
  // Slice real UTF-8 bytes instead of using string indices.
  const kept = bytes.slice(0,limit);
  const render = n => Array.from(bytes,(b,i) =>
    ['Byte '+i,hex(b),i<n?'ok':'warn']);
  let text,valid=true;
  try { text = new TextDecoder('utf-8',{fatal:true}).decode(kept); }
  catch { valid=false; text = strict?'Decode rejected':new TextDecoder().decode(kept); }
  const cells = render(kept.length);
  return {steps:[
    ['Input',s,Array.from(s).length+' code points. JavaScript counts '+s.length+' UTF-16 code units.',render(bytes.length)],
    ['Encode',bytes.length+' B','Cells show UTF-8 bytes in hex.',render(bytes.length)],
    ['Slice',kept.length+' B','Discard the orange tail.',cells],
    ['Decode',text,valid?'Valid boundaries still allow missing content.':'A multibyte sequence was split.',cells]
  ],cells,tone:valid?(kept.length===bytes.length?'ok':'warn'):'bad',
    verdict:(strict&&!valid?'Decoding was rejected. ':'Decoded “'+text+'”. ')+(kept.length===bytes.length?'All bytes retained.':
      valid?'Valid bytes, missing text.':strict?'Retrieve the full input again.':'Replacement characters cannot restore missing bytes.')};
}
const sample = {kind:0,limit:3,strict:true};
console.log(explore(sample));
