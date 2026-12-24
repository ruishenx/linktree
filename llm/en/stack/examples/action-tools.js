const scores = [86, 0, null, 93] // B2 through B5
const request = {id: 7, name: "read_cell", cell: "B4"}
function run({id, name, cell}) {
  if (name !== "read_cell" || typeof cell !== "string" || !/^B[2-5]$/.test(cell))
    return {id, error: "Unsupported request"}
  return {id, value: scores[Number(cell.slice(1)) - 2]}
}
const reply = run(request)
console.log(JSON.stringify(reply))
console.log(reply.error ?? (reply.value === null ? "Blank" : "Score " + reply.value))
