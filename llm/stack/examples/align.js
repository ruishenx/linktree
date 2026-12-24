const beta=.3
// 一个上下文中两条不同回答的序列对数概率
const ref={good:-4,bad:-3}
for(const good of [-6,-4,-2]){
 const current={good,bad:-3}
 const gain=(current.good-ref.good)-(current.bad-ref.bad)
 const loss=Math.log1p(Math.exp(-beta*gain))
 console.log('偏好相对差',gain,'DPO 损失',loss.toFixed(4))
}
const answerProb=[.3,.8,.9,.7,.9]
const mask=[0,0,1,1,1] // 前两个词元属于提问
const nll=answerProb.reduce((s,p,i)=>s-Math.log(p)*mask[i],0)
console.log('回答部分平均损失',nll/mask.reduce((s,x)=>s+x))
