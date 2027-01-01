/* többszólamú hangfelismerés: zongora- vagy gitárfelvételből hangok. A Spotify Basic Pitch modellje (Apache-2.0), saját számolóval, a készüléken fut */
const BPN = 43844,
  BPF = 172;
let bpW = null;

/** bpLoad: A modell súlyainak kicsomagolása az első használatkor. */
function bpLoad() {
  if (bpW) return bpW;
  bpW = {};
  for (const k in BPW) {
    const [s, t] = BPW[k],
      b = atob(t),
      o = new Float32Array(b.length / 2);
    for (let i = 0; i < o.length; i++) o[i] = (((b.charCodeAt(2 * i) | (b.charCodeAt(2 * i + 1) << 8)) << 16) >> 16) * s;
    bpW[k] = o;
  }
  return bpW;
}

/** bpConv: Kétdimenziós szűrés (idő × hangmagasság × csatorna), a hangmagasságban léptetve. */
function bpConv(x, H, F, C, w, kh, kf, D, b, step) {
  const G = Math.ceil(F / step),
    o = new Float32Array(H * G * D),
    pt = (kh - 1) >> 1,
    pf = Math.max(0, (G - 1) * step + kf - F) >> 1,
    /* a súlyok kimenet szerint egymás mellé, így gyorsabb */
    R = new Float32Array(w.length),
    n = kf * C;
  for (let d = 0; d < D; d++) for (let t = 0; t < kh; t++) for (let i = 0; i < n; i++) R[(d * kh + t) * n + i] = w[(t * n + i) * D + d];
  for (let h = 0; h < H; h++)
    for (let g = 0; g < G; g++) {
      const f0 = g * step - pf,
        a = f0 < 0 ? -f0 * C : 0,
        z = f0 + kf > F ? (F - f0) * C : n;
      for (let d = 0; d < D; d++) {
        let s = b[d];
        for (let t = 0; t < kh; t++) {
          const y = h + t - pt;
          if (y < 0 || y >= H) continue;
          const p = (y * F + f0) * C,
            q = (d * kh + t) * n;
          for (let i = a; i < z; i++) s += x[p + i] * R[q + i];
        }
        o[(h * G + g) * D + d] = s;
      }
    }
  return o;
}

/** bpSpec: Hangmagasság szerinti kép egy kétmásodperces ablakból. */
function bpSpec(x) {
  const W = bpLoad(),
    M = new Float32Array(BPF * 324);
  let y = x;
  for (let o = 0; o < 9; o++) {
    const hop = 256 >> o,
      n = y.length,
      p = new Float32Array(n + 256);
    for (let i = 0; i < p.length; i++) {
      let j = i - 128;
      if (j < 0) j = -j;
      if (j >= n) j = 2 * n - 2 - j;
      p[i] = y[j];
    }
    for (let t = 0; t < BPF; t++) {
      const a = t * hop;
      if (a + 256 > p.length) break;
      for (let b = 0; b < 36; b++) {
        let r = 0,
          m = 0;
        for (let i = 0; i < 256; i++) {
          const v = p[a + i];
          r += v * W.re[i * 36 + b];
          m += v * W.im[i * 36 + b];
        }
        M[t * 324 + (8 - o) * 36 + b] = r * r + m * m;
      }
    }
    if (o < 8) {
      const z = new Float32Array(Math.floor((n + 254 - 256) / 2) + 1);
      for (let i = 0; i < z.length; i++) {
        let s = 0;
        for (let k = Math.max(0, 127 - 2 * i), e = Math.min(256, n + 127 - 2 * i); k < e; k++) s += y[2 * i - 127 + k] * W.lp[k];
        z[i] = s;
      }
      y = z;
    }
  }
  const S0 = new Float32Array(BPF * 309);
  let lo = 1e9,
    hi = -1e9;
  for (let t = 0; t < BPF; t++)
    for (let f = 0; f < 309; f++) {
      const v = 4.342944622 * Math.log(M[t * 324 + 15 + f] * W.sq[f] * W.sq[f] + 1e-10);
      S0[t * 309 + f] = v;
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
  for (let i = 0; i < S0.length; i++) S0[i] = (hi > lo ? (S0[i] - lo) / (hi - lo) : 0) * W.ns[0] + W.no[0];
  return S0;
}

/** bpWin: Egy ablak felismerése: hol szól és hol kezdődik hang. */
function bpWin(x) {
  const W = bpLoad(),
    X = bpSpec(x),
    H = BPF,
    st8 = [-36, 0, 36, 57, 72, 84, 93, 101],
    h = new Float32Array(H * 264 * 8),
    sg = (a) => {
      for (let i = 0; i < a.length; i++) a[i] = 1 / (1 + Math.exp(-a[i]));
      return a;
    },
    re = (a) => {
      for (let i = 0; i < a.length; i++) if (a[i] < 0) a[i] = 0;
      return a;
    };
  for (let t = 0; t < H; t++)
    for (let f = 0; f < 264; f++)
      for (let c = 0; c < 8; c++) {
        const g = f + st8[c];
        if (g >= 0 && g < 309) h[(t * 264 + f) * 8 + c] = X[t * 309 + g];
      }
  const a = re(bpConv(h, H, 264, 8, W.c1, 3, 39, 8, W.b1, 1)),
    con = sg(bpConv(a, H, 264, 8, W.cc, 5, 5, 1, W.bc, 1)),
    c = re(bpConv(con, H, 264, 1, W.c2, 7, 7, 32, W.b2, 3)),
    note = sg(bpConv(c, H, 88, 32, W.c3, 7, 3, 1, W.b3, 1)),
    d = re(bpConv(h, H, 264, 8, W.c4, 5, 5, 32, W.b4, 3)),
    e = new Float32Array(H * 88 * 33);
  for (let i = 0; i < H * 88; i++) {
    e[i * 33] = note[i];
    for (let k = 0; k < 32; k++) e[i * 33 + 1 + k] = d[i * 32 + k];
  }
  return { note, on: sg(bpConv(e, H, 88, 33, W.c5, 3, 3, 1, W.b5, 1)) };
}

/** bpRun: Egy teljes felvétel (22050 Hz, mono) felismerése ablakonként. */
async function bpRun(x, say) {
  const ov = 15,
    hop = BPN - 30 * 256,
    K = BPF - 30,
    n = Math.ceil((x.length + 3840) / hop),
    N = new Float32Array(n * K * 88),
    O = new Float32Array(n * K * 88);
  for (let i = 0; i < n; i++) {
    const w = new Float32Array(BPN),
      a = i * hop - 3840;
    for (let j = Math.max(0, -a); j < BPN && a + j < x.length; j++) w[j] = x[a + j];
    const r = bpWin(w);
    N.set(r.note.subarray(ov * 88, (ov + K) * 88), i * K * 88);
    O.set(r.on.subarray(ov * 88, (ov + K) * 88), i * K * 88);
    say && say((i + 1) / n);
    await wait();
  }
  return { N, O, n: n * K, K, hop };
}

/** bpNotes: A felismert képből hangok: kezdés, hossz másodpercben, magasság, erő. */
function bpNotes({ N, O, n, K, hop }, on = 0.5, fr = 0.3, min = 6) {
  const E = N.slice(),
    F = new Float32Array(O.length),
    T = [],
    /* az ablakok határán a képkockák kicsit ritkábbak, ezért az időt ablakonként számolja */
    time = (f) => (Math.floor(f / K) * hop + (f % K) * 256) / 22050;
  let mo = 0,
    md = 1e-9;
  for (let t = 2; t < n; t++)
    for (let p = 0; p < 88; p++) {
      const i = t * 88 + p,
        v = Math.max(0, N[i] - Math.max(N[i - 88], N[i - 176]));
      F[i] = v;
      md = Math.max(md, v);
      mo = Math.max(mo, O[i]);
    }
  for (let i = 0; i < F.length; i++) F[i] = Math.max(O[i], (F[i] * mo) / md);
  const take = (a, z, p) => {
    let s = 0;
    for (let j = a; j < z; j++) s += N[j * 88 + p];
    if (z - a > min) T.push({ t: time(a), d: time(z) - time(a), m: p + 21, e: s / (z - a) });
  };
  for (let t = n - 2; t > 0; t--)
    for (let p = 87; p >= 0; p--) {
      const i = t * 88 + p;
      if (F[i] < on || F[i] <= F[i - 88] || F[i] <= F[i + 88]) continue;
      let j = t + 1,
        k = 0;
      while (j < n - 1 && k < 11) {
        k = E[j * 88 + p] < fr ? k + 1 : 0;
        j++;
      }
      j -= k;
      if (j - t <= min) continue;
      for (let q = t; q < j; q++) for (let r = Math.max(0, p - 1); r <= Math.min(87, p + 1); r++) E[q * 88 + r] = 0;
      take(t, j, p);
    }
  return T.sort((a, b) => a.t - b.t || a.m - b.m);
}
/* hangszerfelvétel a dúdoló ablakban: minden hang, dallam és akkord egy zongora- vagy gitárfelvételből */
const BPX = 30,
  BPS = {
    '': 'Játssz legfeljebb fél percet zongorán vagy gitáron. Akkordokat is felismerek. Egyetlen hangszerrel a legpontosabb.',
    rec: 'Hallgatlak. Ha kész vagy, nyomd meg a gombot.',
    work: 'Leírom a hangokat…',
  };

/** bpGhost: A felhangokból és a lecsengésből tévesen hallott hangok kiszűrése. */
function bpGhost(A) {
  return A.filter(
    (x) =>
      x.m > 27 &&
      x.m < 101 &&
      !A.some((y) => {
        const d = x.m - y.m;
        return [12, 19, 24, 28, 31, 34, 36].includes(d) && Math.abs(x.t - y.t) < 0.07 && x.e < y.e * (d == 12 ? 0.62 : 0.55);
      }) &&
      /* elengedéskor a lecsengő hang röviden újra felbukkanhat */
      !(x.d < 0.13 && x.e < 0.62 && A.some((y) => y.m == x.m && y.t < x.t - 0.05 && x.t - y.t - y.d < 0.4)),
  );
}

/** bpGo: Hangszerfelvétel elemzése és az eredmény megmutatása. */
async function bpGo(x, sr, id) {
  const fail = (t) => {
    if (hm.id != id) return;
    hm.st = '';
    hmView();
    hmSay(t);
  };
  try {
    const y = Float32Array.from(x);
    bq(y, 'lp', 9800, 0, sr);
    bq(y, 'lp', 9800, 0, sr);
    const k = sr / 22050,
      z = new Float32Array(Math.floor((y.length - 1) / k));
    for (let i = 0; i < z.length; i++) {
      const p = i * k,
        j = p | 0;
      z[i] = y[j] + (y[j + 1] - y[j]) * (p - j);
    }
    let pk = 0;
    for (const v of z) pk = Math.max(pk, Math.abs(v));
    if (pk < 0.004) return fail('Nem hallottam hangszert. Játssz hangosabban, közelebb a telefonhoz.');
    const r = await bpRun(z, (p) => {
      if (hm.id == id) hmSay('Leírom a hangokat… ' + Math.round(p * 100) + '%');
    });
    if (hm.id != id) return;
    const A = bpGhost(bpNotes(r));
    if (A.length < 3) return fail('Alig hallottam hangot. Próbáld egy tisztább felvétellel, amelyen csak a hangszer szól.');
    /* ami együtt szólal meg, az egy akkord */
    const C = [];
    for (const n of A) {
      const c = C[C.length - 1];
      if (c && n.t - c.t < 0.06) c.N.push(n);
      else C.push({ t: n.t, N: [n] });
    }
    hm.A = A;
    hm.C = C;
    hm.N = C.map((c) => c.N.reduce((a, b) => (b.m > a.m ? b : a))).map((n, i) => ({ t: C[i].t, d: n.d, m: n.m }));
    hm.k = 1;
    hm.st = 'ok';
    hmView();
    hmRes();
  } catch (e) {
    fail('Ezt most nem tudtam leírni. Próbáld egy rövidebb felvétellel.');
  }
}

/** hmG: A felismert hangok a dal rácsán: dúdolásnál egy szólam, hangszernél minden hang. */
function hmG() {
  const u0 = st() * hm.k;
  if (!hm.p) return hmGrid(hm.N, u0);
  let b = null;
  for (let q = -18; q <= 18; q++) {
    const u = u0 * 2 ** (q / 24);
    for (const p of [0, -0.12, 0.12]) {
      const [sc, o] = hmTrack(hm.N, u, p),
        v = sc - Math.abs(q / 24) * 0.2;
      if (!b || v > b.v) b = { v, o, u };
    }
  }
  /* az ütem eleje ott van, ahol a legtöbb és legmélyebb hang indul */
  const W = (o) =>
    hm.C.reduce((a, c, i) => {
      const s = (((b.o[i] - o) % 8) + 8) % 8,
        w = c.N.length + Math.max(0, 60 - Math.min(...c.N.map((n) => n.m))) / 8;
      return a + w * (s == 0 ? 1 : s == 4 ? 0.55 : s % 2 ? 0 : 0.2);
    }, 0);
  let of = 0,
    wb = W(0) * 1.35;
  for (let i = 1; i < Math.min(5, hm.C.length); i++)
    if (b.o[i] <= 4 && W(b.o[i]) > wb) {
      wb = W(b.o[i]);
      of = b.o[i];
    }
  const M = new Map();
  let cut = 0,
    last = 0;
  hm.C.forEach((c, i) => {
    const s = b.o[i] - of;
    if (s >= 64) cut += c.N.length;
    else if (s >= 0)
      for (const n of c.N) {
        const l = Math.max(1, Math.round(n.d / b.u)),
          k = s + '.' + n.m;
        last = Math.max(last, s);
        if (!M.has(k) || M.get(k).l < l) M.set(k, { s, l, m: n.m, e: n.e });
      }
  });
  let L = 8;
  while (L <= last) L *= 2;
  const P = [...M.values()].sort((a, c) => a.s - c.s || c.m - a.m);
  P.forEach((x) => (x.l = Math.min(x.l, L - x.s, 16)));
  /* dallam: a legfelső szólam; a mélyen maradó kíséret nem ugrik bele */
  const top = [];
  for (const x of P) if (!top.length || top[top.length - 1].s != x.s) top.push(x);
  const hi = med(top.map((x) => x.m)),
    Q = top.filter((x, i) => x.m > hi - 13 && !(top[i - 1] && top[i - 1].m - x.m > 7 && top[i - 1].s + top[i - 1].l > x.s + 1)),
    T = [];
  for (let k = 0; k < 64; k += L) Q.forEach((x, i) => T.push({ s: x.s + k, m: x.m, l: Math.min(x.l, (Q[i + 1] ? Q[i + 1].s : L) - x.s) }));
  const lo = new Map();
  for (const x of P) lo.set(x.s, x);
  return { T, P, K: [...P, ...[...lo.values()].filter((x) => x.m < hi)].sort((a, c) => a.s - c.s || c.m - a.m), L, cut, u: b.u, n: P.length };
}

/** bpChords: Ütemenként a felvételen ténylegesen szóló akkord foka. */
function bpChords(g, sh = 0) {
  const n = g.L / 8,
    D = [0, 1, 2, 3, 4, 5, 6].filter(okD),
    O = [];
  for (let b = 0; b < n; b++) {
    const A = g.P.filter((x) => x.s < b * 8 + 8 && x.s + x.l > b * 8).map((x) => ({ m: x.m + sh, w: Math.min(x.s + x.l, b * 8 + 8) - Math.max(x.s, b * 8) }));
    if (!A.length) {
      O.push(b ? O[b - 1] : 0);
      continue;
    }
    const lo = A.reduce((a, x) => (x.m < a.m ? x : a)),
      v = D.map((d) => {
        const c = raw(d);
        return A.reduce((s, x) => s + x.w * (c.includes(((x.m % 12) + 12) % 12) ? 1 : -0.6), 0) + (((lo.m % 12) + 12) % 12 == c[0] ? lo.w * 1.2 : 0);
      });
    O.push(D[v.indexOf(Math.max(...v))]);
  }
  return O;
}

/** bpLay: Minden felismert hang külön zongorasávra. */
function bpLay() {
  if (!hm.p || !hm.A) return;
  hmHush();
  if (S.xt.length >= 8) return hmSay('Több sáv már nem fér el. Törölj egyet, és próbáld újra.');
  push();
  const z = !!S.zero;
  if (z) nuLoop();
  const g = hmG();
  let sh = 0;
  if (z && !nuHas('mel') && !nuHas('acc') && !nuHas('bass') && !S.strict) {
    S.key = hmKey(g.K);
    const C = bpChords(g);
    S.chords = S.chords.map((_, i) => C[i % C.length]);
    S.cx = [];
  } else sh = hmShift(g.P);
  const id = lpMake(
    'mel',
    g.P.map((x) => [x.s, 'n', x.m + sh, x.l]),
    g.L,
  );
  S.xt = S.xt.map((x) => (x.id == id ? { ...x, name: x.no + '. réteg, felvétel' } : x));
  S.xi[id] = 'ri_' + (RIP.zong ? 'zong' : Object.keys(RIP)[0]);
  S.mix[id] = 70;
  keyM = {};
  draw();
  hmClose();
  const r = riNeed(id),
    go = () => on || play(S.mode == 'song' ? curS() : 0);
  r ? r.then(go) : go();
  toast('A felvétel minden hangja külön sávra került. A hangszerét a Mixerben cserélheted.');
}
$('hml').onclick = bpLay;
$('hmk').onclick = (e) => {
  const v = e.target.dataset.hp;
  if (v == null) return;
  hm.p = v == '1';
  hmView();
};
