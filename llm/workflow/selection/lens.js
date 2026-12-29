// Shared task definitions for the matrix, trial shortlist and workflow builder.
(() => {
'use strict';
const source=document.getElementById('judgments');
if(!source)return;
const {T,R,A,bank,prep}=JSON.parse(source.textContent);
const en=document.documentElement.lang==='en',L=(zh,eng)=>en?eng:zh;
const query=new URLSearchParams(location.search);
const val=(k,d,max)=>/^\d+$/.test(query.get(k))&&+query.get(k)<=max?+query.get(k):d;
const label=L(['常规或另验','归纳迁移','组合判断','反馈探索'],['Separate checks','Induction','Composition','Feedback']);
const icon=['·','Ⅰ','Ⅱ','Ⅲ'];
const policies=L(['案例原分工','人工筛选','再委托验证'],['Case baseline','Human screening','Add validation']);
const weights=[[1,2,3],[1,1,1],[1,2,2],[1,2,4]];
const total=v=>v.reduce((a,b)=>a+b,0),vec=ls=>[1,2,3].map(n=>ls.filter(e=>e[0]===n).length);
const level=v=>v[2]?3:v[1]?2:v[0]?1:0;
const med=v=>{const vs=[...v].sort((a,b)=>a-b);return (vs[(vs.length-1)>>1]+vs[vs.length>>1])/2};
const sum=(v,w)=>total(v.map((e,j)=>e*w[j]));
const pct=v=>v.map(k=>total(v)?+(k*100/total(v)).toFixed(1):null);
const index=(t,r,a)=>16*t+4*r+a,code=(t,r,a)=>'T'+t+' R'+r+' A'+a;
const triple=i=>[i>>4,(i>>2)%4,i%4];
const input={review:val('review',0,2),weights:val('weights',0,3),sample:val('sample',6,7),basis:val('basis',0,2),n1:val('n1',0,999),n2:val('n2',0,999),n3:val('n3',0,999)};
function split(t,r,a,j,review=0){
 const b=bank[t*8+j];
 let list=r===0?[]:r===1?prep[t][2]:b.checks.filter(k=>!k[3]||k[3]===r);
 const cap=Math.min(a,r<3||t===6?2:3);
 let keep=e=>e[1]<=cap;
 if(t>=5&&r>=2){
   if(review===1)keep=e=>e[1]<=cap&&e[0]===1;
   if(review===2)list=list.concat([
    [2,1,L('另查一项资源冲突','Check an extra resource constraint')],
    [3,2,L('根据独立试验返回重选对照','Revise the control after an independent test')],
    [3,3,L('按新对照结果修改备选方案','Update options after the follow-up test')]
   ]);
 }
 const own=list.filter(keep),human=list.filter(e=>!keep(e));
 return {own,human,all:list,b,cap};
}
function profile(t,r,a,settings=input,whole=false){
 const {review,weights:key,basis,sample,n1,n2,n3}=settings;
 const manual=basis===2&&!whole,one=basis===1&&r>=2;
 let vs=manual?[[n1,n2,n3]]:Array.from({length:one||r<2?1:8},(_,j)=>{
 const ls=split(t,r,a,one?sample:j,review);return vec(whole?ls.all:ls.own)});
 const w=weights[key],s=vs.map(v=>sum(v,w)),levels=vs.map(level),n=vs.length;
 const counts=icon.map((_,i)=>levels.filter(g=>g===i).length);
 const over=counts.map((_,i)=>total(counts.slice(i)));
 const z=over.findLastIndex(k=>2*k>n),tie=over.some(k=>2*k===n),mix=counts.filter(Boolean).length>1;
 const v=[0,1,2].map(j=>total(vs.map(y=>y[j])));
 return {t,r,a,w,vs,v,m:med(s),lo:Math.min(...s),hi:Math.max(...s),z,tie,mix,n,counts,over};
}
const compact=x=>x.tie?'◇':icon[x.z];
const reading=x=>x.tie?L('分界待定','Split cases'):icon[x.z]+' '+label[x.z];
function link(k,params={}){
 const href=document.querySelector('[data-jump="'+k+'"]').getAttribute('href');
 return href+(Object.keys(params).length?'?'+new URLSearchParams(params):'');
}
function save(p){try{const url=new URL(location.href);url.search=new URLSearchParams(p);history.replaceState(null,'',url)}catch{}}
function download(data,name,type){
 const anchor=document.createElement('a'),url=URL.createObjectURL(new Blob([data],{type}));
 anchor.href=url;anchor.download=name;anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1500)
}
const opts=(arr,i)=>arr.map((s,k)=>`<option value="${k}" ${i===k?'selected':''}>${s}</option>`).join('');
const select=(key,title,arr,i)=>`<label>${title}<select name="${key}">${opts(arr,i)}</select></label>`;
const tag=x=>code(x.t,x.r,x.a);
const type=(s,t,r)=>s.basis===2?L('自填次数','Own counts'):r<2?L('准备模板','Preparation'):s.basis===1?bank[t*8+s.sample].title:L('8 案中位数','Median of 8');
const meta=s=>({weights:s.weights,review:s.review,basis:s.basis,sample:s.sample,...(s.basis===2?{n1:s.n1,n2:s.n2,n3:s.n3}:{})});
function briefing(x,s){
 const q=pct(x.v);
 return `<div class="task-summary"><b>${tag(x)}　${reading(x)}　·　${x.m} ${L('点','pts')}</b> <small>${type(s,x.t,x.r)} · ${policies[s.review]} · ${x.w.join(' / ')}</small>
 <div>${[1,2,3].map((g,i)=>`<span>${label[g]} <b>${q[i]===null?'—':q[i]+'%'}</b></span>`).join('')}</div></div>`;
}
window.judgment={en,L,T,R,A,query,val,input,weights,policies,label,icon,bank,prep,total,vec,level,med,sum,pct,index,code,triple,split,profile,compact,reading,link,save,download,opts,select,tag,type,meta,briefing};
})();
