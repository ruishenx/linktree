const lab={title:'Trace a change to every consumer',controls:[
 ['start','Start',0,['Schema','Read API','Report']],['snapshot','Isolate notifications with a snapshot',false],['schools','Schools',5,1,50,1]
]};
function explore({start,snapshot,schools}){
 const names=['Definition','API','Aggregate','Report','Teacher view','Notification'];
 const edges=[[1,2],[3,4,5],[3],[5],[],[]];
 const root=[0,1,3][start],q=[root],seen=new Set(q);
 const cells=()=>names.map((x,i)=>[x,i===root?'Start':seen.has(i)?'Affected':'Unreached',i===root?'focus':seen.has(i)?'warn':'']);
 const steps=[['Start',names[root],'Start at the changed component.',cells()]];
 let head=0;
 while(head<q.length){
   const limit=q.length;
   while(head<limit){
    for(const v of edges[q[head++]]){
     if(seen.has(v)||(snapshot&&v===5))continue;
     seen.add(v);q.push(v);
    }
   }
   if(q.length>limit)steps.push(['Next level',q.length-limit+(q.length-limit===1?' item':' items'),'Newly reached modules include '+q.slice(limit).map(i=>names[i]).join(', ')+'.',cells()]);
 }
 steps.push(['Deduplicate',seen.size+(seen.size===1?' module':' modules'),'Count a consumer only once across all paths.'],
   ['Deploy',schools*seen.size+(schools*seen.size===1?' instance':' instances'),'Assume one instance of each module per school, including the starting module.']);
 return {steps,cells:cells(),tone:seen.has(5)?'warn':'ok',
   verdict:'Downstream modules reached · '+(seen.size-1)+'. '+(seen.has(5)?'Notifications reachable. Check external recipients.':'Notifications isolated. Check again after synchronization.')};
}
const sample={start:0,snapshot:false,schools:5};
console.log(explore(sample));
