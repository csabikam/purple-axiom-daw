const DC = {},
  /** drive: Torzítási görbe a megadott erősséghez. */
  drive = (n) =>
    DC[n] ||
    (DC[n] = Float32Array.from({ length: 1025 }, (_, i) => {
      const x = i / 512 - 1,
        k = 1 + (n * n) / 250;
      return (Math.tanh(x * k) / Math.tanh(k)) * (1 - n / 150);
    }));

/** lfoHz: Az LFO sebessége a tempóhoz kötve. */
const lfoHz = (r) =>
  S.bpm / 60 / ({ '4/1': 16, '2/1': 8, '1/1': 4, '1/2': 2, '1/4': 1, '1/8': 0.5, '1/8T': 1 / 3, '1/16': 0.25 }[r] || 1);

/** patch: Egy sáv szintihangjának beállításai. */
const patch = (t) => (t == S.et ? S.sy : S.sys[t] || SY0),
  /** inUse: Saját szintihangot használ-e a sáv. */
  inUse = (t) => (t == 'mel' ? S.inst == 'my' : t[0] == 'x' ? S.xi[t] == 'my' : t == 'acc' ? S.uacc : S.ubass && !S.bg.on);

/** synth: A hullámtáblás szintetizátor egy hangja. */
function synth(c, out, m, t, d, v, Y = S.sy, cap = 5) {
  v *= Y.vol || 1;
  if (EC(c)) cap = cap < 3 ? 1 : 2;
  const f0 = 440 * 2 ** ((m - 69) / 12),
    sum = c.createGain(),
    F = c.createBiquadFilter(),
    sh = c.createWaveShaper(),
    g = c.createGain(),
    tr = c.createGain(),
    src = [];
  const a = 0.003 + (Y.a / 100) ** 2 * 1.5,
    dk = 0.03 + (Y.d / 100) ** 2 * 1.6,
    sl = Y.s / 100,
    rl = 0.02 + (Y.r / 100) ** 2 * 1.6,
    end = t + d + rl * 1.6 + 0.05;
  F.type = Y.ft;
  F.frequency.value = Math.min(17000, 40 * 2 ** ((Y.fc / 100) * 8.7) * velB);
  F.Q.value = Y.ft == 'bandpass' ? 0.5 + Y.fr / 12 : Y.fr / 4.5;
  F.detune.setValueAtTime(Y.fe * 48, t);
  F.detune.setTargetAtTime(0, t, 0.02 + (Y.fd / 100) ** 2 * 0.8);
  let F0 = sum;
  if (Y.q24) {
    const F1 = c.createBiquadFilter();
    F1.type = 'lowpass';
    F1.frequency.value = F.frequency.value;
    F1.Q.value = -1;
    F1.detune.setValueAtTime(Y.fe * 48, t);
    F1.detune.setTargetAtTime(0, t, 0.02 + (Y.fd / 100) ** 2 * 0.8);
    sum.connect(F1);
    F0 = F1;
  }
  F0.connect(F);
  if (Y.drv) {
    sh.curve = drive(Y.drv);
    if (!EC(c)) sh.oversample = '2x';
    F.connect(sh);
    sh.connect(g);
  } else F.connect(g);
  g.connect(tr);
  tr.connect(out);
  /* a hullámok kicsit a hang előtt indulnak, addig némának kell lennie, különben kattan */
  g.gain.value = 0;
  g.gain.setValueAtTime(0, t);
  if (d <= a) g.gain.linearRampToValueAtTime((v * d) / a, t + d);
  else {
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.setTargetAtTime(v * sl, t + a, dk / 2);
    g.gain.setValueAtTime(v * (sl + (1 - sl) * Math.exp(-(d - a) / (dk / 2))), t + d);
  }
  g.gain.setTargetAtTime(0, t + d, rl / 3);
  let L = null;
  const mod = (k, to) => {
    const x = c.createGain();
    x.gain.value = k;
    L.connect(x);
    x.connect(to);
  };
  if (Y.ld) {
    L = c.createOscillator();
    L.type = Y.ls;
    L.frequency.value = lfoHz(Y.lr);
    src.push(L);
    if (Y.lt == 'fc') mod(Y.ld * 36, F.detune);
    if (Y.lt == 'vol') {
      tr.gain.value = 1 - Y.ld / 200;
      mod(Y.ld / 200, tr.gain);
    }
  }
  const osc = (w, f, det, to, lv) => {
    const o = c.createOscillator(),
      q = c.createGain();
    if (w) o.setPeriodicWave(w);
    o.frequency.value = f;
    o.detune.value = det;
    q.gain.value = lv;
    o.connect(q);
    q.connect(to);
    src.push(o);
    if (L && Y.lt == 'pit') mod(Y.ld * 2, o.detune);
    return q.gain;
  };
  for (const i of [1, 2]) {
    const lv = Y['l' + i] / 100,
      U = Math.min(cap, Y['u' + i]);
    if (!lv) continue;
    const f = f0 * 2 ** Y['o' + i];
    for (let k = 0; k < U; k++) {
      const x = U > 1 ? (k / (U - 1)) * 2 - 1 : 0,
        P = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
      if (P.pan) P.pan.value = x * 0.8;
      P.connect(sum);
      const G = (0.6 * lv) / Math.sqrt(U),
        dt = x * Y['d' + i] * 0.5 + (i == 2 ? 3 : 0) + (Y.dr ? (Math.random() - 0.5) * 7 : 0),
        p = Y['p' + i];
      if (L && Y.lt == 'wt') {
        const w = Y.ld / 2,
          A = osc(wave(c, Y['t' + i], Math.max(0, p - w)), f, dt, P, G / 2),
          B = osc(wave(c, Y['t' + i], Math.min(100, p + w)), f, dt, P, G / 2);
        mod(-G / 2, A);
        mod(G / 2, B);
      } else osc(wave(c, Y['t' + i], p), f, dt, P, G);
    }
  }
  if (Y.sub) osc(null, f0 / 2, 0, sum, Y.sub / 130);
  if (Y.noi) {
    const n = c.createBufferSource(),
      q = c.createGain();
    n.buffer = noise(c);
    n.loop = true;
    q.gain.value = Y.noi / 250;
    n.connect(q);
    q.connect(sum);
    src.push(n);
  }
  for (const o of src) {
    o.start(o == L || !o.detune ? t : Math.max(0, t - Math.random() * 0.012));
    o.stop(end);
  }
  if (src[0]) src[0].onended = () => tr.disconnect();
}
/* lábdob: honnan, hová Hz, hossz, erő | pergő: szűrő, hossz, erő, test Hz | cin: szűrő, hossz, erő */
const DN = ['Alap', 'Laza', 'Pörgős', 'Szinkópás', 'Telt'],
  SK5 = {
    trap: ['t8', 't8', 't9'],
    lofi: ['lf', 'lf', 'br'],
    jazz: ['br', 'br', 'ak'],
    blues: ['ak', 'br'],
    klassz: ['br'],
    altato: ['br'],
    nep: ['ak', 'br'],
    film: ['t8', 'ak'],
    ukg: ['t9', 'ak'],
    brk2: ['ak', 't9'],
    disco: ['t9', 'ak'],
    minim: ['mini'],
    wave: ['t8', 't9'],
    chip: ['bit', 'bit', 't9'],
    pop: ['ak', 't9', 't8'],
    reggae: ['ak', 'lf'],
  };
