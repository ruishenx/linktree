// One position. Four candidates in order are fish, meat, grass and rice. Use natural log loss.
function crossEntropy(logits, target) {
  const high = Math.max(...logits);
  const shifted = logits.map(z => z - high);
  const denom = shifted.reduce((sum, z) => sum + Math.exp(z), 0);
  return Math.log(denom) - shifted[target];
}
function mean(logits, answers) {
  return answers.reduce((sum, y) => sum + crossEntropy(logits, y), 0) / answers.length;
}

const p = 0.70; // Try 0.25 or 0.99
const probs = [p, (1-p)/3, (1-p)/3, (1-p)/3];
const logits = probs.map(Math.log);
console.log('Fish is correct', crossEntropy(logits, 0).toFixed(4));
console.log('Identical input with four equally frequent answers', mean(logits, [0,1,2,3]).toFixed(4));

// Adding 1000 to every score preserves probabilities. Direct exp(1000) overflows.
console.log('After common shift', crossEntropy(logits.map(z => z + 1000), 0).toFixed(4));
