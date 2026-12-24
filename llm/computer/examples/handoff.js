const lab={title:'只改一个条件，谁来执行下一步？',controls:[
 ['where','环境',0,['可验证的副本','共享测试环境','真实发送']],
 ['evidence','独立核对可用',true],['within','对象与权限仍匹配',true]
]};
function explore({where,evidence,within}){
 // 此例只检验三个条件。没有真实的执行器和权限。
 const run=within&&evidence&&where===0;
 const decision=!within?'立即停下':where===2?'人工决定':run?'副本试跑':'只出方案';
 const cells=[['对象',within?'范围内':'有变化',within?'ok':'bad'],['独立检查',evidence?'可用':'缺少',evidence?'ok':'warn'],
 ['环境',['副本','共享','外发'][where],['ok','warn','bad'][where]]];
 return {steps:[['查范围',cells[0][1],'对象或权限变化时，先重新确认。'],
  ['查依据',cells[1][1],'若无法区分正确和错误，先做验收样例。'],
  ['查影响',cells[2][1],'真实外部影响不能靠测试通过抵消。'],
  ['决定',decision,'结论只覆盖已声明的动作和本次环境。']],
 cells,tone:run?'ok':!within?'bad':'warn',
 verdict:decision+'。'+(run?'交回差异、输入和独立验收记录。':!within?'重新确认对象与工具范围。':'由负责人确认缺口与执行边界。')};
}
const sample={where:0,evidence:true,within:true};
console.log(explore(sample));
