const lab={title:'按编号查分，算上第一次建表',controls:[
  ['n','连续编号人数',8,3,12,1],['q','重复查询次数',4,1,12,1],
  ['head','只查第一位',false]
]};
function explore({n,q,head}){
  // 编号 0 到 n-1，但名单按降序排列。查询相同目标，不缓存答案。
  const rows=Array.from({length:n},(_,i)=>[n-1-i,10+i]);
  const key=head?n-1:0;
  let reads=0,answer;
  for(const [id,score] of rows){
    reads++;
    if(id===key){answer=score;break;}
  }
  const table=[];
  for(const [id,score] of rows)table[id]=score;
  const before=rows.map(([id,v],i)=>['号 '+id,String(v),i>=reads?'':id===key?'ok':'focus']);
  const cells=Array.from(table,(v,id)=>['号 '+id,String(v),id===key?'ok':'']);
  const scan=reads*q, indexed=n+q;
  const steps=[
    ['顺序扫描',reads+' 行','从左到右找编号 '+key+'，找到就停。',before],
    ['重复扫描',scan+' 次','每次都从头查，查询数乘以每次检查的行数。',before],
    ['建立索引',n+' 次','每行按编号放入对应的槽。',cells],
    ['按下标取',q+' 次','直接读取 '+key+' 号槽，查到 '+table[key]+' 分。',cells],
    ['核对',answer===table[key]?'相同':'冲突','把两种路径的结果逐一对照。',cells]
  ];
  const verdict='扫描 '+scan+' 次，建表加查询 '+indexed+' 次。'+(scan===indexed?'次数相同。':scan<indexed?'直接扫描更省步骤。':'多次查询摊薄了建表开销。');
  return {steps,cells,verdict,tone:scan===indexed?'focus':'ok'};
}
const sample={n:8,q:4,head:false};
console.log(explore(sample));
