const lab = { title:'甲 → 乙 → 甲，谁能写回界面', controls:[
  ['rule','接收条件',0,['全接收','只比姓名','检查代次']],
  ['first','甲首次耗时（毫秒）',100,30,120,10],
  ['second','乙耗时（毫秒）',40,20,110,10]
] };
function explore({rule,first,second}){
  const pending=[['甲',80,first],['乙',92,second],['甲',85,20]];
  const events=[],steps=[];
  pending.forEach(([name,value,latency],i)=>{
    const t=i*10;
    events.push({t,name,i,send:true},{t:t+latency,i,name,value});
  });
  // 同一毫秒按请求代次处理，便于复现。
  events.sort((a,b)=>a.t-b.t||a.i-b.i);
  let selected='',generation=-1,display='加载中',stale=0,wrong=false;
  const cells=()=>[['姓名',selected,'focus'],['代次',String(generation+1),''],
    ['当前显示',display,wrong?'bad':'ok'],['过期覆盖',String(stale),stale?'warn':'']];
  for(const e of events){
    if(e.send){
      selected=e.name;
      generation=e.i;
      display='加载中';wrong=false;
      steps.push([e.t+' ms','选择'+selected,'开始请求 '+(e.i+1)+'，清除上一次显示。',cells()]);
    } else {
      const accept=rule===0|| (rule===1?selected===e.name:generation===e.i);
      if(accept){
        display=e.value+' 分';wrong=e.i!==generation;
        if(wrong) stale++;
      }
      steps.push([e.t+' ms',e.name+' '+e.value+' 分','请求 '+(e.i+1)+(accept?' 被写入。':' 被忽略。'),cells()]);
    }
  }
  return {steps,cells:cells(),tone:stale?'bad':'ok',verdict:'甲最终显示 '+display+'。全过程有 '+stale+' 次过期覆盖，最新目标是 85 分。'};
}
const sample={rule:0,first:100,second:40};
console.log(explore(sample));
