// One symbol per character. 小 little, 爱吃 likes to eat, 。 full stop.
// Pairs: 猫 cat / 鱼 fish, 狗 dog / 肉 meat, 兔 rabbit / 草 grass, 鸡 chicken / 米 rice.
// MiniGPT, one layer and one head over characters. Run node minigpt.js with no dependencies.
// Swap only 鱼 (fish) and 肉 (meat) in the first two sentences. Keep all lengths unchanged.
(() => {
  'use strict';
  const corpus = ['小猫爱吃鱼。', '小狗爱吃肉。', '小兔爱吃草。', '小鸡爱吃米。'];
  const start = '▸';
  // Fixed vocabulary order preserves IDs and initial weights when labels are swapped.
  const vocab = [start, ...'小猫爱吃', ...'鱼。狗肉兔草鸡米'];
  const T = 6, D = 12, H = 24, C = vocab.length;

  // Vectors are arrays. Store matrices by row. Each W row generates one output component.
  const rows = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  const zeros = n => Array(n).fill(0);
  const dot = (x, y) => x.reduce((s, v, i) => s + v * y[i], 0);
  const add = (x, y) => x.map((v, i) => v + y[i]);
  function accumulate(dst, src, a = 1) {
    for (let i = 0; i < dst.length; i++) dst[i] += a * src[i];
  }
  function softmax(logits) {
    const peak = Math.max(...logits);
    const exps = logits.map(v => Math.exp(v - peak));
    const sum = exps.reduce((s, v) => s + v, 0);
    return exps.map(v => v / sum);
  }
  function rms(x) {
    const scale = 1 / Math.sqrt(dot(x, x) / x.length + 1e-5);
    return x.map(v => v * scale);
  }
  function rmsBack(x, dy) {
    const scale = 1 / Math.sqrt(dot(x, x) / x.length + 1e-5);
    const y = rms(x), correction = dot(dy, y) / x.length;
    return dy.map((v, i) => scale * (v - y[i] * correction));
  }
  function encode(text) {
    return [...text].map(ch => {
      const id = vocab.indexOf(ch);
      if (id < 0) throw new Error('Character outside vocabulary ' + ch);
      return id;
    });
  }

  function create(seed = 42, texts = corpus) {
    // Reproducible pseudorandom initialization. Adjust learning rate and network width here.
    const lr = 0.025;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const shapes = {
      token: [C, D], pos: [T, D], Q: [D, D], K: [D, D],
      V: [D, D], O: [D, D], up: [H, D], down: [D, H], head: [C, D]
    };
    const keys = Object.keys(shapes);
    function bank(init) {
      const out = {};
      for (const k of keys) {
        const [n, m] = shapes[k];
        out[k] = rows(n, () => rows(m, () => init(m)));
      }
      return out;
    }
    const W = bank(m => (2 * random() - 1) / Math.sqrt(m));
    const G = bank(() => 0), M = bank(() => 0), V2 = bank(() => 0);
    const count = Object.values(shapes).reduce((n, [r, c]) => n + r * c, 0);
    let steps = 0;
    function linear(k, x) { return W[k].map(row => dot(row, x)); }
    function linearBack(k, x, dy) {
      const dx = zeros(x.length);
      for (let i = 0; i < dy.length; i++) {
        accumulate(G[k][i], x, dy[i]);   // dW += dy · xᵀ
        accumulate(dx, W[k][i], dy[i]);  // dx  = Wᵀ · dy
      }
      return dx;
    }

    // 1. Predict the next symbol at all positions in parallel. Use hide only for inference experiments.
    function forward(ids, hide = -1) {
      if (!ids.length || ids.length > T) throw new Error('Provide 1 to 6 symbols');
      if (hide === 0) throw new Error('The first position must have a visible key');
      const X = ids.map((id, i) => add(W.token[id], W.pos[i]));
      const N = X.map(rms);
      const Q = N.map(n => linear('Q', n));
      const K = N.map(n => linear('K', n));
      const V = N.map(n => linear('V', n));
      const seq = ids.map((_, t) => {
        // Keys with j > t never enter the array. Mask before softmax.
        const scores = rows(t + 1, j =>
          j === hide ? -Infinity : dot(Q[t], K[j]) / Math.sqrt(D));
        const A = softmax(scores);
        const mix = zeros(D);
        for (let j = 0; j <= t; j++) accumulate(mix, V[j], A[j]);
        const R = add(X[t], linear('O', mix));  // First residual
        const S = rms(R);
        const F = linear('up', S).map(v => Math.max(0, v));
        const Y = add(R, linear('down', F));    // Second residual
        const Z = rms(Y);
        const p = softmax(linear('head', Z));
        return { A, mix, R, S, F, Y, Z, p };
      });
      return { ids, X, N, Q, K, V, seq };
    }

    // 2. Differentiate in reverse order. Sum gradients to shared K and V from every query before passing them to inputs.
    function backward(cache, targets, weight) {
      const { ids, X, N, Q, K, V, seq } = cache;
      const blank = () => rows(ids.length, () => zeros(D));
      const dQ = blank(), dK = blank(), dV = blank(), dX = blank();
      seq.forEach(({ A, mix, R, S, F, Y, Z, p }, t) => {
        const dLogits = p.map((v, i) => weight * (v - Number(i === targets[t])));
        const dY = rmsBack(Y, linearBack('head', Z, dLogits));
        const dF = linearBack('down', F, dY);
        const dS = linearBack('up', S, dF.map((v, i) => F[i] > 0 ? v : 0));
        const dR = add(dY, rmsBack(R, dS));
        accumulate(dX[t], dR);                 // R = X + O · mix
        const dMix = linearBack('O', mix, dR);
        const dA = A.map((_, j) => dot(dMix, V[j]));
        const mean = dot(A, dA);
        for (let j = 0; j <= t; j++) {
          const dDot = A[j] * (dA[j] - mean) / Math.sqrt(D);
          accumulate(dV[j], dMix, A[j]);
          accumulate(dQ[t], K[j], dDot);
          accumulate(dK[j], Q[t], dDot);
        }
      });
      ids.forEach((id, i) => {
        const dN = linearBack('Q', N[i], dQ[i]);
        accumulate(dN, linearBack('K', N[i], dK[i]));
        accumulate(dN, linearBack('V', N[i], dV[i]));
        accumulate(dX[i], rmsBack(X[i], dN));
        accumulate(G.token[id], dX[i]);        // Sum repeated characters across positions and examples
        accumulate(G.pos[i], dX[i]);
      });
    }

    // 3. Batch four sentences. Target the next character with weight 1/24 per target.
    const batch = texts.map(text => {
      const y = encode(text);
      if (y.length !== T) throw new Error('Each training example needs six characters');
      return { x: encode(start + text).slice(0, -1), y };
    });
    function loss(grad = false) {
      if (grad) for (const k of keys) for (const row of G[k]) row.fill(0);
      const weight = 1 / (batch.length * T);
      let value = 0;
      for (const { x, y } of batch) {
        const cache = forward(x);
        cache.seq.forEach((r, t) => { value -= weight * Math.log(r.p[y[t]]); });
        if (grad) backward(cache, y, weight);
      }
      return value;
    }

    // 4. Adam. Call loss() after the update for the new loss.
    function step() {
      const previous = loss(true);
      steps++;
      const a = 0.9, b = 0.999, c1 = 1 - a ** steps, c2 = 1 - b ** steps;
      for (const k of keys) {
        W[k].forEach((row, i) => {
          for (let j = 0; j < row.length; j++) {
            const g = G[k][i][j];
            const m = M[k][i][j] = a * M[k][i][j] + (1 - a) * g;
            const v = V2[k][i][j] = b * V2[k][i][j] + (1 - b) * g * g;
            row[j] -= lr * (m / c1) / (Math.sqrt(v / c2) + 1e-8);
          }
        });
      }
      return previous;
    }

    // 5. Take the last distribution and append its likeliest character to the prefix.
    function predict(prefix, hide = -1) {
      const { seq } = forward(encode(start + prefix), hide);
      const { p, A } = seq.at(-1);
      return { p, A, next: vocab[p.indexOf(Math.max(...p))], seq };
    }
    function generate(prefix, hide = -1) {
      let text = prefix;
      while ([...text].length < T && !text.endsWith('。')) {
        const { next } = predict(text, hide);
        if (next === start) break;
        text += next;
      }
      return text;
    }
    return { W, G, count, forward, loss, step, predict, generate, get steps() { return steps; } };
  }

  globalThis.MiniGPT = { create, vocab, corpus, encode, start, T, D, H, C };
  // Charts and standalone cells share this model. Run this example only in Node or a Worker.
  if (typeof document === 'undefined') {
    const net = create(42);
    console.log('Trainable parameters', net.count, 'Initial loss', net.loss().toFixed(5));
    for (let t = 1; t <= 80; t++) {
      net.step();
      if ([1, 10, 20, 40, 80].includes(t)) console.log('Step', t, 'Loss', net.loss().toFixed(5));
    }
    for (const animal of ['猫', '狗', '兔', '鸡']) {
      const prefix = '小' + animal + '爱吃';
      console.log(net.generate(prefix), 'With animal masked', net.predict(prefix, 2).next);
    }
  }
})();
