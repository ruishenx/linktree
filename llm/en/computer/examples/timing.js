const lab = { title:'Check the fastest and slowest paths', controls:[
  ['period','Clock period (ns)',10,5,16,1],
  ['max','Max logic delay (ns)',6,4,10,1],
  ['fix','Add 1 ns to both paths',false]
] };
function explore({period,max,fix}) {
  // All delays in ns. No clock skew.
  const added=Number(fix);
  const first=1+1+added;  // Earliest change + shortest path
  const last=2+max+added; // Latest stable output + longest path
  const hold=first-3;
  const setup=period-1-last;
  const unit=x=>x+' ns';
  const state=x=>x<0?'bad':x===0?'warn':'ok';
  const cells=[['First change',unit(first),'focus'],['Hold slack',unit(hold),state(hold)],
    ['Stable by',unit(last),'focus'],['Setup slack',unit(setup),state(setup)]];
  const reveal = n => cells.map(([k,v,c],i)=>i<n?[k,v,c]:[k,'·','']);
  return {steps:[
    ['Launch','0 ns','Both registers sample together. Hold the previous value.',reveal(0)],
    ['Hold check',unit(hold),'No arrival before 3 ns.',reveal(2)],
    ['Propagate',unit(last),'Latest stability includes launch register and logic path.',reveal(3)],
    ['Setup check',unit(setup),'Must settle by '+unit(period-1)+'.']
  ],cells,tone:state(Math.min(hold,setup)),
  verdict:'These settings '+(Math.min(hold,setup)<0?'cannot guarantee correct sampling. ':'meet the simplified constraints. ')+
    'Hold slack '+unit(hold)+', setup slack '+unit(setup)+'.'};
}
const sample = {period:10,max:6,fix:false};
console.log(explore(sample));
