const lab = { title:'六秒提交高峰', controls:[
  ['arrive','每秒到达',5,1,9,1],
  ['capacity','每秒完成上限',3,1,8,1],
  ['limit','等待位',8,0,16,2]
] };
function explore({arrive,capacity,limit}){
  let q=0,finish=0,reject=0;
  const steps=[],history=[];
  function cells(){
    return [...history,['已完成',String(finish),'ok'],['队中',String(q),q?'focus':''],
      ['未接纳',String(reject),reject?'warn':'']];
  }
  for(let t=1;t<=6;t++){
    const total=q+arrive;
    const done=Math.min(total,capacity);
    q=Math.min(limit,total-done);
    const refused=total-done-q;
    finish+=done;
    reject+=refused;
    history.push([t+' 秒末',q+' 份',refused?'warn':q?'focus':'ok']);
    steps.push(['第 '+t+' 秒','积压 '+q,'完成 '+done+' 份，本秒未接纳 '+refused+' 份。',cells()]);
  }
  return {steps,cells:cells(),tone:reject?'warn':q?'focus':'ok',
    verdict:'到达 '+6*arrive+' = 完成 '+finish+' + 积压 '+q+' + 未接纳 '+reject+'。停止到达后还要 '+Math.ceil(q/capacity)+' 秒清空。'};
}
const sample={arrive:5,capacity:3,limit:8};
console.log(explore(sample));
