const lab = { title:'Six-second burst', controls:[
  ['arrive','Arrivals per second',5,1,9,1],
  ['capacity','Service limit per second',3,1,8,1],
  ['limit','Waiting slots',8,0,16,2]
] };
function explore({arrive,capacity,limit}){
  let q=0,finish=0,reject=0;
  const steps=[],history=[];
  function cells(){
    return [...history,['Done',String(finish),'ok'],['Queued',String(q),q?'focus':''],
      ['Rejected',String(reject),reject?'warn':'']];
  }
  for(let t=1;t<=6;t++){
    const total=q+arrive;
    const done=Math.min(total,capacity);
    q=Math.min(limit,total-done);
    const refused=total-done-q;
    finish+=done;
    reject+=refused;
    history.push(['End of second '+t,q+(q===1?' job':' jobs'),refused?'warn':q?'focus':'ok']);
    steps.push(['Second '+t,'Backlog '+q,'Completed '+done+' and rejected '+refused+' this second.',cells()]);
  }
  return {steps,cells:cells(),tone:reject?'warn':q?'focus':'ok',
    verdict:'Of '+6*arrive+' arrivals, '+finish+' completed, '+q+' remain queued and '+reject+' were rejected. Once arrivals stop, allow '+Math.ceil(q/capacity)+' s to drain the queue.'};
}
const sample={arrive:5,capacity:3,limit:8};
console.log(explore(sample));
