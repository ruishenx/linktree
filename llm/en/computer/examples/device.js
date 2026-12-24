const lab = { title:'Receive new bytes in an old buffer', controls:[
  ['delay','Completion time',3,1,4,1],
  ['wait','Wait for notification',true],
  ['sync','Synchronize before returning to CPU',true]
] };
function explore({delay,wait,sync}) {
  // Teaching model with a noncoherent cache. Stale values are illustrative only.
  let ram='A', cache='A', owner='Device', read='Unread';
  const steps=[];
  const add=(name,label,note)=>steps.push([name,label,note,[
    ['Ownership',owner,'focus'],['Memory',ram,ram==='B'?'ok':''],
    ['CPU copy',cache,cache===ram?'':'warn'],['Reported',read,read==='A'?'bad':'']
  ]]);
  add('Start','Time 0','Write the start command to a simulated device register.');
  if (!wait) {
    read=cache;
    add('Read early','Time 0','The device still owns the buffer. The read has no guarantee. The old value is shown.');
  }
  ram='B';
  add('Transfer done','Time '+delay,'Device wrote B. The CPU copy remains stale.');
  add('Notification','Done','The driver sees completion and prepares to reclaim ownership.');
  if (sync) {
    cache=ram; owner='CPU';
    add('Sync','CPU can read','The refreshed view illustrates synchronization.');
  }
  if (wait) {
    read=cache;
    add('Read value',read,sync?'Read synchronized contents.':'Ownership has yet to transfer. A stale read is possible.');
  } else {
    add('Check',read,'Later signals cannot correct a result already returned.');
  }
  return {steps,cells:steps.at(-1)[3],tone:wait&&sync?'ok':'bad',
    verdict:'At time '+(wait?delay:0)+', the CPU reports '+read+'. '+
      (wait&&sync?'The handoff followed the required order.':'A premature read risks stale data.')};
}
const sample = {delay:3,wait:true,sync:true};
console.log(explore(sample));
