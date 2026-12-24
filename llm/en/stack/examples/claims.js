const old={writing:40,review:10}
const newer={writing:10,review:50}
const total=s=>s.writing+s.review
console.log('Writing time saved',100*(1-newer.writing/old.writing),'%')
console.log('Total time',total(old),'→',total(newer),'minutes')
console.log('Change in total time',(100*(total(newer)/total(old)-1)).toFixed(1),'%')
console.log('New review must take less than',total(old)-newer.writing,'minutes to save time overall')
