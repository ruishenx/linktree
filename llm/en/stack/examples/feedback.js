// Ideal one-dimensional simulation without device access. Gain is for numerical experiments only.
const closed = true;
const gain = 0.5; // Compare error sign and magnitude at 1, 1.5 and 2
const target = 70;
let x = 20;
for (let t=0; t<10; t++) {
  if (t === 3) x -= 12; // External disturbance
  const u = closed ? gain*(target-x) : (t===0 ? 50 : 0);
  x += u;
  console.log(t+1, "Position", x.toFixed(3), "Error", (target-x).toFixed(3));
}
