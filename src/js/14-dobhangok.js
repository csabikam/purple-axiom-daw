/* dobhangok: egyszer számolja ki őket mintaként, rétegezve (csattanás, test, zaj), utána csak lejátssza */
const KN = {
  ak: 'Akusztikus készlet',
  t8: 'Mély elektronikus készlet',
  t9: 'Klubkészlet',
  lf: 'Poros lo-fi készlet',
  bit: '8 bites készlet',
  br: 'Lágy seprűs készlet',
  mel: 'Melodikus techno készlet',
  deep: 'Mély progresszív készlet',
  ind: 'Ipari techno készlet',
  mini: 'Minimal készlet',
};
/* lábdob: alap Hz, csúcs Hz, esés, hossz, csattanás, telítés | pergő: test Hz, zaj szűrő, hossz | taps: szín, hossz | cin: szűrő, hossz, fémesség | nyitott cin hossz */
const KD = {
  ak: [52, 210, 0.022, 0.26, 0.5, 1.4, 195, 1900, 0.17, 1500, 0.16, 6500, 0.05, 0.35, 0.26],
  t8: [44, 150, 0.045, 0.62, 0.18, 1.2, 180, 2300, 0.14, 1250, 0.2, 8000, 0.04, 0.8, 0.3],
  t9: [49, 260, 0.018, 0.36, 0.55, 2, 205, 1700, 0.18, 1550, 0.19, 7600, 0.05, 0.6, 0.28],
  lf: [55, 140, 0.03, 0.2, 0.2, 1.8, 170, 1200, 0.11, 1000, 0.12, 4200, 0.05, 0.3, 0.17],
  bit: [60, 420, 0.02, 0.14, 0.1, 5, 330, 3000, 0.08, 2200, 0.09, 9000, 0.025, 1, 0.12],
  br: [56, 120, 0.03, 0.18, 0.08, 1.1, 160, 2600, 0.2, 1900, 0.14, 6000, 0.08, 0.15, 0.24],
  mel: [47, 230, 0.02, 0.4, 0.32, 1.7, 190, 2100, 0.15, 1350, 0.22, 8200, 0.045, 0.7, 0.32],
  deep: [45, 190, 0.024, 0.44, 0.2, 1.4, 175, 2400, 0.14, 1200, 0.24, 8800, 0.04, 0.55, 0.34],
  ind: [48, 320, 0.016, 0.38, 0.7, 3.6, 215, 1300, 0.2, 1700, 0.17, 7000, 0.06, 0.9, 0.26],
  mini: [50, 240, 0.014, 0.25, 0.38, 1.3, 230, 2800, 0.08, 1800, 0.11, 9200, 0.028, 0.6, 0.2],
};
const DBUF = new Map(); /* lábdob-műhely: a készlet lábdobját módosítja; 50 az eredeti, S.kk nélkül minden marad */
const KK0 = { d: 50, l: 50, c: 50, f: 50 };

/** kickP: A lábdob számértékei a műhely tekerői alapján. */
function kickP(K) {
  const k = { ...KK0, ...S.kk },
    o = [...K];
  o[0] = K[0] * 2 ** (-(k.d - 50) / 95);
  o[1] = K[1] * 2 ** ((k.c - 50) / 160);
  o[2] = K[2] * 2 ** ((k.l - 50) / 110);
  o[3] = Math.max(0.09, Math.min(0.95, K[3] * 2 ** ((k.l - 50) / 42)));
  o[4] = Math.max(0, k.c < 50 ? (K[4] * k.c) / 50 : K[4] + ((k.c - 50) / 50) * 0.6);
  o[5] = Math.max(1.02, Math.min(9, K[5] * 2 ** ((k.f - 50) / 32)));
  return o;
}

/** drumBuf: Egy dobhang kiszámítása (lábdob, pergő, cin, taps). */
function drumBuf(kit, type, raw) {
  const kk = type == 0 && S.kk && !raw ? JSON.stringify(S.kk) : '',
    id = kit + type + kk;
  if (DBUF.has(id)) return DBUF.get(id);
  if (kk) {
    const o = [...DBUF.keys()].filter((x) => x.includes('{'));
    if (o.length > 12) DBUF.delete(o[0]);
  }
  const K0 = KD[kit] || KD.mel,
    K = kk ? kickP(K0) : K0,
    sr = 44100,
    T = 6.283185 / sr;
  let seed = 7 + type * 13 + kit.length * 31 + kit.charCodeAt(0);
  const rn = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 1073741823.5 - 1;
  };
  const L =
      type == 0
        ? K[3] * 1.5 + 0.06
        : type == 1
          ? K[8] * 2.4 + 0.05
          : type == 2
            ? K[12] * 5 + 0.02
            : type == 3
              ? K[10] * 2.6 + 0.05
              : K[14] * 2.6,
    n = Math.ceil(L * sr),
    o = new Float32Array(n);
  const bq = (ty, f, Q) => {
    const w = T * Math.min(f, 19000),
      s = Math.sin(w),
      c = Math.cos(w),
      a = s / 2 / Q,
      A = 1 + a;
    let b0, b1, b2;
    if (ty == 'h') {
      b0 = (1 + c) / 2;
      b1 = -(1 + c);
      b2 = b0;
    } else if (ty == 'l') {
      b0 = (1 - c) / 2;
      b1 = 1 - c;
      b2 = b0;
    } else {
      b0 = a;
      b1 = 0;
      b2 = -a;
    }
    let x1 = 0,
      x2 = 0,
      y1 = 0,
      y2 = 0;
    return (x) => {
      const y = (b0 * x + b1 * x1 + b2 * x2 + 2 * c * y1 - (1 - a) * y2) / A;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      return y;
    };
  };
  if (type == 0) {
    let ph = 0,
      p2 = 0;
    const cl = bq('h', 1800, 0.7),
      cb = bq('l', 7000, 0.7),
      tn = Math.tanh(K[5]);
    for (let i = 0; i < n; i++) {
      const t = i / sr,
        f = K[0] + (K[1] - K[0]) * Math.exp(-t / K[2]) + K[0] * 0.35 * Math.exp(-t / 0.09);
      ph += T * f;
      const e = t < 0.02 ? 1 : Math.exp(-(t - 0.02) / (K[3] * 0.42));
      let x = Math.sin(ph) * e * Math.min(1, i / 18);
      x = Math.tanh(x * K[5]) / tn;
      o[i] = x * 0.95 + K[4] * 0.55 * cb(cl(rn())) * Math.exp(-t / 0.0035) + K[4] * 0.18 * Math.sin(T * 1100 * i) * Math.exp(-t / 0.004);
    }
  } else if (type == 1) {
    const hp = bq('h', K[7] * 0.55, 0.7),
      bp = bq('b', K[7] * 1.5, 0.6),
      lp = bq('l', 9500, 0.7);
    let p = 0,
      p2 = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr,
        z = 1 + 0.9 * Math.exp(-t / 0.012);
      p += T * K[6] * z;
      p2 += T * K[6] * 1.72 * z;
      const w = rn(),
        nz = lp(hp(w) * 0.55 + bp(w) * 0.9);
      o[i] = Math.tanh(
        (Math.sin(p) * 0.6 + Math.sin(p2) * 0.3) * Math.exp(-t / (K[8] * 0.45)) + nz * Math.exp(-t / (K[8] * 0.55)) * 0.95,
      );
    }
  } else if (type == 3) {
    const b1 = bq('b', K[9], 1.1),
      b2 = bq('b', K[9] * 2.1, 0.8),
      lp = bq('l', 8500, 0.7),
      hs = [0, 0.0095, 0.0195, 0.031];
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      let e = 0;
      hs.forEach((s, q) => {
        if (t >= s) e = Math.max(e, q < 3 ? Math.exp(-(t - s) / 0.0042) * (0.75 + q * 0.08) : Math.exp(-(t - s) / (K[10] * 0.42)));
      });
      const w = rn();
      o[i] = lp(b1(w) * 1.5 + b2(w) * 0.8) * e;
    }
  } else {
    const F = [205.3, 304.4, 369.6, 522.7, 540, 800].map((f) => f * (kit == 'mini' ? 2.35 : 2.05)),
      P = F.map(() => Math.abs(rn())),
      h1 = bq('h', K[11], 0.8),
      h2 = bq('h', K[11] * 0.8, 0.7),
      lp = bq('l', 13500, 0.7),
      dc = type == 4 ? K[14] * 0.45 : K[12];
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      let m = 0;
      F.forEach((f, q) => {
        P[q] += f / sr;
        m += P[q] % 1 < 0.5 ? 1 : -1;
      });
      const x = (m / 6) * K[13] + rn() * (1.05 - K[13] * 0.7);
      o[i] =
        lp(h2(h1(x))) * Math.min(1, i / 12) * (type == 4 ? Math.exp(-t / dc) * (0.85 + 0.15 * Math.exp(-t / 0.01)) : Math.exp(-t / dc));
    }
  }
  let p = 0;
  for (const x of o) p = Math.max(p, Math.abs(x));
  for (let i = 0; i < n; i++) o[i] = (o[i] / p) * Math.min(1, (n - i) / 400);
  const b = new AudioBuffer({ length: n, numberOfChannels: 1, sampleRate: sr });
  b.copyToChannel(o, 0);
  DBUF.set(id, b);
  return b;
}
const DG = [0.84, 0.52, 0.25, 0.5, 0.24],
  DP2 = [0, 0, 0.12, -0.06, -0.14];
/* saját minták: {azonosító: {name, buf, root}} */
const SMP = {},
  GYC = {},
  /** gyS: Gyári dobhang elkészítése, amikor először kell. */
  gyS = (id) => {
    if (GYC[id]) return GYC[id];
    const p = id.split('_'),
      b = p[1] == 'p' ? percBuf(+p[2], +p[3]) : KD[p[1]] ? drumBuf(p[1], +p[2], 1) : null;
    return b ? (GYC[id] = { name: id, buf: b, g: 1, root: 60 }) : null;
  },
  /** smpOf: A sávhoz rendelt saját hangminta, ha van. */
  smpOf = (v) =>
    typeof v == 'string' && v.slice(0, 4) == 'smp_' ? SMP[v.slice(4)] || (v.slice(4, 7) == 'gy_' ? gyS(v.slice(4)) : null) : null;
/* a lábdob az alaphanghoz hangolódik */

/** KF: A lábdob hangolása a dal hangneméhez. */
const KF = () => {
  let z = 440 * 2 ** ((24 + (S.key % 12) - 69) / 12);
  while (z < 41) z *= 2;
  while (z > 62) z /= 2;
  return z < 41 ? z * 1.5 : z;
};

/** hit: Egy dobütés megszólaltatása. */
function hit(c, out, t, type, vg = 1, pr = 1) {
  const u = smpOf((S.smp || {})[type]),
    b = u ? u.buf : drumBuf(S.kit, type),
    s = c.createBufferSource(),
    g = c.createGain();
  s.buffer = b;
  s.playbackRate.value = u
    ? pr
    : type
      ? pr * (1 + (Math.random() - 0.5) * 0.025)
      : S.tk
        ? Math.max(0.88, Math.min(1.24, KF() / KD[S.kit in KD ? S.kit : 'mel'][0]))
        : 1;
  g.gain.value = vg * DG[type] * (u ? u.g : 1) * (type == 2 ? 0.8 + Math.random() * 0.28 : 1);
  s.connect(g);
  if (c.createStereoPanner && DP2[type]) {
    const p = c.createStereoPanner();
    p.pan.value = DP2[type];
    g.connect(p);
    p.connect(out);
  } else g.connect(out);
  s.start(t);
  s.onended = () => g.disconnect();
}
