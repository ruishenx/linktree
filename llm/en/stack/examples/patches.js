const x = [
  [1,0,0,1], [0,1,1,0],
  [0,1,0,0], [1,0,0,0]
];
const weights = [
  [0.25, 0.25, 0.25, 0.25], // Mean brightness
  [1, -1, -1, 1]            // Diagonal contrast
];
const dot = (a,b) => a.reduce((s,v,i) => s+v*b[i],0);
for (let r = 0; r < 4; r += 2) {
  for (let c = 0; c < 4; c += 2) {
    const block = [x[r][c],x[r][c+1],x[r+1][c],x[r+1][c+1]];
    const z = weights.map(row => dot(row,block));
    console.log("Top left", r, c, "Pixels", block, "Projection", z);
  }
}
