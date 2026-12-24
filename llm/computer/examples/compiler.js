const lab={title:'头文件改了，目标文件重编了吗',controls:[
  ['value','新加分值',5,0,9,1],['rebuild','重编计分单元',false],
  ['include','链接计分单元',true]
]};
function explore({value,rebuild,include}){
  const steps=[],initial=2,base=70;
  let obj=initial,symbol='未解析',answer='·';
  const snapshot=()=>[['头文件',String(value),'focus'],['score.o',String(obj),obj===value?'ok':'warn'],
    ['score 符号',symbol,''],['得分',String(answer),'']];
  const add=(a,b,c)=>steps.push([a,b,c,snapshot()]);
  add('头文件','BONUS '+value,'计分函数返回基础分加上宏 BONUS。');
  if(rebuild){
    add('预处理','x + '+value,'把头文件中的宏替换为新常数。');
    add('编译','加 '+value,'生成一条加常数的示意指令。');
    obj=value;
    add('汇编','score.o','新目标文件带上本次生成的常数。');
  } else add('复用缓存','旧 score.o','本次没有重新读取头文件。');
  const symbols=include?{score:obj}:{};
  const found=Object.hasOwn(symbols,'score');
  symbol=found?'已定位':'缺定义';
  add('链接',symbol,found?'主程序对 score 的引用已有定义。':'没有找到任何 score 的实现。');
  if(found) answer=base+symbols.score;
  const expected=base+value;
  const verdict=!found?'链接失败，没有可供本次验证的新程序。':
    '得到 '+answer+'，预期 '+expected+'。'+(expected===answer?'这道样例一致。':'链接成功，常数却过期了。');
  add('验收',String(answer),verdict);
  return {steps,cells:snapshot(),tone:answer===expected?'ok':'bad',verdict};
}
const sample={value:5,rebuild:false,include:true};
console.log(explore(sample));
