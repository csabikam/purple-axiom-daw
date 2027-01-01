/** tnOns: Ütéserősség-görbe egy frekvenciasávból, 10 ezredmásodperces lépésben. */
function tnOns(m, sr, f) {
  const x = m.slice();
  for (const [t, h] of f) bq(x, t, h, 0, sr);
  const H = sr / 100,
    n = Math.floor(x.length / H),
    e = new Float32Array(n),
    o = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    const a = Math.round(i * H),
      z = Math.round((i + 1) * H);
    for (let q = a; q < z; q++) s += x[q] * x[q];
    e[i] = Math.sqrt(s / (z - a));
  }
  let mx = 1e-9;
  for (const v of e) mx = Math.max(mx, v);
  for (let i = 2; i < n; i++)
    o[i] = Math.max(0, Math.log(e[i] / mx + 0.003) - Math.log(Math.min(e[i - 1], e[i - 2]) / mx + 0.003)) * (0.25 + e[i] / mx);
  return { e, o };
}
/* önhasonlóság: egy, két, négy ütés távolságban is egyeznie kell; aztán hosszú távon pontosít */

/** tnBpm: Tempó mérése az ütések ismétlődéséből. */
function tnBpm(o) {
  const n = o.length;
  let m = 0;
  for (const v of o) m += v / n;
  const x = o.map((v) => v - m),
    sm = new Float32Array(n);
  for (let i = 1; i < n - 1; i++) sm[i] = x[i - 1] * 0.25 + x[i] * 0.5 + x[i + 1] * 0.25;
  const C = new Map(),
    ac = (l) => {
      if (l > n * 0.7) return 0;
      if (C.has(l)) return C.get(l);
      let s = 0;
      for (let i = 0; i + l < n; i++) s += sm[i] * sm[i + l];
      s /= n - l;
      C.set(l, s);
      return s;
    },
    at = (l) => {
      const a = Math.floor(l),
        f = l - a;
      return ac(a) * (1 - f) + ac(a + 1) * f;
    },
    z = ac(0) || 1;
  let b = 0,
    bs = -9;
  for (let q = 66; q <= 180; q += 0.5) {
    const l = 6000 / q;
    let v = 0;
    for (const [k, w] of [
      [1, 0.8],
      [2, 1],
      [4, 1.5],
      [8, 1.3],
      [0.5, 0.3],
      [0.25, 0.15],
    ])
      v += (w * at(l * k)) / z;
    v *= Math.exp(-0.5 * (Math.log2(q / 108) / 1) ** 2);
    if (v > bs) {
      bs = v;
      b = q;
    }
  }
  for (const [k, d] of [
    [8, 1],
    [32, 0.3],
    [64, 0.08],
  ]) {
    let r = b,
      rs = -9;
    if ((6000 / b) * k > n * 0.6) break;
    for (let q = b - d; q <= b + d; q += d / 12) {
      const v = at((6000 / q) * k) + 0.5 * at(((6000 / q) * k) / 2);
      if (v > rs) {
        rs = v;
        r = q;
      }
    }
    b = r;
  }
  return { bpm: b, sure: bs };
}
/* 8 kHz-re ritkított hangból hangosztály-eloszlás, Krumhansl-féle mintákkal összevetve */

/** tnKey: Hangnem becslése a hangmagasságok eloszlásából. */
function tnKey(m, sr) {
  const x = m.slice();
  bq(x, 'lp', 2600, 0, sr);
  bq(x, 'lp', 2600, 0, sr);
  const k = Math.round(sr / 8000),
    f = sr / k,
    N = 8192,
    n = Math.floor(x.length / k),
    W = Array(12).fill(0),
    st = Math.max(N, Math.floor(n / 70));
  for (let a = 0; a + N <= n; a += st) {
    const re = new Float64Array(N),
      im = new Float64Array(N);
    for (let i = 0; i < N; i++) re[i] = x[(a + i) * k] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
    fftR(re, im);
    const P = Array(12).fill(0);
    let t = 1e-12;
    for (let b = Math.ceil((80 * N) / f); b < (2000 * N) / f; b++) {
      const g = Math.hypot(re[b], im[b]);
      if (g > Math.hypot(re[b - 1], im[b - 1]) && g >= Math.hypot(re[b + 1], im[b + 1])) {
        const p = ((Math.round(69 + 12 * Math.log2((b * f) / N / 440)) % 12) + 12) % 12,
          v = Math.sqrt(g);
        P[p] += v;
        t += v;
      }
    }
    P.forEach((v, i) => (W[i] += v / t));
  }
  const MA = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88],
    MI = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17],
    co = (T, k) => {
      const a = T.reduce((s, v) => s + v, 0) / 12,
        b = W.reduce((s, v) => s + v, 0) / 12;
      let s = 0,
        p = 0,
        q = 0;
      for (let i = 0; i < 12; i++) {
        const u = T[i] - a,
          v = W[(i + k) % 12] - b;
        s += u * v;
        p += u * u;
        q += v * v;
      }
      return s / Math.sqrt(p * q + 1e-12);
    },
    R = [];
  for (let i = 0; i < 12; i++) R.push([co(MA, i), i, 0], [co(MI, i), i, 1]);
  R.sort((a, b) => b[0] - a[0]);
  return { key: R[0][1], minor: R[0][2], v: R[0][0], W };
}
/* ütemenként a mély sáv ereje: ahol tartósan kiesik, ott a kiállás */

/** tnSec: Szakaszok keresése: hol szól a mély, hol van leállás. */
function tnSec(lo, all, bpm, ph) {
  const L = 24000 / bpm,
    n = Math.floor((lo.length - ph) / L),
    B = [],
    T = [];
  for (let b = 0; b < n; b++) {
    let s = 0,
      t = 0;
    const a = Math.round(ph + b * L),
      z = Math.round(ph + (b + 1) * L);
    for (let i = a; i < z; i++) {
      s += lo[i] ** 2;
      t += all[i] ** 2;
    }
    B.push(Math.sqrt(s / (z - a)));
    T.push(Math.sqrt(t / (z - a)));
  }
  const q = [...B].sort((a, b) => a - b),
    hi = q[Math.floor(n * 0.7)] || 1,
    G = [];
  for (let i = 0; i < n; i += 4) {
    const s = B.slice(i, i + 4);
    G.push(s.reduce((a, v) => a + v, 0) / s.length > hi * 0.5 ? 1 : 0);
  }
  const seg = [];
  G.forEach((v, i) => {
    const l = seg[seg.length - 1];
    if (l && l.v == v) l.l += 4;
    else seg.push({ v, s: i * 4, l: 4 });
  });
  return { n, T, seg };
}

/** tnRun: Egy dal teljes kielemzése. */
async function tnRun(file, say) {
  if (file.size > 9e7) throw Error('big');
  say('Beolvasom a dalt…');
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext,
    sr = 32000,
    ab = await file.arrayBuffer(),
    buf = await new Promise((ok, no) => {
      const c = new O(1, 1, sr),
        p = c.decodeAudioData(ab, ok, no);
      p && p.catch && p.catch(no);
    });
  if (buf.duration < 8) throw Error('short');
  if (buf.duration > 900) throw Error('long');
  const L = buf.getChannelData(0),
    R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L,
    n = L.length,
    m = new Float32Array(n);
  let pk = 0;
  for (let i = 0; i < n; i++) {
    m[i] = (L[i] + R[i]) / 2;
    pk = Math.max(pk, Math.abs(L[i]));
  }
  if (pk < 0.002) throw Error('silent');
  say('A ritmusát mérem…');
  await wait();
  const lo = tnOns(m, sr, [['lp', 140]]);
  await wait();
  const mi = tnOns(m, sr, [
    ['hp', 1200],
    ['lp', 5000],
  ]);
  await wait();
  const hi = tnOns(m, sr, [['hp', 7500]]);
  await wait();
  /* a normált összeg középső legfeljebb 3 perce */
  const N = lo.o.length,
    nr = (o) => {
      let s = 0;
      for (const v of o) s += v * v;
      return Math.sqrt(s / o.length) || 1;
    },
    a = nr(lo.o),
    b = nr(mi.o),
    c = nr(hi.o),
    sum = lo.o.map((v, i) => v / a + (mi.o[i] / b) * 0.8 + (hi.o[i] / c) * 0.5),
    w0 = Math.max(0, (N - 18000) >> 1),
    B = tnBpm(sum.slice(w0, w0 + 18000));
  let bpm = B.bpm;
  if (Math.abs(bpm - Math.round(bpm)) < 0.12) bpm = Math.round(bpm);
  await wait();
  const bt = 6000 / bpm,
    step = bt / 4,
    fold = (o, ph, k, f0 = 0, f1 = N) => {
      const F = Array(k).fill(0),
        C = Array(k).fill(0);
      for (let i = f0; i < f1; i++) {
        const z = Math.round((i - ph) / step),
          d = Math.abs(i - ph - z * step);
        if (d < Math.max(1.6, step * 0.22)) {
          const q = ((z % k) + k) % k;
          F[q] += o[i];
          C[q]++;
        }
      }
      return F.map((v, i) => v / (C[i] || 1));
    };
  /* fázis: az ütés, majd az ütem eleje */
  let ph = 0,
    ps = -1;
  for (let p = 0; p < bt; p += 0.5) {
    let s = 0,
      k = 0;
    for (let i = p; i < N - 1; i += bt) {
      const q = Math.round(i);
      s += (lo.o[q] / a) * 1.4 + mi.o[q] / b;
      k++;
    }
    if (s / k > ps) {
      ps = s / k;
      ph = p;
    }
  }
  {
    const f = fold(lo.o, ph, 16),
      g = fold(mi.o, ph, 16),
      fm = Math.max(...f) || 1,
      gm = Math.max(...g) || 1;
    let bb = 0,
      bv = -9;
    for (let q = 0; q < 16; q += 4) {
      const v = (f[q] / fm) * 1.2 + ((g[(q + 4) % 16] + g[(q + 12) % 16]) / gm) * 0.6 - ((g[q] + g[(q + 8) % 16]) / gm) * 0.5;
      if (v > bv + 0.02) {
        bv = v;
        bb = q;
      }
    }
    ph += bb * step;
    while (ph >= 16 * step) ph -= 16 * step;
  }
  const K = fold(lo.o, ph, 16),
    M = fold(mi.o, ph, 16),
    H = fold(hi.o, ph, 16),
    km = Math.max(...K) || 1,
    four = [0, 4, 8, 12].every((i) => K[i] > km * 0.42),
    hm = Math.max(...H) || 1,
    hn = H.filter((v) => v > hm * 0.3).length;
  /* hintázás: hol van a második nyolcad az ütésen belül */
  let sw = 0;
  {
    const E = new Float32Array(40),
      D = new Float32Array(40);
    for (let i = 0; i < N; i++) {
      const f = ((((i - ph) / bt) % 1) + 1) % 1;
      if (f > 0.4 && f < 0.75) {
        const q = Math.floor(((f - 0.4) / 0.35) * 40);
        E[q] += hi.o[i] / c + (mi.o[i] / b) * 0.4;
        D[q]++;
      }
    }
    let bi = 0,
      bv = 0;
    E.forEach((v, i) => {
      const z = v / (D[i] || 1);
      if (z > bv) {
        bv = z;
        bi = i;
      }
    });
    const f = 0.4 + ((bi + 0.5) / 40) * 0.35;
    if (f > 0.53 && f < 0.68) sw = Math.round(Math.min(60, ((f - 0.5) / 0.165) * 100));
  }
  say('A felépítését nézem…');
  await wait();
  const A = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const p = Math.round((i * sr) / 100);
    let s = 0;
    for (let q = 0; q < 320; q += 4) s += m[p + q] ** 2;
    A[i] = Math.sqrt(s / 80);
  }
  const Z = tnSec(lo.e, A, bpm, ph);
  say('A hangzását mérem…');
  await wait();
  /* hangszín a hangos középső részből, legfeljebb két perc */
  const z = Math.min(n, sr * 120);
  let q0 = (n - z) >> 1,
    best = -1;
  for (let p = 0; p + z <= n; p += sr * 15) {
    let s = 0;
    for (let i = Math.floor(p / 320); i < (p + z) / 320 && i < N; i++) s += A[i] ** 2;
    if (s > best) {
      best = s;
      q0 = p;
    }
  }
  const l = L.slice(q0, q0 + z),
    r = R.slice(q0, q0 + z),
    g = bandG(l, r, sr);
  await wait();
  const lu = lufs(l, r, sr);
  await wait();
  const d = new Float32Array(z),
    mm = new Float32Array(z);
  for (let i = 0; i < z; i++) {
    d[i] = (l[i] - r[i]) / 2;
    mm[i] = (l[i] + r[i]) / 2;
  }
  bq(bq(d, 'hp', 130, 0, sr), 'hp', 130, 0, sr);
  bq(mm, 'hp', 27, 0, sr);
  let sd = 0,
    sm = 0;
  for (let i = 0; i < z; i++) {
    sd += d[i] ** 2;
    sm += mm[i] ** 2;
  }
  const w = 10 * Math.log10((sd + 1e-9) / (sm + 1e-9));
  await wait();
  /* pumpálás: mennyit süllyed a közép az ütés után */
  const Mm = tnOns(mm, sr, [
      ['hp', 250],
      ['lp', 1500],
    ]).e,
    P = Array(8).fill(0),
    off = q0 / 320;
  for (let i = 0; i < Mm.length; i++) P[Math.floor((((((i + off - ph) / bt) % 1) + 1) % 1) * 8) % 8] += Mm[i];
  const px = Math.max(...P),
    sc = Math.round(100 * (1 - Math.min(P[0], P[1], P[2]) / (px || 1)));
  await wait();
  const ky = tnKey(m, sr);
  return {
    name: file.name
      .replace(/\.[^.]+$/, '')
      .replace(/_/g, ' ')
      .slice(0, 40),
    dur: buf.duration,
    bpm,
    sure: B.sure,
    four,
    K,
    M,
    H,
    hn,
    sw,
    Z,
    t: [g.lo - g.lm, g.mi - g.lm, g.hi - g.lm],
    w,
    l: lu,
    sc,
    ky,
    A,
  };
}

/** tnChar: A mért adatokból karakter készül a generátornak. */
function tnChar(a) {
  const r1 = (v) => Math.round(v * 10) / 10,
    c1 = (v, x, y) => Math.max(x, Math.min(y, v)),
    t = [c1(a.t[0], -2, 10), c1(a.t[1], -9, 1), c1(a.t[2], -18, -3)].map(r1),
    w = r1(c1(a.w, -18, -5)),
    l = r1(c1(a.l, -15, -7.5));
  let bpm = a.bpm;
  if (!a.four && bpm < 66) bpm *= 2;
  const base = Object.entries(CHR)
    .filter(([k]) => k.slice(0, 3) != 'my_')
    .map(([k, c]) => [
      c,
      Math.abs(c.bpm - bpm) / 7 +
        Math.abs(c.t[0] - t[0]) / 2 +
        Math.abs(c.t[1] - t[1]) / 1.6 +
        Math.abs(c.t[2] - t[2]) / 3 +
        Math.abs(c.w - w) / 4,
    ])
    .sort((x, y) => x[1] - y[1])[0][0];
  /* tíz szakasz: a két leghosszabb leállás köré kerül a két csúcspont */
  const sg = a.Z.seg,
    tot = Math.max(16, a.Z.n),
    BR = sg
      .filter((x, i) => !x.v && i && i < sg.length - 1 && x.s > tot * 0.1 && x.s + x.l < tot * 0.94)
      .sort((x, y) => y.l - x.l)
      .slice(0, 2)
      .sort((x, y) => x.s - y.s),
    q4 = (v, x = 4, y = 48) => c1(Math.round(v / 4) * 4, x, y),
    f = sg[0] && !sg[0].v ? sg[0].l : 0;
  let lay = null;
  if (tot >= 48) {
    const b1 = BR[0] || { s: tot * 0.38, l: 4, z: 1 },
      b2 = BR[1] || (b1.s < tot * 0.5 ? { s: b1.s + b1.l + (tot - b1.s - b1.l) * 0.5, l: 4, z: 1 } : null);
    let B1 = b1,
      B2 = b2;
    if (!B2) {
      B2 = b1;
      B1 = { s: b1.s * 0.5, l: 4, z: 1 };
    }
    const it = Math.max(8, f || Math.min(16, B1.s * 0.4)),
      mid = B2.s - B1.s - B1.l,
      end = tot - B2.s - B2.l,
      ou = Math.min(16, Math.max(8, end * 0.3)),
      br = (x) => [Math.max(4, x.l - (x.l >= 16 ? 8 : 4)), x.l >= 16 ? 8 : 4];
    lay = [
      q4(it, 8, 32),
      q4(B1.s - it, 8),
      ...br(B1).map((v) => q4(v, 4, 40)),
      q4(mid / 2, 8),
      q4(mid / 2, 8),
      ...br(B2).map((v) => q4(v, 4, 40)),
      q4(end - ou, 8),
      q4(ou, 8, 24),
    ];
  }
  const hh = a.hn <= 4 ? '0010001000100010' : a.hn <= 9 ? '1010101010101010' : a.hn <= 12 ? '1011101110111011' : '1111111111111111',
    sn = a.M,
    mx = Math.max(...sn) || 1,
    af = (sn[3] + sn[6] + sn[10]) / 3 > (sn[4] + sn[12]) / 2;
  const hip =
      (a.four && bpm >= 108) || (bpm >= 112 && bpm < 132)
        ? null
        : bpm < 82
          ? 'lofih'
          : bpm < 118
            ? af && bpm > 92
              ? 'afrob'
              : 'boom'
            : bpm < 150
              ? 'trapn'
              : 'drill',
    dark = a.ky.minor ? a.ky.key : (a.ky.key + 9) % 12;
  const db = (v) => String(r1(v)).replace('-', '−').replace('.', ',');
  return {
    ...JSON.parse(JSON.stringify(base)),
    id: 'my_' + Date.now().toString(36),
    n: a.name,
    h: `Tanult karakter: ${hip ? ST[hip][0].split(',')[0] : GN[base.g][0]} alapra, ${hh.match(/1/g).length > 8 ? 'sűrű' : 'szellős'} cinekkel.`,
    bpm: Math.round(bpm),
    t,
    w,
    l,
    lo: t[0],
    hi: t[2],
    sw: a.sw || 0,
    hh,
    sc: c1(Math.round(a.sc * 0.9), 20, 75),
    ...(lay ? { lay } : {}),
    ...(a.ky.v > 0.6 ? { key: dark } : {}),
    ...(hip ? { hip } : {}),
    info: { dur: a.dur, k: a.ky, db: db(l) },
  };
}

/** tnKeep: Tanult karakterek mentése. */
const tnKeep = () => {
  cldPut('tanult', TNL).catch(() => {});
  for (;;)
    try {
      localStorage.setItem(TNK, JSON.stringify(TNL));
      break;
    } catch (e) {
      if (TNL.length < 2) break;
      delete CHR[TNL.shift().id];
    }
};

/** tnDraw: A betöltött dal energiagörbéje. */
function tnDraw(a) {
  const c = $('tnc');
  c.hidden = false;
  const W = c.clientWidth || 320,
    H = 64,
    D = Math.min(2, devicePixelRatio || 1);
  c.width = W * D;
  c.height = H * D;
  const x = c.getContext('2d');
  x.scale(D, D);
  const T = a.Z.T,
    mx = Math.max(...T) || 1,
    st = getComputedStyle(document.documentElement),
    col = (n) => getComputedStyle(document.body).getPropertyValue(n) || st.getPropertyValue(n);
  const on = (i) => {
      const s = a.Z.seg.find((s) => i >= s.s && i < s.s + s.l);
      return s && s.v;
    },
    g = W / T.length;
  T.forEach((v, i) => {
    x.fillStyle = on(i) ? col('--note') : col('--mut');
    const h = Math.max(2, (v / mx) * (H - 4));
    x.fillRect(i * g, H - h, Math.max(0.8, g - 0.7), h);
  });
}
let tnC = null;
$('tnf').onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  const m = (t) => ($('tnm').textContent = t);
  $('tnf').disabled = true;
  $('tnb').hidden = true;
  $('tnc').hidden = true;
  try {
    const a = await tnRun(f, m),
      c = tnChar(a);
    TNL.push(c);
    while (TNL.length > 12) delete CHR[TNL.shift().id];
    CHR[c.id] = c;
    tnKeep();
    chList(c.id);
    chV();
    tnC = c.id;
    tnDraw(a);
    const br = a.Z.seg.filter((x, i) => !x.v && i && i < a.Z.seg.length - 1).length;
    m(
      `${c.n}\n${c.bpm} BPM, ${a.four ? 'négynegyedes lábdob' : 'tört ritmus'}${c.sw > 8 ? ', hintázó' : ''}\nHossz: ${Math.floor(a.dur / 60)}:${String(Math.floor(a.dur % 60)).padStart(2, '0')}, leállás: ${br}\nHangerő: ${c.info.db} LUFS${c.key != null ? `\nHangnem (becslés): ${nm(a.ky.key)} ${a.ky.minor ? 'moll' : 'dúr'}` : ''}\nBekerült a Karakter listába.`,
    );
    $('tnb').hidden = false;
  } catch (x) {
    m(
      {
        big: 'Ez a fájl túl nagy. 90 MB alatt működik.',
        short: 'Ez túl rövid. Legalább 8 másodperc kell.',
        long: 'Ez túl hosszú. Legfeljebb 15 perces dalt tudok elemezni.',
        silent: 'Ebben a fájlban csend van.',
      }[x && x.message] || 'Ezt a fájlt nem tudtam beolvasni. Próbáld MP3-ban vagy WAV-ban.',
    );
  }
  $('tnf').disabled = false;
};
$('tng').onclick = () => $('GEN').click();
$('tnd').onclick = (e) => {
  if (!sure(e.target) || !tnC) return;
  TNL = TNL.filter((x) => x.id != tnC);
  delete CHR[tnC];
  tnKeep();
  chList();
  chV();
  $('tnb').hidden = true;
  $('tnc').hidden = true;
  $('tnm').textContent = 'Törölve.';
};
$('gch').addEventListener('change', () => {
  const c = CHR[$('gch').value];
  tnC = (c && c.id) || null;
  $('tnb').hidden = !tnC;
  $('tnc').hidden = true;
  $('tnm').textContent = tnC ? c.n : '';
});
/* MIDI-csomag ZIP-ből: csak ebben a böngészőben marad */
let PKL = [],
  PKW = [],
  pkN = '',
  pkOn = false,
  brT = 'midi',
  brK = '',
  brS = '',
  brFav = {},
  brM = '',
  brLast = null,
  brG = 0;
try {
  brFav = JSON.parse(localStorage.getItem('axiom-bongeszo')) || {};
} catch (e) {}

/** zipList: ZIP tartalomjegyzékének beolvasása. */
async function zipList(f) {
  const S0 = Math.max(0, f.size - 66000),
    t = new DataView(await f.slice(S0).arrayBuffer());
  let p = t.byteLength - 22;
  while (p >= 0 && t.getUint32(p, true) != 0x06054b50) p--;
  if (p < 0) throw Error('zip');
  const len = t.getUint32(p + 12, true),
    off = t.getUint32(p + 16, true),
    B = await f.slice(off, off + len).arrayBuffer(),
    d = new DataView(B),
    o = [],
    u = new TextDecoder();
  let q = 0;
  while (q + 46 <= B.byteLength && d.getUint32(q, true) == 0x02014b50) {
    const nl = d.getUint16(q + 28, true),
      xl = d.getUint16(q + 30, true),
      cl = d.getUint16(q + 32, true);
    o.push({
      m: d.getUint16(q + 10, true),
      c: d.getUint32(q + 20, true),
      s: d.getUint32(q + 24, true),
      o: d.getUint32(q + 42, true),
      n: u.decode(new Uint8Array(B, q + 46, nl)),
    });
    q += 46 + nl + xl + cl;
  }
  return o;
}

/** zipGet: Egy fájl kicsomagolása a ZIP-ből. */
async function zipGet(f, x) {
  const h = new DataView(await f.slice(x.o, x.o + 30).arrayBuffer()),
    a = x.o + 30 + h.getUint16(26, true) + h.getUint16(28, true),
    b = f.slice(a, a + x.c);
  if (!x.m) return b.arrayBuffer();
  if (x.m != 8 || typeof DecompressionStream == 'undefined') throw Error('zip');
  return new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
}

/** pkKind: Besorolás: dob, basszus, dallam vagy akkord. */
function pkKind(T, name) {
  const k = T.map((t) => midiKind(T.length > 1 && t.name ? t.name : name, t.N)),
    D = k.filter((x) => typeof x == 'number' || x == 'gm'),
    g = [];
  if (D.length > 1 || k.includes('gm')) g.push('ritmus');
  else if (D.length) g.push(['kick', 'pergo', 'cin', 'taps', 'cin'][D[0]]);
  if (k.includes('bass')) g.push('bass');
  if (k.includes('acc')) g.push('acc');
  if (k.includes('mel')) g.push('mel');
  return g;
}
