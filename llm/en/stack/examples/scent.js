// Synthetic sensor readings. Scale real channels with different units using training data statistics.
const known = [[2,6],[7,2]];
const labels = ["A","B"];
const sample = [3,6];
const radius = 2;
for (const drift of [0,1,2,3]) {
  const [x, y] = sample;
  const observed = [x + drift, y];
  const distances = known.map(([a,b]) =>
    Math.hypot(observed[0]-a, observed[1]-b)
  );
  const min = Math.min(...distances);
  const unique = distances.filter(d => Math.abs(d-min) < 1e-9).length === 1;
  const answer = unique && min <= radius ? labels[distances.indexOf(min)] : "Reject";
  console.log(observed, distances.map(d=>+d.toFixed(2)), answer);
}
