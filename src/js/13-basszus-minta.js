/* bevált cinfigurák négynegyedes lábdobhoz: galopp, utóütés-pár, egyenes tizenhatod, tört */
const HT = ['1011101110111011', '0011001100110011', '1111111111111111', '1101110111011101', '0010001100100011', '1010101110101011'];

/** drums5: Öt dobváltozat készítése a stílushoz. */
function drums5() {
  const Z = ST[S.style] || ST.pop,
    B = Z[13].map((x, i) =>
      /1/.test(x)
        ? x
        : i == 2 && /1/.test(Z[13][0])
          ? '1000100010001000'
          : ['1000000010000000', '0000000000001000', '0010001000100010', '0', '0'][i],
    ),
    four = B[0] == '1000100010001000',
    kits =
      SK5[S.style] ||
      {
        sj5: ['mel', 'deep', 't9'],
        sj1: ['ak', 't8', 'ak'],
        sj2: ['br', 'lf', 'ak'],
        sj3: ['ak', 'lf'],
        sj4: ['deep', 't9'],
        prog: ['deep', 'mel'],
        progd: ['deep'],
        progh: ['t9', 'deep'],
        melt: ['mel', 'mel', 'deep'],
        meltd: ['mel', 'ind'],
        meltc: ['mel', 'deep'],
        melh: ['deep', 'mel'],
        orgh: ['deep', 'br'],
        afro: ['deep', 'ak'],
        mind: ['mini', 'deep'],
        mint: ['mini', 'mel'],
        techno: ['ind', 't9', 'mel'],
        hypno: ['ind', 'mini'],
      }[S.style] ||
      (Z[15] ? ['t9', 't9', 't8'] : ['ak', 'ak', 't9']);
  const seen = new Set();
  return DN.map((n, v) => {
    for (let q = 0; ; q++) {
      let [k, s, h, cp, oh] = [0, 1, 2, 3, 4].map((i) => [...(B[i] || '').padEnd(16, '0')].map(Number));
      const ch = (p) => (Math.random() < p ? 1 : 0);
      if (v == 0) {
        k[pick([6, 7, 10, 11])] |= ch(0.7);
        h[pick([3, 7, 11, 15])] |= ch(0.5);
      }
      if (v == 1) {
        h = h.map((x, i) => (i % 4 == 0 || (i % 4 == 2 && ch(0.4)) ? 1 : 0));
        if (!four) k = k.map((x, i) => (i == 0 || i == 8 ? x : x & ch(0.4)));
        s = s.map((x, i) => x & (i > 7 || ch(0.6)));
      }
      if (v == 2) {
        h = four ? [...pick(HT)].map(Number) : h.map((x, i) => (i % 2 ? ch(0.55) : 1));
        k[pick([3, 6, 11, 14])] = 1;
        s[pick([7, 9, 15])] |= ch(0.5);
      }
      if (v == 3) {
        if (!four) k = k.map((x, i) => (i == 0 ? 1 : i == 8 ? ch(0.3) : 0));
        [3, 6, 10, 11, 14]
          .sort(() => Math.random() - 0.5)
          .slice(0, 2 + rnd(2))
          .forEach((i) => (k[i] = 1));
        h = h.map((x, i) => (i % 4 == 2 ? 1 : x & ch(0.7)));
      }
      if (v == 4) {
        s[14] = 1;
        s[pick([13, 15])] = 1;
        s[10] |= ch(0.4);
        k[pick([2, 7, 10])] = 1;
        h =
          four && rnd(3)
            ? [...pick(HT)].map((x, i) => (i > 13 ? ch(0.5) : +x))
            : h.map((x, i) => (i > 11 ? ch(0.5) : x | (i % 2 ? 0 : 1)));
      }
      if (B.length > 3) {
        if (v == 1 && ch(0.5)) oh = oh.map(() => 0);
        if (v == 2) oh = oh.map((x, i) => (i % 4 == 2 ? 1 : x));
        if (v == 3) cp[pick([3, 7, 11, 15])] |= ch(0.7);
        if (v == 4) oh = oh.map((x, i) => (i % 4 == 2 ? 1 : x));
        if (v != 2 && v != 4) h = h.map((x, i) => (oh[i] ? 0 : x));
      }
      if (!k.some(Boolean)) k[0] = 1;
      const b = [k, s, h, cp, oh].map((x) => x.join('')),
        key = b.join();
      if (q < 30 && seen.has(key)) continue;
      seen.add(key);
      return { b, kit: pick(kits) };
    }
  });
}
const FC = {},
  /** folder: Hajtogató torzítás görbéje a basszushoz. */
  folder = (n) =>
    FC[n] ||
    (FC[n] = Float32Array.from({ length: 2049 }, (_, i) => {
      const x = i / 1024 - 1;
      return Math.sin(x * (1.57 + (n / 100) * 9)) * (1 - n / 400);
    }));

/** bnote: A basszusgép hangmagassága egy lépésben. */
const bnote = (b, x) => {
  const d = S.chords[b],
    q = pcs(d),
    R = 36 + q[0],
    up = (z) => R + ((z - q[0] + 12) % 12);
  return [R, up(q[1]), up(q[2]), up(snp((S.key + par()[(d + 6) % 7]) % 12)), R + 12][+x] + 12 * S.bg.p.oct;
};
/* a j. tizenhatod basszushangja: magasság, előző, hossz lépésben, hangsúly */

/** bstep: A basszusgép egy lépése: hang, hossz, hangsúly, csúszás. */
function bstep(j) {
  const B = S.bs,
    T = S.bars * 16,
    x = B.n[j % 16];
  if (x == '.') return null;
  let e = 1;
  while (e < 16 && B.n[(j + e) % 16] == '.') e++;
  e = Math.min(e, T - j);
  let pr = null;
  if (B.g[j % 16] == '1')
    for (let q = 1; q <= 16; q++) {
      const z = (j - q + T) % T;
      if (B.n[z % 16] != '.') {
        pr = bnote(z >> 4, B.n[z % 16]);
        break;
      }
    }
  const next = (j + e) % 16,
    leg = B.g[next] == '1' && B.n[next] != '.';
  return { m: bnote(j >> 4, x), pr, e: leg ? e : (e * S.bg.p.len) / 100, acc: B.a[j % 16] == '1' };
}

/** bvoice: A basszusgép egy hangjának megszólaltatása. */
function bvoice(c, out, q, t) {
  const P = S.bg.p,
    K = S.bg.ch,
    f = 440 * 2 ** ((q.m - 69) / 12),
    d = Math.max(0.05, (q.e * st()) / 2),
    v = 0.42 * BVOL[K] * (q.acc ? 1.25 : 0.85),
    src = [];
  const X = c.createGain(),
    F = c.createBiquadFilter(),
    F2 = c.createBiquadFilter(),
    g = c.createGain(),
    W = c.createGain(),
    tc = 0.02 + (P.dec / 100) ** 2 * 0.6,
    end = t + d + 0.12,
    ac1 = q.acc ? 1.3 : 1;
  for (const z of [F, F2]) {
    z.type = 'lowpass';
    z.frequency.value = Math.min(16000, 45 * 2 ** ((P.cut / 100) * 8));
    z.detune.setValueAtTime(P.env * 52 * ac1, t);
    z.detune.setTargetAtTime(0, t, tc);
  }
  F.Q.value = (P.res / 5) * ac1;
  F2.Q.value = 0;
  X.connect(F);
  F.connect(F2);
  let z = F2;
  if (P.fold) {
    const s = c.createWaveShaper();
    s.curve = folder(P.fold);
    if (!EC(c)) s.oversample = '2x';
    z.connect(s);
    z = s;
  }
  if (P.drv) {
    const s = c.createWaveShaper();
    s.curve = drive(P.drv);
    if (!EC(c)) s.oversample = '2x';
    z.connect(s);
    z = s;
  }
  z.connect(W);
  W.connect(g);
  g.connect(out);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.004);
  const dy = K == 'b808' || K == 'gumi' || K == 'fm';
  if (dy) {
    const k = 0.12 + tc * 1.4;
    g.gain.setTargetAtTime(0, t + 0.004, k);
    g.gain.setValueAtTime(v * Math.exp(-(d - 0.004) / k), t + d);
  } else g.gain.setValueAtTime(v, t + d);
  g.gain.setTargetAtTime(0, t + d, 0.018);
  const O = (ty, fr, det, to, lv) => {
    const o = c.createOscillator(),
      a = c.createGain();
    o.type = ty;
    a.gain.value = lv;
    o.detune.value = det;
    if (q.pr != null) {
      const r0 = 2 ** ((q.pr - q.m) / 12);
      o.frequency.setValueAtTime(fr * r0, t);
      o.frequency.exponentialRampToValueAtTime(fr, t + Math.min(d, 0.025 + (P.gl / 100) * 0.25));
    } else if (K == 'b808') {
      o.frequency.setValueAtTime(fr * 3.2, t);
      o.frequency.exponentialRampToValueAtTime(fr, t + 0.05);
    } else o.frequency.value = fr;
    o.connect(a);
    if (to) a.connect(to);
    src.push(o);
    return [o, a];
  };
  const L = c.createOscillator(),
    M = (k, to) => {
      const a = c.createGain();
      a.gain.value = k;
      L.connect(a);
      a.connect(to);
    };
  L.frequency.value = lfoHz(S.bg.rate);
  src.push(L);
  if (P.mov && K != 'growl') {
    M(P.mov * 26, F.detune);
    M(P.mov * 26, F2.detune);
  }
  if (K == 'acid') O('sawtooth', f, 0, X, 0.55);
  if (K == 'b808') O('sine', f, 0, X, 0.9);
  if (K == 'reese') [-22, 0, 19].forEach((x, i) => O('sawtooth', f * (i == 1 ? 0.5 : 1), x + P.mov * 0.15 * (i - 1), X, 0.3));
  if (K == 'gumi') {
    O('triangle', f, 0, X, 0.6);
    O('square', f, 5, X, 0.22);
  }
  if (K == 'roll') {
    O('sawtooth', f, -5, X, 0.42);
    O('sawtooth', f * 2, 6, X, 0.16);
    O('square', f, 3, X, 0.16);
  }
  if (K == 'fold') {
    O('triangle', f, 0, X, 0.6);
    O('sine', f * 2, 3, X, 0.25);
  }
  if (K == 'fm') {
    const [o] = O('sine', f, 0, X, 0.7),
      [, a] = O('sine', f * 2, 0, null, 0),
      i = f * (1 + P.mov / 14) * ac1;
    a.gain.setValueAtTime(i * 2, t);
    a.gain.setTargetAtTime(i * 0.5, t, tc);
    a.connect(o.frequency);
    if (P.mov) M((f * P.mov) / 40, a.gain);
  }
  if (K == 'growl') {
    const Y = c.createGain();
    O('sawtooth', f, -6, Y, 0.4);
    O('square', f, 6, Y, 0.25);
    [
      [480, 1500, 1],
      [1300, 1700, 0.7],
    ].forEach(([fq, sw, lv]) => {
      const b = c.createBiquadFilter(),
        a = c.createGain();
      b.type = 'bandpass';
      b.Q.value = 4;
      b.frequency.value = fq;
      a.gain.value = lv * 1.6;
      M(((P.mov * sw) / 100) * 1.2, b.detune);
      Y.connect(b);
      b.connect(a);
      a.connect(X);
    });
    const a = c.createGain();
    a.gain.value = 0.25;
    Y.connect(a);
    a.connect(X);
  }
  if (P.sub) O('sine', K == 'roll' && f > 74 ? f / 2 : f, 0, g, P.sub / 130);
  for (const o of src) {
    o.start(t);
    o.stop(end);
  }
  L.onended = () => g.disconnect();
}
