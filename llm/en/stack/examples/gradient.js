// Binary choice. x is fixed and w is the only trainable weight.
const x = 2, y = 1, lr = 0.25;
let w = 0, m = 0, v = 0;
const beta1 = 0.9, beta2 = 0.999;
const adam = true; // Set to false to compare ordinary gradient descent

function loss(w) {
  const z = x * w;
  // Compute binary cross-entropy from the logit directly to avoid log(0) after rounding.
  return Math.max(0, z) - y * z + Math.log1p(Math.exp(-Math.abs(z)));
}
for (let t=1; t<=6; t++) {
  const p = 1 / (1 + Math.exp(-x * w));
  const g = (p - y) * x;
  const h = 1e-5;
  const numerical = (loss(w + h) - loss(w - h)) / (2 * h);
  if (Math.abs(g - numerical) > 1e-7) throw Error('Recheck the derivative');
  m = beta1 * m + (1-beta1) * g;
  v = beta2 * v + (1-beta2) * g * g;
  const mHat = m / (1 - beta1 ** t);
  const vHat = v / (1 - beta2 ** t);
  const direction = adam ? mHat / (Math.sqrt(vHat) + 1e-8) : g;
  w -= lr * direction;
  console.log('Step', t, 'Gradient before update', g.toFixed(4),
              'Weight after update', w.toFixed(4), 'New loss', loss(w).toFixed(4));
}
