const lab = { title:'Three cache outcomes. How many payload bytes?', controls:[
  ['age','Cache age (s)',30,0,120,10],
  ['ttl','Freshness lifetime (s)',60,0,120,10],
  ['edited','Origin updated to Sunday',true]
] };
function explore({age,ttl,edited}){
  const docs=['周六','周日'], origin=Number(edited);
  let local=0, result='Pending', bytes=0;
  const cells=()=>[['Origin',docs[origin],'focus'],['Browser',docs[local],local===origin?'ok':'warn'],
    ['Status',result,''],['Body',bytes+' B','']];
  const steps=[['Find copy','Version 1','The browser saved the Saturday schedule.',cells()]];
  const fresh=age<ttl;
  steps.push(['Check age',age+(fresh?' < ':' ≥ ')+ttl,fresh?'Still fresh.':'Revalidation required.',cells()]);
  if(fresh) result='Local';
  else {
    steps.push(['Old tag','v1','Send the cached version tag in a conditional request.',cells()]);
    result=origin===local?'304':'200';
    if(result==='200'){
      // Both payloads use Chinese characters (Saturday and Sunday). Each %XX denotes one UTF-8 byte.
      bytes=encodeURIComponent(docs[origin]).split('%').length-1;
      local=origin;
    }
  }
  steps.push(['Display schedule',docs[local],fresh?'No HTTP request.':result==='304'?'Server confirmed no change. Reuse the old body.':'New response received.',cells()]);
  return {steps,cells:cells(),tone:local===origin?'ok':'warn',
    verdict:'Response body size · '+bytes+' bytes. '+(local===origin?'Display matches origin.':'The cache can be fresh while the origin has already changed.')};
}
const sample={age:30,ttl:60,edited:true};
console.log(explore(sample));
