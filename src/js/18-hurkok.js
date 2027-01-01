/* előre kiszámolt hurkok: a háttérben, teljes minőségben készülnek, lejátszáskor már csak a kész hang szól */
let LP = new Map(),
  keyM = {},
  busy = false,
  pumpT = 0;
const liveT = {},
  /** isLive: Élőben szóljon-e a sáv, mert épp most állítottak rajta. */
  isLive = (t) => (rec && t == S.nt) || (liveT[t] || 0) > performance.now(),
  /** touch: Megjelöli, hogy egy sáv hangján állítottak. */
  touch = (t) => {
    liveT[t] = performance.now() + 2500;
  };

/** lkey: Kulcs a sáv hurkához: ha bármi változik, új hurok kell. */
function lkey(k) {
  const id = k.p + '|' + k.t;
  if (keyM[id]) return keyM[id];
  return (keyM[id] = inPart(k.p, () => {
    const T = k.t,
      A = [T, S.bpm, S.swing, (S.l2 || {})[T] || 0];
    if (layOf(T))
      A.push(
        layOf(T).E,
        layOf(T).L,
        S.key,
        S.scale,
        S.kit,
        S.kk,
        S.tk || 0,
        S.smp,
        S.pk,
        Object.keys(SMP).length,
        layOf(T).k == 'drum' ? [S.bg, S.ubass ? patch('bass') : 0] : instOf(T) == 'my' ? patch(T) : instOf(T),
      );
    else if (isPc(T)) A.push(S.pb, S.pk, S.key, S.lz || 0);
    else if (T == 'drum') A.push(S.beat, S.kk, S.ca, S.lz || 0, S.kit, S.tk ? S.key : -1, S.smp, Object.keys(SMP).length);
    else {
      A.push(S.bars, S.key, S.scale, S.strict, S.chords);
      if (T == 'acc') A.push(S.ap, S.cx, S.uacc ? patch('acc') : S.ainst, smpOf(S.ainst) ? 1 : 0);
      else if (T == 'bass') A.push(S.bg.on ? [S.bg, S.bs] : [S.bp, S.bq, S.ubass ? patch('bass') : 0]);
      else
        A.push(
          notesOf(T).map((x) => [x.s, x.r, x.l, x.v]),
          octOf(T),
          instOf(T) == 'my' ? patch(T) : instOf(T),
          smpOf(instOf(T)) ? 1 : 0,
          T == 'mel' ? [S.atk, S.gate, S.bri] : 0,
        );
    }
    return JSON.stringify(A);
  }));
}

/** loopOf: A sáv kész hurka, ha már kiszámolta. */
const loopOf = (k) => {
  const K = lkey(k),
    L = LP.get(K);
  if (L) {
    LP.delete(K);
    LP.set(K, L);
  }
  return L;
};

/** makeLoop: Egy sáv hurkának kiszámolása a háttérben, ettől nem akad a telefon. */
async function makeLoop(k) {
  const q0 = riNeed(k.t);
  if (q0) await q0;
  const K = lkey(k);
  if (LP.has(K)) return;
  const T = k.t,
    n = layOf(T) ? layOf(T).L : T == 'drum' || isPc(T) ? 8 : PD(k.p).bars * 8,
    O = window.OfflineAudioContext || window.webkitOfflineAudioContext,
    sr = 44100,
    len = n * st(),
    N = Math.round(len * sr),
    tail = Math.min(len, 3.2),
    c = new O(2, Math.ceil((len + tail) * sr), sr),
    g = c.createGain();
  g.connect(c.destination);
  inPart(k.p, () => {
    const B = { T: { [T]: g }, duck() {}, wrap: len };
    for (let i = 0; i < n; i++) voiceStep(c, B, T, i, i * st(), 999, false);
  });
  const d = await c.startRendering(),
    b = new AudioBuffer({ length: N, numberOfChannels: 2, sampleRate: sr });
  for (let q = 0; q < 2; q++) {
    const x = d.getChannelData(q),
      y = b.getChannelData(q);
    y.set(x.subarray(0, N));
    for (let i = N; i < x.length; i++) y[i - N] += x[i];
  }
  LP.set(K, { b, n });
  while (LP.size > 26) LP.delete(LP.keys().next().value);
}

/** wantL: Mely hurkokra lesz hamarosan szükség. */
const wantL = (m, from) => {
  const s = new Set();
  return plOf(m)
    .filter((k) => k.t != 'fx' && !S.gone[k.t] && !vocOf(k.t))
    .map((k) => ({ k, d: k.s * 8 + k.l * 8 <= from ? 1e6 + k.s : Math.max(0, k.s * 8 - from) }))
    .sort((a, b) => a.d - b.d || (a.k.t == 'drum' ? -1 : 1))
    .map((x) => x.k)
    .filter((k) => {
      const K = lkey(k);
      if (s.has(K)) return false;
      s.add(K);
      return true;
    })
    .slice(0, 24);
};

/** pump: A háttérszámítás ütemezése. */
async function pump() {
  if (busy || performance.now() < pumpT) return;
  const k = wantL(S.mode, on ? pos : cur0 * 8).find((k) => !LP.has(lkey(k)) && !isLive(k.t));
  if (!k) return;
  busy = true;
  try {
    await makeLoop(k);
  } catch (e) {
    pumpT = performance.now() + 8e3;
  }
  busy = false;
}
setInterval(() => {
  if (on || performance.now() - (liveT.any || 0) < 2e4) pump();
}, 180);

/** partClips: Egy rész klipjei a dalszerkezethez. */
function partClips(id, s = 0) {
  const d = PD(id);
  if (!d) return [];
  const o = TR.filter((t) => (d.tr || {})[t[0]] !== false).map((t) => ({ t: t[0], p: id, s, l: d.bars, o: 0 }));
  if (d.fx) o.push({ t: 'fx', p: d.fx, s, l: d.fx == 'rise' ? d.bars : 1, o: 0 });
  return o;
}

/** clipsNow: A dal összes klipje. */
const clipsNow = () => {
  if (S.clips) return S.clips;
  let s = 0;
  const o = [];
  for (const id of S.seq)
    if (PD(id)) {
      o.push(...partClips(id, s));
      s += PD(id).bars;
    }
  return o;
};

/** plOf: Mit kell lejátszani: a dalt vagy a megnyitott mintát. */
const plOf = (m) => (m == 'song' && clipsNow().length ? clipsNow() : partClips(S.pid).map((k) => ({ ...k, nv: 1 }))),
  /** lenOf: A lejátszás hossza nyolcadban. */
  lenOf = (m) => (m == 'song' && clipsNow().length ? Math.max(...clipsNow().map((k) => k.s + k.l)) * 8 : S.bars * 8);
/* cintányér: fémes felhangok és zaj, hosszú lecsengéssel */
let CRB = null;
/** crash: Cintányér megszólaltatása. */
function crash(c, out, t, v) {
  if (!CRB) {
    const sr = 44100,
      n = (sr * 2.6) | 0;
    CRB = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: sr });
    for (let q = 0; q < 2; q++) {
      const o = CRB.getChannelData(q);
      let a = 0,
        b = 0,
        l = 0,
        sd = 57 + q * 1213,
        p = 0;
      const rn = () => {
          sd = (sd * 16807) % 2147483647;
          return sd / 1073741823.5 - 1;
        },
        F = [317, 523, 787, 1129, 1637, 2389].map((f) => f * (1 + q * 0.004) * 2.7),
        k = Math.exp((-6.283 * 3800) / sr);
      for (let i = 0; i < n; i++) {
        const s = i / sr;
        let m = 0;
        for (const f of F) m += (f * s) % 1 < 0.5 ? 1 : -1;
        const x = (m / 6) * 0.55 + rn() * 0.8;
        a = k * (a + x - b);
        b = x;
        l += (a - l) * (0.5 + 0.4 * Math.exp(-s / 0.25));
        o[i] = l * (0.55 * Math.exp(-s / 0.12) + 0.45 * Math.exp(-s / 0.75)) * Math.min(1, i / 20) * Math.min(1, (n - i) / 2000);
        p = Math.max(p, Math.abs(o[i]));
      }
      for (let i = 0; i < n; i++) o[i] /= p;
    }
  }
  const s = c.createBufferSource(),
    g = c.createGain();
  s.buffer = CRB;
  g.gain.value = v;
  s.connect(g);
  g.connect(out);
  s.start(t);
  s.onended = () => g.disconnect();
}

/** crashAll: Cintányér az új részek elejére. */
function crashAll(K, sec) {
  for (const x of sec.slice(1))
    if (!/Kiállás|Lebontás|Felép/.test(x.n) && !K.some((k) => k.t == 'fx' && k.s == x.s))
      K.push({ t: 'fx', p: 'crash', s: x.s, l: 1, o: 0 });
}

/** sweep: Zajból készült felfutás vagy lefutás. */
function sweep(c, out, t, d, f0, f1, v0, v1) {
  const s = c.createBufferSource(),
    f = c.createBiquadFilter(),
    a = c.createGain();
  s.buffer = noise(c);
  s.loop = true;
  f.type = 'bandpass';
  f.Q.value = 1.2;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + d);
  a.gain.setValueAtTime(v0, t);
  a.gain.exponentialRampToValueAtTime(v1, t + d);
  s.connect(f);
  f.connect(a);
  a.connect(out);
  s.start(t);
  s.stop(t + d);
}

/** rise: Átvezető effekt a csúcspont előtt. */
function rise(c, B, i, t, n) {
  const p = i / n,
    q = Math.min(1, (i + 8) / n);
  if (i % 8 == 0) sweep(c, B.T.drum, t, 8 * st(), 300 * 2 ** (p * 4.6), 300 * 2 ** (q * 4.6), 0.02 + 0.3 * p * p, 0.02 + 0.3 * q * q);
  /* gyorsuló pergő: negyedek, nyolcadok, tizenhatodok, a végén harminckettedek; közben nyílik a szűrő, emelkedik a hang; az utolsó negyed szünet */
  if (i >= n - 2) return;
  const m = p < 0.35 ? (i % 2 ? 0 : 1) : p < 0.65 ? 1 : p < 0.88 ? 2 : 4;
  if (!m) return;
  const f = c.createBiquadFilter();
  f.type = 'lowpass';
  f.Q.value = 0.6;
  f.frequency.value = 900 * 16 ** p;
  f.connect(B.T.drum);
  for (let q = 0; q < m; q++) {
    const x = (i + q / m) / n;
    hit(c, f, t + (q * st()) / m, 1, (0.35 + 1.15 * x * x) * (m == 4 && q % 2 ? 0.7 : 1) * (m > 1 && q % 2 ? 0.85 : 1), 1 + 0.5 * x * x);
  }
}
