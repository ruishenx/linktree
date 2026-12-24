const lab={title:'The site looks fine. Check the new cohort.',controls:[
 ['pct','New traffic %',1,1,50,1],['err','New failures per 100',5,0,15,1],['veto','One misdelivery',false]
]};
function explore({pct,err,veto}){
 const a=pct*100,b=10000-a,fa=pct*err,fb=b/100;
 const total=((fa+fb)/100).toFixed(2)+'%',stop=veto||err-1>=2;
 return {cells:[['Old failures',fb+'/'+b,''],['New failures',fa+'/'+a,err>1?'warn':'ok'],['Overall failure rate',total,'focus'],['Veto',veto?'Triggered':'None',veto?'bad':'']],
 steps:[['First batch',a+' requests','Divide 10,000 requests between disjoint cohorts.'],
  ['Old','1%','Old version fails once in 100.'],
  ['New',err+'%','Use traffic on the new version alone.'],
  ['Aggregate',total,'Traffic weighting can hide regressions in a small cohort.'],
  ['Check',stop?'Pause':'Observe','Stop if the gap is at least two percentage points or one misdelivery occurs.']],
 tone:stop?'bad':'ok',verdict:stop?'Pause rollout. Identify affected groups and audit outgoing records.':'The sample meets its threshold. Check sample size and observation time.'};
}
const sample={pct:1,err:5,veto:false};
console.log(explore(sample));
