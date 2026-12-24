// One character per token. 看 read, 甲 A, 乙 B, 缺 blank, 零 zero, 有 present.
// Actions and outcomes: 标 mark, 略 skip, 成 success, 变 changed, 停 stop.
// Learn proposals from demonstration traces using the same architecture as minigpt.js with a different corpus and vocabulary.
// Start with the training data and final session function. Then explore the model between them.
// Run node policy.js in Node. All operations affect only the local objects below.
(() => {
  'use strict';
  const start='▸', vocab=[start,...'看甲乙缺零有标略成变停'];
  const corpus=[];
  const teacher=state=>state==='缺'?'标':'略';
  for(const row of '甲乙')for(const state of '缺零有')for(const reply of '成变'){
    corpus.push('看'+row+state+teacher(state)+reply+(reply==='成'?'停':'看'));
  }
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

    // 3. Batch all examples, predict the next symbol and average over positions.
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


  function session(net,row='甲',value='缺'){
    let version=1, marked=false, snapshot, log='', status='Ready', rounds=0;
    function read(){
      if(rounds>=3 || status!=='Ready')return;
      rounds++;
      snapshot={version,value};
      log='看'+row+value;
      status='Awaiting proposal';
    }
    function propose(){
      if(status!=='Awaiting proposal')return;
      const a=net.predict(log).next;
      log+=a;
      // Models only propose. An independent, exact rule checks each candidate.
      status= a===teacher(snapshot.value)?'Awaiting check':'Invalid proposal blocked';
    }
    function change(){
      if(status!=='Awaiting check')return;
      value=value==='缺'?'零':'缺';
      version++;
    }
    function apply(){
      if(status!=='Awaiting check')return;
      if(version!==snapshot.version)log+='变';
      else {
        if(log.at(-1)==='标'&&value==='缺'){marked=true;version++}
        log+='成';
      }
      status='Awaiting receipt';
    }
    function decide(){
      if(status!=='Awaiting receipt')return;
      const next=net.predict(log).next, reply=log.at(-1);
      log+=next;
      if(next==='看'&&reply==='变') status=rounds<3?'Ready':'Budget exhausted';
      else if(next==='停'&&reply==='成'&&marked===(value==='缺'))status='Verified';
      else status='Receipt mismatch. Request human review.';
    }
    return {read,propose,change,apply,decide,
      inspect:()=>({row,value,version,log,marked,status,rounds})};
  }
  globalThis.PolicyDemo={create,session,corpus,vocab};
  if(typeof document==='undefined'){
    const net=create(42);
    for(let i=0;i<60;i++)net.step();
    const test=session(net,'甲','缺');
    for(let i=0;i<3;i++){
      test.read();test.propose();
      if(i===0)test.change(); // Comment this out to test an unchanged spreadsheet
      test.apply();test.decide();
      const r=test.inspect();
      console.log(r);
      if(r.status!=='Ready')break;
    }
  }
})();
