const lab={title:'Change one condition. Who acts next?',controls:[
 ['where','Environment',0,['Verifiable copy','Shared test','Live send']],
 ['evidence','Independent check',true],['within','Target and permissions unchanged',true]
]};
function explore({where,evidence,within}){
 // Only three conditions are tested. No real executor or access rights.
 const run=within&&evidence&&where===0;
 const decision=!within?'Stop':where===2?'Human decision':run?'Test on a copy':'Plan only';
 const cells=[['Target',within?'In scope':'Changed',within?'ok':'bad'],['Check',evidence?'Available':'Missing',evidence?'ok':'warn'],
 ['Environment',['Copy','Shared','External'][where],['ok','warn','bad'][where]]];
 return {steps:[['Check scope',cells[0][1],'Reconfirm changed targets or permissions.'],
  ['Check evidence',cells[1][1],'If correctness is unclear, define acceptance cases first.'],
  ['Check impact',cells[2][1],'Passing tests cannot remove external effects.'],
  ['Decide',decision,'Only the stated action and environment are covered.']],
 cells,tone:run?'ok':!within?'bad':'warn',
 verdict:decision+'. '+(run?'Return the diff, inputs and independent check records.':!within?'Reconfirm target and tools.':'The owner must resolve gaps and set limits.')};
}
const sample={where:0,evidence:true,within:true};
console.log(explore(sample));
