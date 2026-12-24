const train=['A1','B1','B1','C1'], test=['A2','C2']
const unique=[...new Set(train)]
const families=new Set(test.map(s=>s[0]))
console.log('Exact deduplication',unique)
console.log('Test sources already seen',unique.filter(s=>families.has(s[0])))
console.log('After isolating test families',unique.filter(s=>!families.has(s[0])))
