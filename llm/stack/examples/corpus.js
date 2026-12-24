const train=['A1','B1','B1','C1'], test=['A2','C2']
const unique=[...new Set(train)]
const families=new Set(test.map(s=>s[0]))
console.log('精确去重',unique)
console.log('测试题源已出现',unique.filter(s=>families.has(s[0])))
console.log('按测试家族隔离后',unique.filter(s=>!families.has(s[0])))
