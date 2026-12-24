const lab = { title:'五份响应，三种读取方式', controls:[
  ['item','接口输入',1,['数字 0','空值','缺字段','字符串 0','数字 103']],
  ['mode','读取方式',0,['假值补零 ||','空值替换 ??','完整检查']]
] };
function explore({item,mode}){
  const rows=[{score:0},{score:null},{},{score:'0'},{score:103}];
  const raw=JSON.stringify(rows[item]), body=JSON.parse(raw);
  const exists=Object.hasOwn(body,'score'), x=body.score;
  const valid=exists&&(x===null||Number.isInteger(x)&&x>=0&&x<=100);
  const expected=['0 分','待录入','格式错误','格式错误','格式错误'][item];
  let output;
  if(mode===0) output=(x||0)+' 分';
  else if(mode===1){
    const value=x??'待录入';
    output=value==='待录入'?value:value+' 分';
  }
  else output=!valid?'格式错误':x===null?'待录入':x+' 分';
  const pass=output===expected;
  const cells=[['字段',exists?'有':'缺少',exists?'ok':'warn'],
    ['类型',x===null?'null':typeof x,valid?'ok':'bad'],
    ['显示',output,pass?'ok':'bad'],['预期',expected,'focus']];
  const steps=[
    ['收到 JSON',raw,'五组输入都能成功解析。'],
    ['检查字段',exists?'存在':'缺少','缺字段与有字段但为空需分开处理。'],
    ['独立验收',valid?'合约内':'合约外','检查值的类型以及 0 至 100 的整数范围。'],
    ['显示结果',output,pass?'本次恰好或正确命中预期，换个输入再试。':'界面给出了错误含义。']
  ];
  return {steps,cells,tone:pass?'ok':'bad',
    verdict:'页面显示「'+output+'」，约定为「'+expected+'」。'+(pass?'这一例通过。':'这一例未通过。')};
}
const sample={item:1,mode:0};
console.log(explore(sample));
