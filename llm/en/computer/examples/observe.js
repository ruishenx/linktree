const lab={title:'Status codes, tail latency and success',controls:[
 ['slow','Slow requests',5,0,12,1],['old','Stale records',3,0,12,1],['only','Check HTTP status only',false]
]};
function explore({slow,old,only}){
 const rows=Array.from({length:100},(_,i)=>({http:200,ms:i>=100-slow?2000:80,current:i<100-old}));
 const times=rows.map(r=>r.ms).sort((a,b)=>a-b);
 const avg=times.reduce((s,t)=>s+t,0)/100,p95=times[94];
 const good=rows.filter(r=>r.http===200&&r.ms<=500&&r.current).length;
 const shown=only?rows.filter(r=>r.http===200).length:good;
 return {cells:[['Average',avg+' ms',''],['P95',p95+' ms',p95>500?'warn':'ok'],['Dashboard',shown+'%','focus'],['Actual passes',good+'%',good<99?'bad':'ok']],
 steps:[['Requests','100 operations','All returned 200.'],['Duration',slow+' slow','Slow requests take two seconds.'],
 ['Content',old+' stale','Stale and slow requests can overlap.'],['Deduplicate',(100-good)+(100-good===1?' failure':' failures'),'Count a request as failed at most once.'],
 ['Remaining',1-(100-good),'Budget is one failure. Negative means exhausted.']],
 tone:good<99?'bad':shown!==good?'warn':'ok',
 verdict:good+' of 100 requests passed. The service '+(good>=99?'met':'missed')+' the 99% target. Unreported failures · '+(shown-good)+'.'};
}
const sample={slow:5,old:3,only:false};
console.log(explore(sample));
