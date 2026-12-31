// All money is per batch unless a unit is stated. No DOM, network or persistence.
(() => {
  'use strict';
  const crf = (pct,years) => pct ? -(pct/100)/Math.expm1(-years*Math.log1p(pct/100)) : 1/years;
  const baseline = Object.freeze({load:70,gain:1,scale:100,electric:.0914,interest:8,itYears:4,pue:1.10,
    rack:310,fabric:80,facility:11.3,dcYears:15,power:140,idle:35,itOp:3,dcOp:2,overhead:10,egress:.05,bytes:10,profile:1});
  // GB200, DeepSeek V4 Pro FP4, 8192 new input / 1024 output, rate per GPU.
  const points = [[8153.1,16,8,18.51,4096],[6036.2,8,8,21.60,1024],[1613.8,8,32,32.69,256]];
  function supply(changes={}) {
    const a={...baseline,...changes},[rate,pre,dec]=points[a.profile];
    const rack=a.rack*100*a.scale, net=a.fabric*100*a.scale, dc=a.power*1000*a.facility;
    const load=a.load/100, ann=crf(a.interest,a.itYears);
    const kwh=a.power*a.pue*8760*(load+(1-load)*a.idle/100);
    const units=72*rate*31536000*load*a.gain/1e6;
    const wire=a.egress*a.bytes/1000;
    const parts=[rack*ann,net*ann,dc*crf(a.interest,a.dcYears),kwh*a.electric,
      ((rack+net)*a.itOp+dc*a.dcOp)/100,a.overhead*1e4].map(x=>x/units);
    const common=parts.reduce((x,y)=>x+y,0), blend=common+wire/9;
    const input=common*9/8*pre/(pre+dec),output=common*9*dec/(pre+dec)+wire;
    const incremental=a.power*a.pue*(1-a.idle/100)*a.electric*1e6/(72*rate*a.gain*3600)+wire/9;
    return {units,annual:blend*units,kwh:kwh/units,parts:[...parts,wire/9],input,output,blend,incremental,wire:wire/9};
  }
  function api(input,hit,output,prices) {
    const h=hit/100;
    return input*((1-h)*prices[0]+h*prices[1])+output*prices[2];
  }
  // 'collection' is the net retained share of the agreed price for accepted items.
  function run(s,r) {
    const internal=s.kind===1;
    const billed=internal?0:r.passed*r.collection/100;
    const revenue=billed*s.price;
    const fixed=r.fixed*s.n/r.volume;
    const other=r.extras+r.loss+r.passed*s.fulfill;
    const labor=r.minutes*s.wage/60;
    const cost=fixed+other+labor, net=revenue-cost;
    const contribution=(revenue-other-labor)/s.n;
    const minVolume=contribution>0?Math.max(1,Math.ceil(r.fixed/contribution-1e-10)):
      (Math.abs(contribution)<1e-12&&r.fixed===0?1:null);
    const flags=[];
    if(r.critical)flags.push('red');
    if(!r.passed||r.passed*100<s.goal*s.n)flags.push('quality');
    if(r.latency>s.time)flags.push('time');
    return {revenue,fixed,other,labor,cost,net,per:r.passed?cost/r.passed:null,netPer:net/s.n,
      minPrice:billed?cost/billed:null, minVolume,contribution,flags};
  }
  function compare(s,rows) {
    const vals=rows.map(r=>run(s,r)),base=vals[0],internal=s.kind===1;
    for(const [i,v] of vals.entries()){
      const r=rows[i];
      v.delta=v.net-base.net;
      if(internal&&i&&r.passed<rows[0].passed)v.flags.push('scope');
      const target=internal?base.net:Math.max(0,base.net);
      v.room=v.revenue-v.fixed-v.other-target;
      v.maxMinutes=s.wage?v.room*60/s.wage:null;
      v.maxExtras=v.net-target+r.extras;
      v.headroom=v.net-target;
      if(!internal&&v.net < -1e-9)v.flags.push('loss');
      if(i && v.delta < -1e-9)v.flags.push('behind');
      if(i && internal && base.flags.length)v.flags.push('baseline');
    }
    const ok=[1,2].filter(i=>!vals[i].flags.length).sort((a,b)=>vals[b].net-vals[a].net);
    const best=ok.filter(i=>Math.abs(vals[i].net-vals[ok[0]].net)<1e-9);
    return {vals,best};
  }
  const firms=[['Patina',48,3005,50],['Vacancy',48,3877,47],['From the Group Chat',0,4191,48],
    ['Corsage',0,4646,39],['Contrast',0,5578,44],['Forth',0,5637,56],['Bristle',0,6714,67]];
  function experiment(multiple,screen,tickets,resolve,admin,pro){
    const paid=firms.reduce((n,d)=>n+d[1],0), spend=firms.reduce((n,d)=>n+d[2],0);
    const inference=firms.reduce((n,d)=>n+d[2]*d[3]/100,0), other=spend-inference;
    const labor=(104*screen*admin+tickets*resolve*pro)/60;
    return {paid,spend,other,inference,labor,adjusted:inference*multiple/100,net:paid-other-inference*multiple/100-labor};
  }
  globalThis.BookEconomics=Object.freeze({crf,baseline,points,supply,api,run,compare,firms,experiment});
})();
