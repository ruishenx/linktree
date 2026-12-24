const lab = { title:'十六条记录装进四张叶页', controls:[
  ['sortBy','键的第一列',0,['班级','座号']],
  ['filter','查找条件',0,['同班级','同座号']],
  ['target','目标编号',3,1,4,1]
] };
function explore({sortBy,filter,target}){
  const rows=Array.from({length:16},(_,i)=>[Math.floor(i/4)+1,i%4+1]);
  rows.sort((a,b)=>a[sortBy]-b[sortBy] || a[1-sortBy]-b[1-sortBy]);
  // 每行始终显示“班级·座号”，排序方式可以变。
  const seen=new Set(), hits=new Set(), steps=[];
  const cells=()=>rows.map((r,i)=>['页'+(1+Math.floor(i/4)),r.join('·'),
    hits.has(i)?'ok':seen.has(i)?'focus':'']);
  for(let p=0;p<4;p++){
    const start=p*4;
    const skip=sortBy===filter && rows[start][filter]!==target;
    if(!skip){
      for(let i=start;i<start+4;i++){
        seen.add(i);
        if(rows[i][filter]===target) hits.add(i);
      }
    }
    steps.push(['第 '+(p+1)+' 页',skip?'跳过':'累计 '+hits.size+' 条',
      skip?'首列范围已经排除该页。':'检查这一页，绿色为匹配项。',cells()]);
  }
  return {steps,cells:cells(),tone:seen.size===4?'ok':'focus',
    verdict:'命中 '+hits.size+' 条，读取 '+seen.size/4+' 张叶页。未计内层导航、回表和缓存。'};
}
const sample={sortBy:0,filter:0,target:3};
console.log(explore(sample));
