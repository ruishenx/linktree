const lab = { title:'A → B → A. Who may update the UI?', controls:[
  ['rule','Accept',0,['All','Name only','Check generation']],
  ['first','First A delay (ms)',100,30,120,10],
  ['second','B delay (ms)',40,20,110,10]
] };
function explore({rule,first,second}){
  const pending=[['A',80,first],['B',92,second],['A',85,20]];
  const events=[],steps=[];
  pending.forEach(([name,value,latency],i)=>{
    const t=i*10;
    events.push({t,name,i,send:true},{t:t+latency,i,name,value});
  });
  // Break ties by request generation for reproducibility.
  events.sort((a,b)=>a.t-b.t||a.i-b.i);
  let selected='',generation=-1,display='Loading',stale=0,wrong=false;
  const cells=()=>[['Name',selected,'focus'],['Generation',String(generation+1),''],
    ['Shown',display,wrong?'bad':'ok'],['Stale overwrite',String(stale),stale?'warn':'']];
  for(const e of events){
    if(e.send){
      selected=e.name;
      generation=e.i;
      display='Loading';wrong=false;
      steps.push([e.t+' ms','Select '+selected,'Start request '+(e.i+1)+' and clear the previous display.',cells()]);
    } else {
      const accept=rule===0|| (rule===1?selected===e.name:generation===e.i);
      if(accept){
        display=e.value+' points';wrong=e.i!==generation;
        if(wrong) stale++;
      }
      steps.push([e.t+' ms',e.name+' '+e.value+' points','Request '+(e.i+1)+(accept?' applied.':' ignored.'),cells()]);
    }
  }
  return {steps,cells:cells(),tone:stale?'bad':'ok',verdict:'Final display for A · '+display+'. Stale overwrites · '+stale+'. The latest request should show 85 points.'};
}
const sample={rule:0,first:100,second:40};
console.log(explore(sample));
