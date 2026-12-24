const lab={title:'状态码、尾部延迟与实际成功',controls:[
 ['slow','慢请求数',5,0,12,1],['old','旧学期记录数',3,0,12,1],['only','只查 HTTP 状态码',false]
]};
function explore({slow,old,only}){
 const rows=Array.from({length:100},(_,i)=>({http:200,ms:i>=100-slow?2000:80,current:i<100-old}));
 const times=rows.map(r=>r.ms).sort((a,b)=>a-b);
 const avg=times.reduce((s,t)=>s+t,0)/100,p95=times[94];
 const good=rows.filter(r=>r.http===200&&r.ms<=500&&r.current).length;
 const shown=only?rows.filter(r=>r.http===200).length:good;
 return {cells:[['平均',avg+' ms',''],['P95',p95+' ms',p95>500?'warn':'ok'],['面板',shown+'%','focus'],['实际合格',good+'%',good<99?'bad':'ok']],
 steps:[['入口','100 次','全部返回 200。'],['耗时',slow+' 次慢','慢请求统一耗时 2 秒。'],
 ['内容',old+' 份旧','旧记录与慢请求可能重合。'],['去重',(100-good)+' 次不合格','每个请求至多算一次失败。'],
 ['余量',1-(100-good),'预算为一次。负数表示已经超出。']],
 tone:good<99?'bad':shown!==good?'warn':'ok',
 verdict:'本窗合格 '+good+' 次，'+(good>=99?'达到':'未达到')+' 99% 目标。面板漏报 '+(shown-good)+' 次。'};
}
const sample={slow:5,old:3,only:false};
console.log(explore(sample));
