const lab={title:'全站看似正常，先看新版那一组',controls:[
 ['pct','新版流量 %',1,1,50,1],['err','新版每百次失败',5,0,15,1],['veto','出现一次错误外发',false]
]};
function explore({pct,err,veto}){
 const a=pct*100,b=10000-a,fa=pct*err,fb=b/100;
 const total=((fa+fb)/100).toFixed(2)+'%',stop=veto||err-1>=2;
 return {cells:[['旧版失败',fb+'/'+b,''],['新版失败',fa+'/'+a,err>1?'warn':'ok'],['全站失败率',total,'focus'],['独立否决',veto?'触发':'无',veto?'bad':'']],
 steps:[['首批',a+' 次','默认在互斥的两组间分配一万次请求。'],
  ['旧版','1%','旧版按每百次失败 1 次计算。'],
  ['新版',err+'%','按新版自身流量作分母。'],
  ['汇总',total,'按请求数加权容易掩盖小批次的退化。'],
  ['检查',stop?'停':'继续观察','比旧版高至少 2 个百分点，或有一次错误外发，就停止。']],
 tone:stop?'bad':'ok',verdict:stop?'暂停放量，查明受影响群体，核查外发记录。':'未触发演示停止线。仍要确认样本和观察期足够。'};
}
const sample={pct:1,err:5,veto:false};
console.log(explore(sample));
