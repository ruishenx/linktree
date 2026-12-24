const lab = { title:'三种读取，传输多少正文', controls:[
  ['age','缓存年龄（秒）',30,0,120,10],
  ['ttl','新鲜期（秒）',60,0,120,10],
  ['edited','源站已改为周日',true]
] };
function explore({age,ttl,edited}){
  const docs=['周六','周日'], origin=Number(edited);
  let local=0, result='待定', bytes=0;
  const cells=()=>[['源站',docs[origin],'focus'],['浏览器',docs[local],local===origin?'ok':'warn'],
    ['状态',result,''],['正文',bytes+' B','']];
  const steps=[['找到副本','第一版','浏览器已经保存周六的日程。',cells()]];
  const fresh=age<ttl;
  steps.push(['比较秒数',age+(fresh?' < ':' ≥ ')+ttl,fresh?'仍在新鲜期内。':'需要联系源站验证。',cells()]);
  if(fresh) result='本地';
  else {
    steps.push(['附旧标识','v1','条件请求附上现有版本的标识。',cells()]);
    result=origin===local?'304':'200';
    if(result==='200'){
      // 两份正文都只有汉字。每个 %XX 代表一个 UTF-8 字节。
      bytes=encodeURIComponent(docs[origin]).split('%').length-1;
      local=origin;
    }
  }
  steps.push(['展示日程',docs[local],fresh?'本次没有发出 HTTP 请求。':result==='304'?'服务器确认未改，继续用旧正文。':'已收到新版正文。',cells()]);
  return {steps,cells:cells(),tone:local===origin?'ok':'warn',
    verdict:'本次传入正文 '+bytes+' 字节。'+(local===origin?'显示内容与源站相同。':'缓存仍新鲜，源站已更新，两者可以同时成立。')};
}
const sample={age:30,ttl:60,edited:true};
console.log(explore(sample));
