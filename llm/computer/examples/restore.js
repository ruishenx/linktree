const lab={title:'恢复得快和恢复得全是两项检查',controls:[
 ['age','快照距故障（分）',15,1,30,1],['logs','连续日志（分）',10,0,30,1],['minutes','恢复总耗时（分）',8,1,40,1]
]};
function explore({age,logs,minutes}){
 const replay=Math.min(age,logs),gap=age-replay;
 const data=gap<=2,speed=minutes<=15;
 const time=t=>Math.floor(t/60)+'时'+String(t%60).padStart(2,'0')+'分';
 return {steps:[['快照',time(600-age),'故障固定在 10 时整。'],
 ['重放',replay+' 分钟','从快照开始，只使用连续日志，最多到故障时刻。'],
 ['恢复点',time(600-gap),'仍缺少最近 '+gap+' 分钟。'],
 ['业务可用',time(600+minutes),'总耗时包含发现故障、恢复、核验和切回。']],
 cells:[['RPO 目标','≤ 2 分',''],['数据缺口',gap+' 分',data?'ok':'bad'],['RTO 目标','≤ 15 分',''],['耗时',minutes+' 分',speed?'ok':'bad']],
 tone:data&&speed?'ok':'warn',
 verdict:(data?'恢复点达标。':'数据缺口超标。')+(speed?'恢复时间达标。':'恢复时间超标。')+' 若每分钟确认四笔，需核对 '+4*gap+' 笔。'};
}
const sample={age:15,logs:10,minutes:8};
console.log(explore(sample));
