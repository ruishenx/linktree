const beta=.3
// Sequence log probabilities for two replies to the same context
const ref={good:-4,bad:-3}
for(const good of [-6,-4,-2]){
 const current={good,bad:-3}
 const gain=(current.good-ref.good)-(current.bad-ref.bad)
 const loss=Math.log1p(Math.exp(-beta*gain))
 console.log('Relative preference gap',gain,'DPO loss',loss.toFixed(4))
}
const answerProb=[.3,.8,.9,.7,.9]
const mask=[0,0,1,1,1] // The first two tokens belong to the question
const nll=answerProb.reduce((s,p,i)=>s-Math.log(p)*mask[i],0)
console.log('Mean response loss',nll/mask.reduce((s,x)=>s+x))
