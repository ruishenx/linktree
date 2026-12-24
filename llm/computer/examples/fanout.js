const lab={title:'从一处修改追到全部使用方',controls:[
 ['start','起点',0,['数据定义','读取接口','报表']],['snapshot','通知使用隔离快照',false],['schools','部署学校数',5,1,50,1]
]};
function explore({start,snapshot,schools}){
 const names=['定义','接口','汇总','报表','教师页','通知'];
 const edges=[[1,2],[3,4,5],[3],[5],[],[]];
 const root=[0,1,3][start],q=[root],seen=new Set(q);
 const cells=()=>names.map((x,i)=>[x,i===root?'起点':seen.has(i)?'波及':'未到',i===root?'focus':seen.has(i)?'warn':'']);
 const steps=[['起点',names[root],'从变更位置出发。',cells()]];
 let head=0;
 while(head<q.length){
   const limit=q.length;
   while(head<limit){
    for(const v of edges[q[head++]]){
     if(seen.has(v)||(snapshot&&v===5))continue;
     seen.add(v);q.push(v);
    }
   }
   if(q.length>limit)steps.push(['向外一层',q.length-limit+' 项',q.slice(limit).map(i=>names[i]).join('、')+' 首次被触达。',cells()]);
 }
 steps.push(['去重',seen.size+' 个模块','同一使用方沿多条路径抵达，也只算一次。'],
   ['部署',schools*seen.size+' 个实例','假设每校各部署每种模块一份，含起点。']);
 return {steps,cells:cells(),tone:seen.has(5)?'warn':'ok',
   verdict:'涉及 '+(seen.size-1)+' 个下游模块。'+(seen.has(5)?'通知通路可达，应核对外部接收者。':'通知当前不跟随，重新同步时须再验。')};
}
const sample={start:0,snapshot:false,schools:5};
console.log(explore(sample));
