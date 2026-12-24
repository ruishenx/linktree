const lab = { title:'Migrate three records to higher precision', controls:[
  ['miss','Omit dual write',true],
  ['zero','Treat null as zero',false],
  ['decimal','Test score 83.5',false]
] };
function explore({miss,zero,decimal}){
  const old=[83,null,0], next=[],steps=[];
  const convert=x=>x===null?null:x*10;
  const fmt=x=>x===null?'Empty':x===undefined?'—':String(x);
  const cells=()=>old.map((x,i)=>['ABC'[i]+' · Old/new',fmt(x)+' / '+fmt(next[i]),
    next[i]===undefined?'':convert(x)===next[i]?'ok':'bad']);
  steps.push(['Expand','3 rows','Add a column. The old one remains readable.',cells()]);
  for(const x of old) next.push(zero&&x===null?0:convert(x));
  steps.push(['Backfill','Units × 10','Convert units and preserve the meaning of null.',cells()]);
  old[0]=84;
  if(!miss) next[0]=convert(old[0]);
  steps.push(['Edit A','84 points',miss?'Only the old column changed.':'Both columns updated.',cells()]);
  const bad=old.filter((x,i)=>convert(x)!==next[i]).length;
  steps.push(['Compare rows',bad+(bad===1?' row differs':' rows differ'),'Compare every row with its expected conversion.',cells()]);
  const extra=decimal?835:830, reversible=extra%10===0;
  const view=[...cells(),['Test value',String(extra),reversible?'ok':'warn']];
  steps.push(['Test rollback',reversible?'Lossless':'Precision loss','Test write '+extra/10+' points. The old field holds whole numbers only.',view]);
  return {steps,cells:view,tone:bad?'bad':reversible?'ok':'warn',
    verdict:'Rows that differ from the expected conversion · '+bad+'. '+(!reversible?'Rollback would lose precision.':bad?'Pause the switch and fix discrepancies.':'Sample passed. Check all rows and rehearse recovery.')};
}
const sample={miss:true,zero:false,decimal:false};
console.log(explore(sample));
