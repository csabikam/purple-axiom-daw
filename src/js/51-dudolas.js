/* ha a mostani dallam már nem az eredeti, a következő nyolc a kiválasztottból indul */
$('vrg').onclick = vrGo;
$('vrl').onclick = (e) => {
  const b = e.target.closest('[data-vr]');
  if (b && vrS) vrPut(+b.dataset.vr);
};
/* dúdold be: a mikrofonba vagy felvételről hallott egyszólamú dallamból hangok lesznek; a hang a készüléken marad */
const HMR = 16000,
  HMX = 20;
let hm = { st: '', k: 1 },
  hmP = null;
/* a jel 16 kHz-re, a zúgás és a sziszegés nélkül */

/** hmDown: A felvétel előkészítése az elemzéshez. */
function hmDown(x, sr) {
  const y = Float32Array.from(x);
  bq(y, 'hp', 70, 0, sr);
  bq(y, 'lp', Math.min(6000, sr * 0.4), 0, sr);
  bq(y, 'lp', Math.min(6000, sr * 0.4), 0, sr);
  if (sr == HMR) return y;
  const k = sr / HMR,
    o = new Float32Array(Math.floor((y.length - 1) / k));
  for (let i = 0; i < o.length; i++) {
    const p = i * k,
      j = p | 0;
    o[i] = y[j] + (y[j + 1] - y[j]) * (p - j);
  }
  return o;
}
/* egy pillanat hangmagassága félhangban, és hogy mennyire tiszta hang (0 a tiszta) */
const hmB = new Float32Array(240);

/** hmPitch: Egy pillanat hangmagassága. */
function hmPitch(x, i, W = 640) {
  const M = 232;
  if (i + W + M >= x.length) return [0, 1, 0];
  let e = 0;
  for (let j = i; j < i + W; j++) e += x[j] * x[j];
  e = Math.sqrt(e / W);
  if (e < 1e-4) return [0, 1, e];
  let run = 0,
    best = -1,
    bv = 9;
  const d = hmB;
  d[0] = 1;
  for (let l = 1; l <= M; l++) {
    let s = 0;
    for (let j = i; j < i + W; j += 2) {
      const v = x[j] - x[j + l];
      s += v * v;
    }
    run += s;
    d[l] = run > 0 ? (s * l) / run : 1;
  }
  for (let l = 9; l < M; l++)
    if (d[l] < bv) {
      bv = d[l];
      best = l;
    }
  const T = Math.max(0.12, bv + 0.06);
  for (let l = 9; l < M; l++)
    if (d[l] < T && d[l] <= d[l - 1] && d[l] <= d[l + 1]) {
      best = l;
      break;
    }
  if (best < 9) return [0, 1, e];
  const a = d[best - 1],
    b = d[best],
    c = d[best + 1],
    q = a + c - 2 * b,
    f = HMR / (best + (q > 0 ? (a - c) / (2 * q) : 0));
  return [69 + 12 * Math.log2(f / 440), b, e];
}

/** med: Középső érték. */
const med = (a) => {
  const b = [...a].sort((x, y) => x - y);
  return b.length ? b[b.length >> 1] : 0;
};
/* a felvétel hangjai másodpercben: hol kezdődik, meddig tart, milyen magas */

/** hmNotes: Hangok kiolvasása a felvételből. */
async function hmNotes(x, say) {
  const H = 160,
    n = Math.floor((x.length - 900) / H),
    P = new Float32Array(n),
    A = new Float32Array(n),
    E = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const [p, a, e] = hmPitch(x, i * H);
    P[i] = p;
    A[i] = a;
    E[i] = 20 * Math.log10(e + 1e-6);
    if (i % 150 == 149) {
      say && say(Math.round((i / n) * 100));
      await wait();
    }
  }
  const so = [...E].sort((a, b) => a - b),
    top = so[Math.floor(n * 0.95)] || -99,
    flo = so[Math.floor(n * 0.05)] || -99,
    G = Math.max(top - 30, Math.min(flo + 9, top - 12));
  if (top < -62) return [];
  const V = Array.from({ length: n }, (_, i) => E[i] > G && A[i] < 0.32);
  const Q = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const w = [];
    for (let j = Math.max(0, i - 2); j <= Math.min(n - 1, i + 2); j++) if (V[j]) w.push(P[j]);
    Q[i] = w.length ? med(w) : 0;
  }
  const R = [];
  let s = -1,
    g = 0;
  for (let i = 0; i <= n; i++) {
    if (i < n && V[i]) {
      if (s < 0) s = i;
      g = 0;
    } else if (s >= 0 && (++g > 3 || i == n)) {
      R.push([s, i - g + 1]);
      s = -1;
      g = 0;
    }
  }
  let N = [];
  for (const [a, b] of R) {
    const C = [a];
    for (let i = a + 5; i < b - 5; i++) {
      let m = 99;
      for (let j = i - 5; j <= i; j++) m = Math.min(m, E[j]);
      const up = Math.max(E[i + 2], E[i + 4] || -99) - m,
        pre = Math.max(...E.slice(Math.max(a, i - 14), i - 2));
      if (E[i] == m && up > 4.5 && pre - m > 4.5 && i - C[C.length - 1] > 8) C.push(i);
    }
    C.push(b);
    for (let c = 0; c < C.length - 1; c++) {
      let s0 = C[c];
      const e0 = C[c + 1];
      let ref = [];
      for (let i = s0; i < e0; i++) {
        const m = ref.length ? med(ref.slice(-25)) : Q[i];
        if (ref.length > 5 && Math.abs(Q[i] - m) > 0.68) {
          let ok = 0;
          const z = Q.slice(i, Math.min(e0, i + 9)),
            zm = med(z);
          for (const v of z) if (Math.abs(v - m) > 0.6) ok++;
          if (z.length > 5 && ok >= z.length - 1 && Math.abs(zm - m) > 0.68) {
            N.push([s0, i]);
            s0 = i;
            ref = [];
          }
        }
        ref.push(Q[i]);
      }
      N.push([s0, e0]);
    }
  }
  N = N.map(([a, b]) => {
    const l = b - a,
      z = Q.slice(a + Math.floor(l * 0.25), Math.max(a + Math.floor(l * 0.25) + 1, b - Math.floor(l * 0.15)));
    return {
      t: (a * H) / HMR,
      d: (l * H) / HMR,
      m: med(z),
      e: Math.max(...E.slice(a, b)),
      sl: Math.abs(med(Q.slice(a, a + 3)) - med(Q.slice(Math.max(a, b - 3), b))),
    };
  });
  /* a csúszások és a túl rövid foszlányok a szomszédjukhoz kerülnek */
  for (let i = 0; i < N.length; i++) {
    const x = N[i],
      p = N[i - 1],
      q = N[i + 1],
      tp = p && x.t - p.t - p.d < 0.04,
      tq = q && q.t - x.t - x.d < 0.04;
    if (x.d < 0.085 || (x.d < 0.16 && x.sl > 1.2)) {
      if (tq) {
        q.d += q.t - x.t;
        q.t = x.t;
      } else if (tp) p.d += x.d;
      N.splice(i--, 1);
    } else if (x.e < top - 24) {
      N.splice(i--, 1);
    }
  }
  /* nem pont hangolt ének: a közös eltérés levonása */
  let c = 0,
    z = 0;
  for (const x of N) {
    const a = 2 * Math.PI * x.m;
    c += Math.cos(a) * x.d;
    z += Math.sin(a) * x.d;
  }
  const off = N.length > 2 ? Math.atan2(z, c) / 2 / Math.PI : 0;
  const M = med(N.map((x) => x.m));
  return N.filter((x) => Math.abs(x.m - M) < 19).map((x) => ({ t: x.t, d: x.d, m: Math.round(x.m - off) }));
}
/* ritmus: a nyolcadok hosszát az ének tempójából keresi, és követi, ha közben gyorsul vagy lassul */

/** hmTrack: Az ének ritmusának követése. */
function hmTrack(N, u, p0) {
  let t = N[0].t + p0 * u,
    s = 0,
    v = u,
    sc = 0,
    cl = 0;
  const o = [0];
  for (let i = 0; i < N.length; i++) {
    const k = (N[i].t - t) / v,
      r = i ? Math.max(s, Math.round(k + s)) : 0,
      e = N[i].t - (t + (r - s) * v);
    if (i && r == s) cl++;
    sc += Math.cos((2 * Math.PI * e) / v);
    t += (r - s) * v + e * 0.35;
    if (i && r > s) v = Math.max(u * 0.88, Math.min(u * 1.12, v + (e * 0.12) / (r - s)));
    s = r;
    o[i] = s;
  }
  return [sc / N.length - (cl / N.length) * 1.6, o, v];
}

/** hmGrid: Az énekelt hangok nyolcadokra igazítása. */
function hmGrid(N, u0) {
  let b = null;
  for (let q = -18; q <= 18; q++) {
    const u = u0 * 2 ** (q / 24);
    for (const p of [0, -0.12, 0.12]) {
      const [sc, o] = hmTrack(N, u, p),
        v = sc - Math.abs(q / 24) * 0.2;
      if (!b || v > b.v) b = { v, o, u };
    }
  }
  let A = N.map((x, i) => ({ s: b.o[i], l: Math.max(1, Math.round(x.d / b.u + 0.15)), m: x.m }));
  A = A.filter((x, i) => !A[i + 1] || A[i + 1].s > x.s);
  /* felütés: ha így a hosszú hangok esnek az ütem elejére, az első hangok az ütem elé kerülnek */
  const W = (o) =>
      A.reduce((a, x) => {
        const s = (((x.s - o) % 8) + 8) % 8;
        return a + Math.min(x.l, 6) * (s == 0 ? 1 : s == 4 ? 0.6 : s % 2 ? 0 : 0.2);
      }, 0),
    w0 = W(0);
  let of = 0,
    wb = w0 * 1.7;
  for (const x of A.slice(1, 4))
    if (x.s <= 4 && W(x.s) > wb) {
      wb = W(x.s);
      of = x.s;
    }
  const last = A[A.length - 1].s - of;
  let L = 8;
  while (L <= last && L < 64) L *= 2;
  const cut = A.filter((x) => x.s - of >= 64).length;
  A = A.filter((x) => x.s - of < 64);
  A.forEach((x, i) => {
    const nx = A[i + 1] ? A[i + 1].s - x.s : Math.max(1, L - (x.s - of));
    x.l = nx - x.l <= 1 ? nx : x.l;
    x.l = Math.min(x.l, nx, 16);
  });
  const by = new Map();
  for (const x of A) {
    const s = (((x.s - of) % L) + L) % L;
    if (!by.has(s) || x.s >= of) by.set(s, { s, l: Math.min(x.l, L - s), m: x.m });
  }
  const o = [...by.values()].sort((a, b) => a.s - b.s);
  o.forEach((x, i) => (x.l = Math.min(x.l, (o[i + 1] ? o[i + 1].s : L) - x.s)));
  const T = [];
  for (let k = 0; k < 64; k += L) for (const x of o) T.push({ ...x, s: x.s + k });
  return { T, L, cut, u: b.u, n: o.length };
}
/* hangnem: melyik alaphanggal illik az ének az új dal skálájába */

/** hmKey: Az ének hangnemének megkeresése. */
function hmKey(T) {
  let b = null;
  const k0 = S.key,
    E = T[T.length - 1];
  for (let k = 0; k < 12; k++) {
    S.key = k;
    let v = 0,
      w = 0;
    const tr = raw(0);
    for (const x of T) {
      w += x.l;
      if (inS(x.m)) v += x.l;
      if (tr.includes(((x.m % 12) + 12) % 12)) v += x.l * 0.12;
    }
    v /= w;
    if ((E.m - k + 120) % 12 == 0) v += 0.09;
    if ((T[0].m - k + 120) % 12 == 0) v += 0.04;
    if (!b || v > b[0]) b = [v, k];
  }
  S.key = k0;
  return b[1];
}
/* akkordok a dallam alá: ütemenként a legjobban illő hármashangzat, értelmes sorrendben */

/** hmChords: Akkordok a dúdolt dallam alá. */
function hmChords(T) {
  const W = Array.from({ length: 4 }, () => Array(7).fill(0));
  for (let d = 0; d < 7; d++) {
    const c = raw(d);
    for (const x of T) {
      const b = (x.s >> 3) % 4,
        w = x.l * (x.s % 8 == 0 ? 1.6 : 1);
      W[b][d] += c.includes(((x.m % 12) + 12) % 12) ? w : -w * 0.55;
    }
  }
  for (const w of W) {
    const m = Math.max(1, ...w.map(Math.abs));
    w.forEach((v, i) => (w[i] = v / m));
  }
  const D = [0, 1, 2, 3, 4, 5, 6].filter(okD),
    nx = NX(),
    A = [];
  for (const a of D)
    for (const b of D)
      for (const c of D)
        for (const d of D) {
          const P = [a, b, c, d];
          let v = a == 0 ? 0.35 : 0;
          P.forEach((x, i) => {
            v += W[i][x];
            const y = P[(i + 1) % 4];
            v += x == y ? -0.3 : (nx[x] || []).includes(y) ? 0.25 : 0;
          });
          v += [0, -1.2, -0.6, 0.15, 0.3][new Set(P).size];
          A.push([v, P]);
        }
  return A.sort((x, y) => y[0] - x[0]).map((x) => x[1]);
}
/* eltolás a mostani dal hangnemébe, ha a kíséret marad */

/** hmShift: A dúdolt dallam eltolása a dal hangnemébe. */
function hmShift(T) {
  let b = null;
  for (let k = -6; k < 6; k++) {
    let v = k ? -0.03 * Math.abs(k) : 0.12,
      w = 0;
    for (const x of T) {
      const b = (x.s >> 3) % S.bars,
        m = x.m + k;
      w += x.l;
      v += 0;
      x.q = (inS(m) ? 1 : 0) * x.l + (cpc(S.chords[b], cxo(b)).includes(((m % 12) + 12) % 12) ? 0.45 : 0) * x.l;
    }
    v += T.reduce((a, x) => a + x.q, 0) / w;
    if (!b || v > b[0]) b = [v, k];
  }
  return b[1];
}
/* félhangokból rácssorok: az egész dallam egyben kerül a jó oktávba */

/** hmRows: Énekelt hangok a dallamrács soraira. */
function hmRows(T, sh = 0) {
  const a = midi(0),
    z = midi(rows() - 1);
  let b = null;
  for (let o = -6; o <= 6; o++) {
    let v = 0;
    for (const x of T) {
      const m = x.m + sh + 12 * o;
      v += m < a || m > z ? 1 : 0;
    }
    const c = T.reduce((q, x) => q + x.m, 0) / T.length + sh + 12 * o;
    v += (Math.abs(c - (a + z) / 2) / 60) * T.length;
    if (!b || v < b[0]) b = [v, o];
  }
  return T.map((x) => ({ s: x.s, l: x.l, r: nearR(x.m + sh + 12 * b[1]) }));
}
/* új dal a dallam köré: hangnem, akkordok és kíséret ehhez igazodik */

/** hmSong: Teljes dal a dúdolt dallam köré. */
function hmSong() {
  if (!hm.N) return;
  ghKeep();
  const w = S.nt;
  genBest();
  pkGen();
  if (S.nt != 'mel') setNT('mel');
  const g = hmG();
  let sh = 0;
  if (S.strict) sh = hmShift(g.T);
  else {
    const k = hmKey(g.K || g.T);
    S.key = k;
  }
  const T = g.T.map((x) => ({ ...x, m: x.m + sh })),
    C = g.P ? [bpChords(g, sh), ...hmChords(g.P.map((x) => ({ ...x, m: x.m + sh })))] : hmChords(T),
    G = cGrp().map((q) => q[0].id);
  G.forEach((id, i) => {
    const p =
      C[
        i
          ? Math.min(
              C.length - 1,
              C.findIndex((c) => c.filter((v, j) => v != C[0][j]).length >= 2 && c != C[0]),
            )
          : 0
      ];
    cPart = id;
    setChords((Q, E) =>
      Q.forEach((_, j) => {
        Q[j] = p[j % p.length];
        E[j] = '';
      }),
    );
  });
  const R = hmRows(T);
  S.mel = true;
  delete S.gone.mel;
  if (S.lock) delete S.lock.mel;
  setMel(mGrp().map(() => clone(R)));
  ghAdd();
  kmSet('gen');
  mIdeas(true);
  keyM = {};
  ghKeep();
  ghSave();
  draw();
  ghView();
  vG = 0;
  hmClose();
  const a = melAt();
  play(a != null ? a : 0);
  toast(g.P ? 'Kész a dalod a felvételedből.' : 'Kész a dalod a dúdolt dallamból. A dallamnál szól.');
}
/* csak a dallam cseréje a mostani dalban vagy a nulláról épített loopban */

/** hmOnly: A dal dallamának cseréje a dúdoltra. */
function hmOnly() {
  if (!hm.N) return;
  push();
  const z = !!S.zero;
  if (z) nuLoop();
  if (S.nt != 'mel') setNT('mel');
  const g = hmG(),
    emp = z && !nuHas('acc') && !nuHas('bass');
  let sh = 0;
  if (emp) {
    if (!S.strict) S.key = hmKey(g.K || g.T);
    else sh = hmShift(g.T);
    const C = g.P ? bpChords(g, sh) : hmChords(g.T.map((x) => ({ ...x, m: x.m + sh })))[0];
    S.chords = S.chords.map((_, i) => C[i % C.length]);
    S.cx = [];
  } else sh = hmShift(g.T);
  const R = hmRows(g.T, sh);
  S.mel = true;
  delete S.gone.mel;
  if (!z && S.fo && S.sec) setMel(mGrp().map(() => clone(R)));
  else for (const p of S.parts) if (p.id == S.pid || (!z && inPart(p.id, () => notesOf('mel').length))) setN(p.id, 'mel', clone(R));
  keyM = {};
  if (bus && bus.cov) bus.cut();
  draw();
  hmClose();
  const a = !z && S.fo && S.sec ? melAt() : null;
  if (a != null) play(a);
  else if (!on) play(S.mode == 'song' ? curS() : 0);
  toast((g.P ? 'A felvétel dallama' : 'A dúdolt dallam') + ' bekerült. A Vissza gomb visszahozza az előzőt.');
}
/* ablak: felvétel, elemzés, eredmény */

/** hmSay: Üzenet a dúdoló ablakban. */
const hmSay = (t) => ($('hmm').textContent = t),
  HMS = {
    '': 'Dúdolj, fütyülj vagy énekelj „dá-dá-dá”-t, egyszerre egy hangot.',
    ask: 'Engedélyezd a mikrofont.',
    rec: 'Hallgatlak. Ha elhallgatsz, magától leáll.',
    work: 'Leírom a hangokat…',
  };

/** hmView: A dúdoló ablak kirajzolása. */
function hmView() {
  const s = hm.st;
  $('hmr').hidden = s == 'ok' || s == 'work' || !!hm.no;
  $('hmr').textContent = s == 'rec' ? 'KÉSZ' : s == 'ask' ? '…' : hm.p ? 'FELVÉTEL' : 'DÚDOLOK';
  $('hm').querySelector('h2').textContent = hm.p ? 'Hangszerfelvétel' : 'Dúdold be';
  $('hmk').hidden = !!s;
  document.querySelectorAll('#hmk button').forEach((b) => {
    const z = (b.dataset.hp == '1') == !!hm.p;
    b.classList.toggle('on', z);
    b.setAttribute('aria-pressed', z);
  });
  $('hml').hidden = !hm.p;
  $('hma').textContent = hm.p ? 'Másik felvétel' : 'Újra dúdolom';
  $('hmr').classList.toggle('on', s == 'rec');
  $('hmfl').hidden = s == 'rec' || s == 'ask' || s == 'work' || s == 'ok';
  $('hmno').hidden = !hm.no || s == 'ok' || s == 'work';
  $('hmres').hidden = s != 'ok';
  $('hmc').hidden = s != 'rec';
  $('hmo').textContent = S.zero ? 'Beteszem a loopomba' : 'Csak a dallamot cserélem';
  if (HMS[s] != null)
    hmSay(hm.no && !s ? 'Itt az app nem kapja meg a mikrofont. Két másik út van:' : hm.p && BPS[s] ? BPS[s] : HMS[s]);
}

/** hmOpen: A dúdoló ablak megnyitása. */
function hmOpen(p) {
  if (rec) recSet(false);
  if (on) stop();
  hm = { st: '', k: 1, no: hm.no, p: !!p };
  $('hm').hidden = false;
  document.body.style.overflow = 'hidden';
  hmView();
  $('hmx').focus();
}

/** hmFree: A mikrofon elengedése. */
function hmFree() {
  const m = hm.mic;
  hm.mic = null;
  if (m) {
    try {
      m.p.onaudioprocess = null;
      m.p.disconnect();
      m.s.disconnect();
    } catch (e) {}
    m.str.getTracks().forEach((t) => t.stop());
    m.c.close && m.c.close().catch(() => 0);
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (e) {}
  }
}

/** hmClose: A dúdoló ablak bezárása. */
function hmClose() {
  hmFree();
  hmHush();
  hm.st = '';
  hm.id = 0;
  $('hm').hidden = true;
  document.body.style.overflow = '';
}

/** hmHush: A visszajátszás leállítása. */
const hmHush = () => {
  if (hmP) {
    clearTimeout(hmP.t);
    try {
      hmP.g.disconnect();
    } catch (e) {}
    hmP = null;
  }
  $('hmp').textContent = 'Meghallgatom';
};

/** hmRec: Felvétel indítása és leállítása. */
async function hmRec() {
  if (hm.st == 'rec') return hmStop();
  if (hm.st == 'ask') return;
  hm.st = 'ask';
  const id = (hm.id = Date.now());
  hmView();
  let str, c;
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw { name: 'none' };
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'play-and-record';
    } catch (e) {}
    const AC = window.AudioContext || window.webkitAudioContext;
    c = new AC();
    str = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true },
    });
  } catch (e) {
    c && c.close && c.close().catch(() => 0);
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (x) {}
    if (hm.id != id) return;
    hm.st = '';
    if (e && e.name == 'NotFoundError') {
      hmView();
      return hmSay('Nem találok mikrofont ezen a gépen. Felvételt azért betölthetsz.');
    }
    hm.no = !!window.claude;
    hmView();
    if (!hm.no) hmSay('A böngésző nem engedte a mikrofont. Engedélyezd a címsor melletti ikonnál, vagy tölts be egy felvételt.');
    return;
  }
  if (hm.id != id || $('hm').hidden) {
    str.getTracks().forEach((t) => t.stop());
    c.close().catch(() => 0);
    return;
  }
  await c.resume().catch(() => 0);
  const s = c.createMediaStreamSource(str),
    p = c.createScriptProcessor(2048, 1, 1),
    B = [],
    lv = [];
  let tot = 0,
    voi = 0,
    qu = 0;
  hm.mic = { c, s, p, str, B, lv, sr: c.sampleRate };
  hm.st = 'rec';
  hm.mx = 0;
  hmView();
  str.getTracks()[0].onended = () => {
    if (hm.st == 'rec') hmStop();
  };
  p.onaudioprocess = (e) => {
    const x = e.inputBuffer.getChannelData(0).slice();
    B.push(x);
    tot += x.length;
    const w = [...B.slice(-3)],
      y = new Float32Array(w.reduce((a, z) => a + z.length, 0));
    let o = 0;
    for (const z of w) {
      y.set(z, o);
      o += z.length;
    }
    const d = hmDown(y, c.sampleRate),
      r = hmPitch(d, Math.max(0, d.length - 900)),
      v = (hm.mx = Math.max(hm.mx || 0, r[2])) * 0.09 < r[2] && r[2] > 0.004 && r[1] < 0.25,
      dt = x.length / c.sampleRate;
    lv.push(v ? r[0] : null);
    if (v) {
      voi += dt;
      qu = 0;
    } else qu += dt;
    hmDraw(lv, dt, tot / c.sampleRate);
    if (tot / c.sampleRate >= (hm.p ? BPX : HMX) || (!hm.p && voi > 0.9 && qu > 2.2)) hmStop();
  };
  s.connect(p);
  p.connect(c.destination);
}
/* élő vonal: amit éppen énekelsz */

/** hmDraw: Élő hangmagasságvonal. */
function hmDraw(L, dt, t) {
  const v = $('hmc'),
    W = (v.width = v.clientWidth * 2 || 600),
    H = (v.height = v.clientHeight * 2 || 240),
    g = v.getContext('2d'),
    A = L.filter((x) => x != null),
    cs = getComputedStyle(document.body);
  g.fillStyle = cs.getPropertyValue('--note') || '#3f3';
  const M = A.length ? med(A) : 60,
    n = Math.max(60, L.length);
  L.forEach((x, i) => {
    if (x == null) return;
    const y = H / 2 - (Math.max(-12, Math.min(12, x - M)) / 12) * H * 0.42;
    g.fillRect((i / n) * W, y - 5, Math.max(5, W / n + 1), 10);
  });
  $('hmt').textContent = t.toFixed(0) + ' mp';
}

/** hmStop: A felvétel lezárása és elemzése. */
async function hmStop() {
  const m = hm.mic;
  if (!m) return;
  const n = m.B.reduce((a, z) => a + z.length, 0),
    x = new Float32Array(n);
  let o = 0;
  for (const z of m.B) {
    x.set(z, o);
    o += z.length;
  }
  const sr = m.sr;
  hmFree();
  await hmRun(x, sr);
}

/** hmRun: A felvétel elemzése. */
async function hmRun(x, sr) {
  const id = (hm.id = hm.id || Date.now());
  hm.st = 'work';
  hmView();
  await wait();
  if (hm.p) return bpGo(x, sr, id);
  try {
    const d = hmDown(x, sr),
      N = await hmNotes(d, (p) => {
        if (hm.id == id) hmSay('Leírom a hangokat… ' + p + '%');
      });
    if (hm.id != id) return;
    if (N.length < 3) {
      hm.st = '';
      hmView();
      return hmSay(
        N.length
          ? 'Csak ' + N.length + ' hangot hallottam. Dúdolj egy kicsit hosszabbat, közelebb a telefonhoz.'
          : 'Nem hallottam dallamot. Dúdolj hangosabban, közelebb a telefonhoz.',
      );
    }
    hm.N = N;
    hm.k = 1;
    hm.st = 'ok';
    hmView();
    hmRes();
  } catch (e) {
    if (hm.id != id) return;
    hm.st = '';
    hmView();
    hmSay('Ezt most nem tudtam leírni. Próbáld újra.');
  }
}

/** hmFile: Hangfájl betöltése dúdolásként. */
async function hmFile(f) {
  if (!f) return;
  const id = (hm.id = Date.now());
  hm.st = 'work';
  hmView();
  hmSay('Beolvasom a felvételt…');
  try {
    if (f.size > 6e7) throw 0;
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext,
      ab = await f.arrayBuffer(),
      b = await new Promise((ok, no) => {
        const c = new O(1, 1, 44100),
          p = c.decodeAudioData(ab, ok, no);
        p && p.catch && p.catch(no);
      });
    if (hm.id != id) return;
    const n = b.length,
      x = new Float32Array(n);
    for (let c = 0; c < b.numberOfChannels; c++) {
      const y = b.getChannelData(c);
      for (let i = 0; i < n; i++) x[i] += y[i] / b.numberOfChannels;
    }
    let a = 0,
      pk = 0;
    for (const v of x) pk = Math.max(pk, Math.abs(v));
    while (a < n && Math.abs(x[a]) < pk * 0.12) a++;
    a = Math.max(0, (a - b.sampleRate * 0.25) | 0);
    const y = x.slice(a, a + (hm.p ? BPX : HMX) * b.sampleRate);
    if (pk > 0) for (let i = 0; i < y.length; i++) y[i] *= 0.7 / pk;
    await hmRun(y, b.sampleRate);
  } catch (e) {
    if (hm.id != id) return;
    hm.st = '';
    hmView();
    hmSay('Ezt a fájlt nem tudom megnyitni. MP3, WAV vagy M4A felvétel kell.');
  }
}

/** hmRes: A felismert dallam megmutatása. */
function hmRes() {
  const g = hmG(),
    A = g.P || g.T.filter((x) => x.s < g.L),
    r = A.map((x) => x.m),
    lo = Math.min(...r),
    h = Math.max(6, Math.max(...r) - lo),
    B = g.L / 8;
  $('hmsv').innerHTML =
    `<svg viewBox="0 0 ${g.L} 24" preserveAspectRatio="none" role="img" aria-label="A felismert dallam">${Array.from({ length: B - 1 }, (_, i) => `<rect x="${(i + 1) * 8 - 0.03}" y="0" width=".06" height="24" opacity=".35"/>`).join('')}${A.map((x) => `<rect x="${x.s + 0.06}" y="${(21 - ((x.m - lo) / h) * 19).toFixed(1)}" width="${x.l - 0.12}" height="2.4"/>`).join('')}</svg>`;
  hmSay(`${(hm.A || hm.N).length} hangot hallottam, ez ${B} ütem.${g.cut ? ' A végéből ' + g.cut + ' hang már nem fért bele.' : ''}`);
  $('hmhi').disabled = hm.k >= 2;
  $('hmlo').disabled = hm.k <= 0.5;
}
/* a felismert dallam egyszerű hanggal */

/** hmPlay: A felismert dallam lejátszása. */
function hmPlay() {
  if (hmP) return hmHush();
  const c = audio(),
    g = c.createGain(),
    T = hmG(),
    t0 = c.currentTime + 0.08,
    A = T.P || T.T.filter((x) => x.s < T.L);
  let up = 0;
  while (!T.P && med(A.map((x) => x.m)) + up < 60) up += 12;
  while (!T.P && med(A.map((x) => x.m)) + up > 78) up -= 12;
  g.gain.value = T.P ? 0.22 : 0.5;
  g.connect(c.destination);
  for (const x of A) {
    const o = c.createOscillator(),
      v = c.createGain(),
      a = t0 + x.s * st(),
      b = a + x.l * st() * 0.94;
    o.type = 'triangle';
    o.frequency.value = 440 * 2 ** ((x.m + up - 69) / 12);
    v.gain.setValueAtTime(0, a);
    v.gain.linearRampToValueAtTime(0.6, a + 0.012);
    v.gain.setValueAtTime(0.5, Math.max(a + 0.02, b - 0.05));
    v.gain.linearRampToValueAtTime(0, b);
    o.connect(v);
    v.connect(g);
    o.start(a);
    o.stop(b + 0.02);
  }
  hmP = { g, t: setTimeout(hmHush, (T.L * st() + 0.2) * 1000) };
  $('hmp').textContent = 'Állj';
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-hm]');
  if (b) hmOpen(b.dataset.hm == 'p');
});
$('hmx').onclick = hmClose;
$('hmr').onclick = hmRec;
$('hma').onclick = () => {
  hmHush();
  hm.st = '';
  hm.id = 0;
  hmView();
};
$('hmp').onclick = hmPlay;
$('hmg').onclick = () => {
  hmHush();
  hmSong();
};
$('hmo').onclick = () => {
  hmHush();
  hmOnly();
};
$('hmlo').onclick = () => {
  hmHush();
  hm.k /= 2;
  hmRes();
};
$('hmhi').onclick = () => {
  hmHush();
  hm.k *= 2;
  hmRes();
};
$('hmf').onchange = (e) => {
  const f = e.target.files[0];
  hmFile(f);
  e.target.value = '';
};
$('hm').addEventListener('keydown', (e) => {
  if (e.key == 'Escape') hmClose();
  e.stopPropagation();
});
addEventListener('pagehide', hmFree);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && hm.st == 'rec') hmStop();
});
/* rétegek: minden felvett kör külön sáv lesz, a saját hangjával; az eseményei tizenhatod pontosak */

/** layOf: A sáv rétegének adatai, ha réteg. */
const layOf = (t) => S.xt.find((x) => x.id == t && x.role == 'lay'),
  /** layN: Az összes réteg. */
  layN = () => S.xt.filter((x) => x.role == 'lay' && x.k != 'voc');
