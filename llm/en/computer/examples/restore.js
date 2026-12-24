const lab={title:'Speed and completeness of recovery',controls:[
 ['age','Snapshot age (min)',15,1,30,1],['logs','Unbroken log (min)',10,0,30,1],['minutes','Recovery time (min)',8,1,40,1]
]};
function explore({age,logs,minutes}){
 const replay=Math.min(age,logs),gap=age-replay;
 const data=gap<=2,speed=minutes<=15;
 const time=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
 return {steps:[['Snapshot',time(600-age),'Failure occurs at 10:00.'],
 ['Replay',replay+' min','Replay uninterrupted logs from the snapshot, stopping no later than the failure.'],
 ['Recovery point',time(600-gap),'Data gap · '+gap+' min.'],
 ['Service available',time(600+minutes),'Includes detection, recovery, verification and cutover.']],
 cells:[['RPO target','≤ 2 min',''],['Data gap',gap+' min',data?'ok':'bad'],['RTO target','≤ 15 min',''],['Duration',minutes+' min',speed?'ok':'bad']],
 tone:data&&speed?'ok':'warn',
 verdict:(data?'Recovery point met. ':'Excess data loss. ')+(speed?'Time target met. ':'Time target missed. ')+'At four confirmations per minute, check '+4*gap+' records.'};
}
const sample={age:15,logs:10,minutes:8};
console.log(explore(sample));
