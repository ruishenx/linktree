const lab={title:'Count the cost of building a lookup table',controls:[
  ['n','Consecutive IDs',8,3,12,1],['q','Queries',4,1,12,1],
  ['head','First row only',false]
]};
function explore({n,q,head}){
  // IDs range from 0 to n−1 in descending order. Repeat the query without caching results.
  const rows=Array.from({length:n},(_,i)=>[n-1-i,10+i]);
  const key=head?n-1:0;
  let reads=0,answer;
  for(const [id,score] of rows){
    reads++;
    if(id===key){answer=score;break;}
  }
  const table=[];
  for(const [id,score] of rows)table[id]=score;
  const before=rows.map(([id,v],i)=>['ID '+id,String(v),i>=reads?'':id===key?'ok':'focus']);
  const cells=Array.from(table,(v,id)=>['ID '+id,String(v),id===key?'ok':'']);
  const scan=reads*q, indexed=n+q;
  const steps=[
    ['Linear scan',reads+(reads===1?' row':' rows'),'Scan from the left for ID '+key+' and stop at the first match.',before],
    ['Rescan',scan+(scan===1?' operation':' operations'),'Start over each time. Multiply queries by rows examined.',before],
    ['Build index',n+' operations','Put each row into the slot for its ID.',cells],
    ['Index lookup',q+(q===1?' operation':' operations'),'Read slot '+key+' directly. It holds '+table[key]+' points.',cells],
    ['Check',answer===table[key]?'Equal':'Conflict','Compare both paths item by item.',cells]
  ];
  const verdict='Scanning takes '+scan+(scan===1?' operation. ':' operations. ')+'Building and using the index takes '+indexed+'. '+(scan===indexed?'Same cost.':scan<indexed?'Scanning takes fewer steps.':'Repeated queries amortize setup cost.');
  return {steps,cells,verdict,tone:scan===indexed?'focus':'ok'};
}
const sample={n:8,q:4,head:false};
console.log(explore(sample));
