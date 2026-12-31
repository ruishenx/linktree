// One shared rubric for the roadmap, chooser and matched trials.
// These are explicit editorial starting assumptions, not measured success rates.
(() => {
  'use strict';
  const L = (zh, en) => document.documentElement.lang === 'en' ? en : zh;
  const model = {};
  function add(k, z, name, m, limit, arc='', eff='') {
    model[k] = { z, name, m, limit, arc, eff };
  }
  const efforts = ['Low','Medium','High','XHigh','Max'];
  const luna = 'GPT-6 Luna';
  add('ln',0,luna+' · None',1,0,luna,'None');
  for (const [prefix, name, levels, limits] of [
    ['l',luna,           [1,2,2,2,3], [1,1,1,1,2]],
    ['s','GPT-6.2 Sol',  [2,2,3,4,4], [1,1,2,2,3]],
    ['a','GPT-6.3 Astra',[3,3,4,5,5], [1,2,3,3,3]]
  ]) efforts.forEach((eff,i)=>add(prefix+i,0,name+' · '+(i===4?'MAX':eff),levels[i],limits[i],name,eff));

  add('df',1,'WorkBuddy · DeepSeek V4.1 Flash',3,1,'DeepSeek V4.1 Flash 1214');
  add('dp',1,'DeepSeek V4 Pro · '+L('专家','Expert'),3,2,'DeepSeek V4 Pro 0813');
  add('qw',1,'WorkBuddy · Qwen4-Max',3,2);
  add('k3',1,'WorkBuddy · Kimi K3',3,2,'Kimi K3');
  add('ki',1,'Kimi Instant · '+L('标准','Standard'),1,1);
  add('kih',1,'Kimi Instant · '+L('进阶','High'),2,1);
  for(const [p,n] of [['kf','Kimi K3.2 Flash'],['kp','Kimi K3.1 Pro']])
    L(['标准','进阶','极致'],['Standard','High','Max']).forEach((e,i)=>
      add(p+i,1,n+' · '+e,p==='kp'?[3,4,4][i]:[2,2,3][i],p==='kp'?[2,2,3][i]:[1,2,2][i]));
  add('q8',2,'Qwen3-8B · Q4_K_M',1,1);
  add('r14',2,'DeepSeek-R1-Distill-Qwen-14B · Q4',2,1);
  add('q27',2,'Qwen3.8-27B · Q4',3,2,'Qwen3.8-27B');
  for(const size of [20,120]) efforts.slice(0,3).forEach((eff,i)=>
    add('o'+size+eff[0],2,'gpt-oss-'+size+'b · '+eff,size===20?[1,2,2][i]:[2,3,3][i],size===20?1:2));

  const caps = [0,1,2,2,3,3,0];
  const keys = z=>Object.keys(model).filter(k=>model[k].z===z);
  const opts = (z,mem)=>keys(z).filter(k=>mem||!['q27','o120L','o120M','o120H'].includes(k));
  const limit = (t,r,a)=>r<2?0:Math.min(a,caps[t],r);
  const auxOnly = (t,r)=>t===0 || t===6 || r<2;
  // Task categories determine trial requirements. A point is not a model level.
  function demand(t,r,a,settings=window.judgment?.input) {
    const J=window.judgment;
    const x=J&&J.profile(t,r,a,settings);
    const gate=x?.z??[0,0,1,2,a>=2?3:2,2,2][t];
    const challenge=t===5&&gate===3;
    const brainstorm=t===5&&gate<2;
    const d=[2,1,2,3,4,brainstorm?2:challenge?(a===3?5:4):3,5][t];
    const target=[0,0,1,1,3,brainstorm?0:challenge?Math.min(3,Math.max(2,a)):2,0][t];
    return {gate,d:t===0||t===6?d:Math.max(d,[1,2,3,4][gate]),target,brainstorm,challenge};
  }
  function choose(t,r,a,z,mem,priority,settings) {
    // Each row defines two matched trials and one escalation candidate per route.
    // Choose a task-specific deliverable, then apply capability and hardware bounds.
    const {d,brainstorm,challenge}=demand(t,r,a,settings);
    const menu={
      ask:  ['l0 l1 s0','ki df kf0','q8 o20L r14','q8 o20L r14'],
      brief:['l1 s1 s2','kf0 df qw','r14 o20M o20H','r14 o120L q27'],
      calc: ['l1 s1 s2','df kf0 qw','q8 r14 o20M','q8 r14 o120L'],
      quote:['ln l0 l1','df kf0 ki','q8 o20L r14','q8 o20L r14'],
      infer:['l1 s1 s2','kf0 df kf1','r14 o20M o20H','r14 o120L q27'],
      rule: ['s2 a2 a3','df dp qw','o20M o20H r14','q27 o120M o120H'],
      loop: ['s3 a3 a4','kp1 kp2 qw','o20H r14 o20M','o120M o120H q27'],
      deep: ['s4 a4 a3','kp1 kp2 qw','o20H r14 o20M','o120H q27 o120M'],
      ideas:['l1 l2 s1','kf0 kf1 df','r14 o20M o20H','r14 o120L q27'],
      trade:['s2 a2 a3','qw dp kp0','o20M o20H r14','q27 o120M o120H']
    };
    let role;
    if(r<2)role=t<3?'ask':'brief';
    else if(t===0)role='calc';
    else if(t===6)role='trade';
    else if(t===4||challenge||d>=4)role=limit(t,r,a)===3?'deep':'loop';
    else if(t===5&&brainstorm)role='ideas';
    else if(d>=3)role='rule';
    else role=d>=2?'infer':'quote';
    const set=menu[role][z===2&&mem?3:z].split(' ');
    return set.slice(priority,priority+2);
  }
  // Four visible factors. A model can be overqualified without receiving extra credit.
  function assess(k,t,r,a,settings) {
    const need=demand(t,r,a,settings);
    const m=model[k];
    const allowed=Math.min(m.limit,limit(t,r,a));
    function score(base,d,ref,required) {
      const match = [1,.8,.55,.30,.15][Math.max(0,d-m.m)];
      const freedom = [1,.75,.45,.20][Math.max(0,required-allowed)];
      const value=Math.round(base*match*ref*freedom+1e-8);
      return {value,base,d,match,ref,required,freedom};
    }
    const direct=score([20,100,95,90,85,70,0][t], need.d,
      [.1,.35,.8,1][r], need.target);
    const support=r<2?score(85, t>=3?2:1, 1, 0):
      score(90,need.brainstorm?2:[2,1,1,2,3,3,3][t],r===2?.9:1,0);
    return {key:k,allowed,direct,support};
  }
  function plan(t,r,a=2,settings) {
    if(r>=2 && t===5 && demand(t,r,a,settings).brainstorm)return {label:L("提供候选","Propose alternatives"),action:L("给出差异明显的备选，每个只写一句。把未经验证的设想标出来。","Offer distinct one-line options. Flag unverified assumptions."),gate:L("由人盲筛、核实事实和可行性。","A person screens and verifies facts and feasibility.")};
    const action=L([
      '按字段列算式、单位和舍入规则，给出可运行的短程序与边界样例。缺输入就留空。',
      '只摘录原句与字段，标明出处。保留否定、单位和时间，缺项留空。',
      '按给定标签列最相近的正反例。无法区分的条目标为待审。',
      '逐条抄录适用条款、版本和例外，排成冲突表。缺依据时标为待核。',
      '只解读这一步的日志，列出一个原因、一个只读检查和预期结果。等待真实反馈。',
      '给出两种互斥假设，分别列出最能推翻它的证据和最小实验。把猜想与事实分开。',
      '按给定目标列方案、代价、受影响者与最坏情形。分别写出每种优先级下的条件建议，不替我决定权重。'
    ],[
      'List formulas, units and rounding per field. Draft runnable code with boundary cases. Leave missing inputs blank.',
      'Quote the source for each field. Keep negation, units and dates. Leave missing values blank.',
      'Give the closest positive and negative examples for each label. Flag ambiguous cases for review.',
      'Quote rules, versions and exceptions in a conflict table. Flag unsupported conclusions.',
      'Read one log. Propose one cause, a read-only check and its expected result. Wait for real feedback.',
      'Give two competing hypotheses, falsifying evidence and a minimal experiment for each. Distinguish guesses from facts.',
      'Compare options, costs, affected parties and worst cases for the stated goals. Give conditional advice for each priority. Leave the weights to me.'
    ])[t];
    const gate=L([
      '由程序复算并对照已知答案。只有聊天窗口时另开会话独立列式，结果先标待核。',
      '人或脚本逐项对原文，错一处就退回。','人裁决歧义，用留出样本验证。',
      '负责人确认优先级，程序执行明确规则。','人操作副本并核对状态变化，不在生产环境试错。',
      '人按预先写好的尺度盲评，并验证关键预测。','负责人选择目标、签署决定。模型不得批准或执行。'
    ],[
      'Run the code against known answers. With chat alone, derive independently in a fresh session and label the result unverified.',
      'A person or script checks every field against the source. Reject mismatches.',
      'People resolve ambiguity. Test on a holdout.','The owner confirms precedence. Code applies the agreed rules.',
      'A person operates a copy and checks changes. Never experiment in production.',
      'People review blind with a preset rubric and test key predictions.','The owner chooses goals and signs. The model cannot approve or execute.'
    ])[t];
    const focus=L(['输入、单位与舍入方式','原文、字段与格式','标签定义和正反例','规则版本和冲突优先级','失败现场和允许操作的副本','目标约束和评审标准','利益相关者、备选项和不可接受的损失'],
      ['inputs, units and rounding','source, fields and format','labels and paired examples','versions and precedence','failure logs and a permitted copy','constraints and review criteria','stakeholders, options and unacceptable losses'])[t];
    if(r<2) return {
      label:r===0?L('澄清目标','Clarify the goal'):L('追索原件','Request sources'),
      action:L(`围绕“${focus}”，${r===0?'提出最多三个会改变方案的问题':'列出缺失原件、所需版本和核实方式'}。不要补造答案或执行原任务。`,
       `For ${focus}, ${r===0?'ask up to three questions that would change the plan':'list missing sources, versions and how to verify them'}. Do not invent answers or carry out the original job.`),
      gate:L('只验收问题清单。人补齐资料再重评。','Check only the questions. Reassess after a person supplies the missing evidence.')+' '+gate
    };
    return {action,gate,label:L(['拟算式与测试','抄录依据','整理反例','列出规则冲突','建议下一步','设计反证','比较取舍'],
      ['Draft formulas and tests','Extract quotes','Organize examples','List conflicts','Propose a check','Design a challenge','Compare trade-offs'])[t]};
  }
  window.bookFit=Object.freeze({L,model,keys,opts,caps,limit,auxOnly,choose,assess,plan,demand});
})();
