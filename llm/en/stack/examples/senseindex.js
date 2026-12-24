// Vision scores in order of capture, interoperability, usable scale and coverage.
const rating = [5, 5, 5, 4];
const weight = [1, 1, 1, 1];  // Try changing the last weight to 3
if (rating.length !== 4 || weight.length !== 4 || rating.some(x => !Number.isInteger(x) || x < 0 || x > 5)) {
  throw Error('Enter four integers from 0 to 5');
}
const total = weight.reduce((s, w) => s + w, 0);
if (total <= 0 || weight.some(w => !Number.isFinite(w) || w < 0)) throw Error('Check weights');
const got = rating.reduce((s, x, i) => s + x * weight[i], 0);
console.log('With digital text at 100%, vision scores', (100 * got / (5 * total)).toFixed(1) + '%');
