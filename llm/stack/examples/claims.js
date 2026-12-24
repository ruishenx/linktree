const old={writing:40,review:10}
const newer={writing:10,review:50}
const total=s=>s.writing+s.review
console.log('撰写节省',100*(1-newer.writing/old.writing),'%')
console.log('总耗时',total(old),'→',total(newer),'分钟')
console.log('总耗时变化',(100*(total(newer)/total(old)-1)).toFixed(1),'%')
console.log('新复核用时须低于',total(old)-newer.writing,'分钟才有净节省')
