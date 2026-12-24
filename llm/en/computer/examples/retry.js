const lab = { title:'One correction, two requests',controls:[
  ['loss','Fault',1,['First request lost','Lost receipt']],
  ['newKey','New ID on retry',false],
  ['change','Retry adds 3 points',false]
] };
function explore({loss,newKey,change}){
  let score=80,conflict=false;
  const records=new Map(),steps=[];
  const cells=()=>[['Grades',score+' points','focus'],...['K1','K2'].map(k=>[k,
    records.has(k)?'+'+records.get(k).add:'Empty',records.has(k)?'ok':''])];
  function apply(id,add){
    const old=records.get(id);
    if(old){
      conflict=old.add!==add;
      return conflict?'Parameter conflict':'Reuse receipt for '+old.score+' points';
    }
    // This model treats the change and receipt as one atomic action.
    score+=add;
    records.set(id,{add,score});
    return 'Applied +'+add;
  }
  steps.push(['First attempt','K1','Intended change is +2 once.',cells()]);
  const first=loss===0?'Lost':apply('K1',2);
  steps.push(['Server',first,'Client received no receipt.',cells()]);
  const key=newKey?'K2':'K1', add=change?3:2;
  steps.push(['Retry after timeout',key+' · +'+add,'The server can use only records it received.',cells()]);
  const outcome=apply(key,add);
  steps.push(['Handle retry',outcome,conflict?'Different content for a known ID. Refuse the change.':'Count final business records.',cells()]);
  return {steps,cells:cells(),tone:conflict?'warn':score===82?'ok':'bad',
    verdict:'Writes · '+records.size+'. Final score · '+score+' points. '+(conflict?'Check intent manually.':score===82?'Final score matches original intent.':'Different from the intended single +2.')};
}
const sample={loss:1,newKey:false,change:false};
console.log(explore(sample));
