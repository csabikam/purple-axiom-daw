$('en').addEventListener('keydown', (e) => {
  if (e.key == 'Escape') enClose();
  e.stopPropagation();
});
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-en]')) enOpen();
});
addEventListener('pagehide', enFree);
/* A beállítások 42 sikeres dal riffjének és 33 dallamnak az összesített arányaiból jönnek: a lépések fele szomszéd hang,
 minden ötödik hang ismétlés, ugrás után visszalépés, a csúcs a dallam kétharmada táján, és a mondatok végén szünet. */
/* Fülbemászó: rövid dallammagokból ismétlődő, könnyen megjegyezhető dallamok. Az Akkordkereső lejátszóját használja, annak állapotát félreteszi */
const FMR =
    'x..x..x. x.xx.x.. x.x.xx.. ..xx.xx. x..xx.x. x.xxx... xx.x..x. x..x.x.. x.x.x.xx ..x.xxx. xxx.x... x.xx.xx. .xxx.x.. x...x.xx xx..xx.. x.x..xx. xxxx.x.. ..xxxx.. x..xxx.. .x.xx.x. x.xxxx.. xx.xx.x. x..x..xx ..x..xx. x.x.x.x. x.x.x.x. x.x.x.x. x.x.xxx. x.x.xxx. xxxxx.x. xxxxx.x. x.xxxxx. xxxx.xx. .xxxxx.. ..x.x.x. ..xxxxx. .xxx.xx. x.x.x.xx xxx.xxx. x.xxx.x. xxxxxxx. xxxxx...'.split(
      ' ',
    ),
  FMF = [
    ['qa', 'Kérdés és válasz'],
    ['lep', 'Lépcső'],
    ['aab', 'Háromszor, aztán csavar'],
    ['hul', 'Hullám'],
  ];
let fm = { sl: [40, 40, 35], ln: 4, oc: 1, seed: null, L: [], F: [], cur: -1, rs: 1, rh: null, tap: null },
  fmOld = null,
  fmP = { n: 0, d: 5.1, l: 1.9 },
  fmQ = null;
try {
  fmP = { ...fmP, ...JSON.parse(localStorage.getItem('axiom-fulbe') || '{}') };
} catch (e) {}
/* ismételhető véletlen: a csúszkák ugyanazt a dallamot alakítják, nem újat dobnak */

/** fmRnd: Ismételhető véletlen. */
const fmRnd = (s) => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** fmNot: Ritmusból és hangokból dallam. */
const fmNot = (ss, rr) => ss.map((s, i) => ({ s, r: rr[i], l: (i < ss.length - 1 ? ss[i + 1] : 8) - s }));
/* egy új mag: kevés hang, egyetlen ugrás, utána visszalépés; a tetszések a sűrűséget és az ugrásokat tolják */

/** fmSeed: Új dallammag. */
function fmSeed() {
  return inAK(() => {
    const n = sc().length,
      top = rows() - 1;
    let b = null,
      bv = -99;
    for (let q = 0; q < 70; q++) {
      const P = fm.rh || pick(FMR),
        ss = [...P].map((c, i) => (c == 'x' ? i : -1)).filter((i) => i >= 0);
      if (ss.length < 3) continue;
      const k = ss.length,
        c0 = snap(Math.round(n * (0.9 + Math.random() * 0.5)), 0),
        j = 1 + rnd(k - 1),
        J = pick([2, 2, 2, 3, 3, 4]) * pick([1, 1, -1]),
        rr = [c0];
      let d = pick([1, -1]);
      for (let i = 1; i < k; i++) {
        if (i == j) rr.push(rr[i - 1] + J);
        else if (i > j) rr.push(rr[i - 1] + (Math.random() < 0.27 ? 0 : -Math.sign(J) * (Math.random() < 0.93 ? 1 : 2)));
        else {
          if (Math.random() < 0.3) d = -d;
          rr.push(rr[i - 1] + (Math.random() < 0.4 ? 0 : d));
        }
      }
      if (Math.min(...rr) < 1 || Math.max(...rr) > top - 2) continue;
      const N = fmNot(ss, rr).map((x) => (x.s % 4 == 0 ? { ...x, r: snap(x.r, 0) } : x)),
        R = N.map((x) => x.r),
        D = new Set(R).size,
        mx = Math.max(...R),
        lp = R.slice(1).map((r, i) => Math.abs(r - R[i]));
      let v =
        Math.random() * 1.3 +
        (D >= 3 && D <= 4 ? 1 : D == 2 ? 0 : -0.4) +
        (R.filter((r) => r == mx).length == 1 ? 0.6 : 0) -
        Math.abs(k - fmP.d) * 0.35 -
        Math.abs(Math.max(...lp) - fmP.l) * 0.15 -
        (lp.filter((x) => x > 2).length > 1 ? 1.6 : 0) +
        (ss.some((s) => s % 2) ? 0.2 : 0) +
        (fits(R[k - 1], 0) ? 0.3 : 0) -
        Math.max(0, Math.abs(R[k - 1] - R[0]) - 1) * 0.3;
      const key = JSON.stringify(N.map((x) => [x.s, x.r]));
      if (fm.seen && fm.seen.includes(key)) v -= 5;
      if (v > bv) {
        bv = v;
        b = N;
      }
    }
    return b;
  });
}
/* a mag egy ütembe illesztve: csak annyit mozdul, hogy a hangsúlyos hangok az akkordhoz illjenek */

/** fmFit: A mag igazítása egy ütem akkordjához. */
function fmFit(N, b) {
  let best = N,
    bv = -99;
  for (const q of [0, 1, -1, 2, -2]) {
    const M = N.map((x) => ({ ...x, r: x.r + q }));
    let v = -Math.abs(q) * 0.3;
    for (const x of M) {
      if (x.r < 0 || x.r >= rows()) v -= 9;
      if (x.s % 4 == 0 || x.l >= 3) v += fits(x.r, b) ? 1 : -0.6;
    }
    if (v > bv) {
      bv = v;
      best = M;
    }
  }
  return best;
}
/* teljes négyütemes dallam egy magból, a választott minta és a három csúszka szerint */

/** fmMake: Négyütemes dallam egy magból. */
function fmMake(A, f, sl, seed) {
  return inAK(() => {
    const R = fmRnd(seed),
      [or, ug, me] = sl.map((x) => x / 100),
      n = sc().length,
      top = rows() - 1,
      cl = (r) => Math.max(0, Math.min(top, r)),
      p = (...a) => a[Math.floor(R() * a.length)];
    let a = A.map((x) => ({ ...x }));
    {
      const k = 0.45 + ug * 1.35,
        r0 = a[0].r;
      a = a.map((x) => ({ ...x, r: cl(r0 + Math.round((x.r - r0) * k)) }));
    }
    if (or < 0.3 && a.length > 3) {
      const w = a.filter((x, i) => i && x.s % 2);
      const q = w.length ? w[Math.floor(R() * w.length)] : a[a.length - 2];
      a = a.filter((x) => x != q);
      if (or < 0.12 && a.length > 3) a.splice(1, 1);
    }
    const len = (o, E = 8) => {
        o.sort((x, y) => x.s - y.s);
        o.forEach((x, i) => (x.l = (o[i + 1] ? o[i + 1].s : E) - x.s));
        return o;
      },
      orn = (o) => {
        if (or <= 0.55) return o;
        const X = [];
        o.forEach((x, i) => {
          const y = o[i + 1];
          if (y && y.s - x.s >= 2 && R() < (or - 0.45) * 1.5)
            X.push({
              s: x.s + 1 + Math.floor((y.s - x.s - 1) / 2),
              r: cl(Math.abs(y.r - x.r) > 1 ? Math.round((x.r + y.r) / 2) : x.r + p(1, -1)),
              l: 1,
            });
        });
        return [...o, ...X];
      };
    a = len(orn(a));
    const mv = (o, d) => o.map((x) => ({ ...x, r: cl(x.r + d) })),
      inv = (o) => o.map((x) => ({ ...x, r: cl(2 * o[0].r - x.r) })),
      endTo = (o, b, ton) => {
        const q = o.map((x) => ({ ...x })),
          e = q[q.length - 1],
          c = [];
        for (let r = 0; r <= top; r++) if (ton ? r % n == 0 : fits(r, b) && r % n) c.push(r);
        if (c.length) e.r = c.reduce((u, v) => (Math.abs(v - e.r) < Math.abs(u - e.r) ? v : u));
        return q;
      },
      hold = (o) => {
        const q = o.filter((x, i) => !i || x.s < 5);
        q[q.length - 1].l = 8 - q[q.length - 1].s;
        return q;
      };
    let B;
    if (f == 'qa') B = [a, endTo(a, 1, 0), a, endTo(hold(a), 3, 1)];
    else if (f == 'lep') {
      const d = p(1, -1);
      B = [a, mv(a, d), mv(a, 2 * d), endTo(hold(mv(a, -d)), 3, 1)];
    } else if (f == 'aab') {
      const t = len(a.map((x) => ({ ...x, r: cl(x.r + (x.s >= 4 ? p(3, 4) : 1)) })));
      B = [a, a, a, endTo(hold(t), 3, 1)];
    } else B = [a, inv(a), a, endTo(hold(inv(a)), 3, 1)];
    /* meglepetés: a harmadik vagy negyedik ütemben egy váratlan ugrás, csend vagy csúsztatott ritmus */
    if (me > 0.25) {
      const i = f == 'aab' ? 3 : 2,
        q = B[i].map((x) => ({ ...x })),
        z = me > 0.7 ? 3 : me > 0.5 ? 2 : 1;
      for (let k = 0; k < z; k++) {
        const w = p(0, 1, 2);
        if (w == 0) {
          const x = q[Math.floor(R() * q.length)];
          x.r = cl(x.r + (x.r < top - 3 ? p(3, 4, n > 6 ? 5 : 3) : -4));
        } else if (w == 1 && q.length > 3) q.splice(0, 1);
        else if (w == 2 && q.every((x) => x.s < 7)) q.forEach((x) => x.s++);
      }
      B[i] = len(q);
    }
    const oc = fm.oc,
      RG = {
        qa: [
          [0, 0, 0, 0],
          [-1, 0, -1, 0],
          [-1, 0, -1, 1],
        ],
        lep: [
          [0, 0, 0, 0],
          [-1, -1, 0, 0],
          [-1, 0, 1, 0],
        ],
        aab: [
          [0, 0, 0, 0],
          [-1, -1, -1, 0],
          [-1, -1, 0, 1],
        ],
        hul: [
          [0, 0, 0, 0],
          [0, -1, 0, -1],
          [1, 0, -1, 0],
        ],
      }[f][oc - 1];
    const o = [];
    B.forEach((x0, b) => {
      const x = x0.map((z) => {
          let r = z.r + RG[b] * n;
          while (r < 0) r += n;
          while (r > top) r -= n;
          return { ...z, r };
        }),
        y = b == 0 || b == 3 ? x : fmFit(x, b);
      y.forEach((z) => {
        const s = b * 8 + z.s;
        let r = cl(z.r);
        if (b < 3 && z.s == 0) r = snap(r, b);
        o.push({ s, r, l: Math.min(z.l, 8 - z.s) });
      });
    });
    return fmAir(
      fmPeak(
        o.filter((x, i, A) => A.findIndex((y) => y.s == x.s) == i && x.l > 0),
        f == 'aab' ? 24 : 16,
        f == 'aab' ? 30 : 24,
      ),
    );
  });
}
/* a legmagasabb hang a harmadik ütem tájára kerül */

/** fmPeak: A csúcshang a dallam kétharmada tájára kerül. */
function fmPeak(N, a, z) {
  const top = rows() - 1,
    M = Math.max(...N.map((x) => x.r)),
    W = N.filter((x) => x.s >= a && x.s < z);
  if (!W.length || M < 1) return N;
  const p = W.reduce((u, v) => (v.r > u.r || (v.r == u.r && v.l > u.l) ? v : u)),
    t = Math.min(top, M + 1);
  if (p.r >= t || t - p.r > 4) return N;
  const b = (p.s >> 3) % 4,
    c = [t, t + 1, M].filter((r) => r <= top && r >= M),
    q = p.s % 4 == 0 || p.l >= 3 ? c.find((r) => fits(r, b)) : t;
  if (q == null) return N;
  return N.map((x) => (x == p ? { ...x, r: q } : q == M && x.r == M && x.s < a ? { ...x, r: x.r - 1 } : x));
}
/* levegő: a mondatok végén szünet marad */

/** fmAir: Szünet a mondatok végén. */
function fmAir(N) {
  const E = Math.ceil((Math.max(...N.map((x) => x.s)) + 1) / 32) * 32;
  return N.map((x, i) => {
    const e = N[i + 1] ? N[i + 1].s : E,
      b = x.s >> 3,
      last = !N[i + 1] || N[i + 1].s >> 3 != b;
    let l = x.l;
    if (last && l >= 3) l -= b % 2 ? Math.max(1, Math.ceil(l * 0.4)) : 1;
    else if (l >= 4) l -= 1;
    return { ...x, l: Math.max(1, Math.min(l, e - x.s)) };
  });
}
/* 8, 16 és 32 ütem: a fő gondolat visszatér, közte egy ellentétes és egy csendesebb szakasz */

/** fmLong: 8, 16 vagy 32 ütemes dallam felépítése. */
function fmLong(k, sd) {
  const A = fmMake(fm.seed, k, fm.sl, sd);
  if (fm.ln == 4) return A;
  const n = inAK(() => sc().length),
    top = inAK(() => rows() - 1),
    op = (N) => {
      const o = clone(N),
        e = o[o.length - 1],
        q = inAK(() => snap(e.r + (e.r < top - 2 ? 2 : -2), 3));
      e.r = q == e.r ? Math.max(0, e.r - 1) : q;
      return o;
    },
    alt = { qa: 'lep', lep: 'hul', aab: 'qa', hul: 'aab' }[k],
    r0 = fm.seed[0].r,
    inv = fm.seed.map((x) => ({ ...x, r: Math.max(0, Math.min(top, 2 * r0 - x.r + 1)) })),
    thin = fm.seed.filter((x, i) => !i || x.s % 2 == 0 || fm.seed.length < 4),
    A2 = fmMake(fm.seed, k, [fm.sl[0], fm.sl[1], Math.min(100, fm.sl[2] + 25)], sd + 5),
    B = fmMake(inv, alt, fm.sl, sd + 7),
    C = fmMake(thin, alt, [Math.max(0, fm.sl[0] - 35), Math.max(0, fm.sl[1] - 15), 10], sd + 11),
    up = (N) => inAK(() => fmPeak(N, 16, 24)),
    lo = (N) => {
      const M = Math.max(...N.map((x) => x.r));
      return inAK(() =>
        N.map((x) => {
          if (x.r < M) return x;
          const q = [M - 1, M - 2, M - 3].find((r) => r >= 0 && ((x.s % 4 && x.l < 3) || fits(r, (x.s >> 3) % 4)));
          return q == null ? x : { ...x, r: q };
        }),
      );
    },
    P = { 8: [lo(op(A)), up(A)], 16: [lo(op(A)), A, up(op(B)), A2], 32: [lo(op(A)), A, op(B), A, op(C), up(up(B)), op(A), A2] }[fm.ln];
  return P.flatMap((N, i) => N.map((x) => ({ ...x, s: x.s + i * 32 })));
}
/* egy oktávos dallam: ami kilóg az ablakból, oktávval beljebb kerül */

/** fmFold: Egy oktávba hajtogatott dallam. */
function fmFold(N) {
  const n = inAK(() => sc().length),
    top = inAK(() => rows() - 1);
  let w = 0,
    c = 1e9;
  for (let q = 0; q <= top - n; q++) {
    const z = N.filter((x) => x.r < q || x.r > q + n).length + Math.abs(q - n * 0.6) * 0.01;
    if (z < c) {
      c = z;
      w = q;
    }
  }
  return N.map((x) => {
    let r = x.r;
    while (r > w + n) r -= n;
    while (r < w) r += n;
    return { ...x, r };
  });
}
/* zárolt ütemek: a tárolt hangok minden újraszámolás után a helyükre kerülnek */
fm.K = [{}, {}, {}, {}];
const fmSh = () => (fm.oc == 3 ? inAK(() => sc().length) : 0);

/** fmKeep: A lezárt ütemek megtartása. */
function fmKeep(i, N) {
  const K = fm.K[i],
    B = Object.keys(K)
      .map(Number)
      .filter((b) => b < fm.ln);
  if (!B.length) return N;
  const n = inAK(() => sc().length),
    top = inAK(() => rows() - 1),
    d = fmSh(),
    o = N.filter((x) => !B.includes(x.s >> 3));
  for (const b of B)
    for (const z of K[b]) {
      let q = z.r + d;
      while (q < 0) q += n;
      while (q > top) q -= n;
      o.push({ s: b * 8 + z.s, r: q, l: z.l });
    }
  return o.sort((a, b) => a.s - b.s);
}
const fmTake = (i, b) => {
  const d = fmSh();
  return fm.F[i].filter((x) => x.s >> 3 == b).map((x) => ({ s: x.s & 7, r: x.r - d, l: Math.min(x.l, 8 - (x.s & 7)) }));
};
/* egy ütem lezárása vagy kinyitása */

/** fmLock: Egy ütem lezárása vagy kinyitása. */
function fmLock(i, b) {
  const K = fm.K[i];
  if (K[b]) delete K[b];
  else K[b] = fmTake(i, b);
  fmView();
  const e = document.querySelector(`#fmg [data-fb="${b}"]`);
  if (e) e.focus({ preventScroll: true });
}
/* az egész dallam lezárása vagy kinyitása */

/** fmLockAll: Egy egész dallam lezárása vagy kinyitása. */
function fmLockAll(i) {
  const K = fm.K[i],
    A = Array.from({ length: fm.ln }, (_, b) => b),
    z = A.every((b) => K[b]);
  for (const b of A)
    if (z) delete K[b];
    else if (!K[b]) K[b] = fmTake(i, b);
  fmView();
  const e = document.querySelector(`#fmg [data-fk="${i}"]`);
  if (e) e.focus({ preventScroll: true });
}
/* új mag a zárolt ütemek mellé: több jelölt közül az, amelyik a legsimábban csatlakozik */

/** fmJoin: Új dallam illesztése a lezárt ütemekhez. */
function fmJoin(i) {
  const B = Object.keys(fm.K[i])
    .map(Number)
    .filter((b) => b < fm.ln);
  if (!B.length || B.length == fm.ln) return;
  let w = null,
    v = 1e9;
  for (let q = 0; q < 10; q++) {
    ak.rg = 2;
    ak.ot = 0;
    const m = q ? fmSeed() : fm.S[i],
      rs = q ? 1 + rnd(9999) : fm.R[i];
    if (!m) continue;
    fm.S[i] = m;
    fm.R[i] = rs;
    const s0 = fm.seed;
    fm.seed = m;
    ak.rg = fm.oc == 3 ? 3 : 2;
    ak.ot = fm.oc == 3 ? -1 : 0;
    let N = fmLong(FMF[i][0], rs * 97 + i * 13);
    if (fm.oc == 1) N = fmFold(N);
    N = fmKeep(i, N);
    fm.seed = s0;
    let c = 0;
    N.forEach((x, k) => {
      const p = N[k - 1];
      if (p && x.s >> 3 != p.s >> 3 && !fm.K[i][x.s >> 3] != !fm.K[i][p.s >> 3]) c += Math.max(0, Math.abs(x.r - p.r) - 2);
    });
    if (c < v) {
      v = c;
      w = [m, rs];
    }
  }
  [fm.S[i], fm.R[i]] = w;
}

/** fmForms: A négy dallam újraszámolása. */
function fmForms() {
  if (!fm.seed && !fm.S) return;
  ak.rg = fm.oc == 3 ? 3 : 2;
  ak.ot = fm.oc == 3 ? -1 : 0;
  const s0 = fm.seed;
  fm.F = FMF.map(([k], i) => {
    if (fm.S) fm.seed = fm.S[i];
    const N = fmLong(k, (fm.S ? fm.R[i] : fm.rs) * 97 + i * 13);
    return fmKeep(i, fm.oc == 1 ? fmFold(N) : N);
  });
  fm.seed = fm.S ? fm.S[Math.max(0, fm.cur)] : s0;
  if (fm.cur >= 0) ak.M = fm.F[fm.cur];
}
/* hosszú dallam nyolcütemes sorokban */
const LKS = (z) =>
  `<svg class="lk" viewBox="0 0 24 24" aria-hidden="true"><path d="${z ? 'M7 11V8a5 5 0 0 1 10 0v3' : 'M7 11V7a5 5 0 0 1 9.6-2'}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><rect x="4" y="11" width="16" height="11" rx="2" fill="${z ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.6"/></svg>`;

/** fmRows: Hosszú dallam rajza sorokban. */
const fmRows = (N, c) => {
  const E = fm.ln * 8,
    L = Math.min(64, E),
    on = c == fm.cur;
  return Array.from(
    { length: E / L },
    (_, i) =>
      `<div class="fmz">${fmSvg(
        N.filter((x) => x.s >= i * L && x.s < (i + 1) * L).map((x) => ({ ...x, s: x.s - i * L })),
        L,
      )}<div class="fmb">${Array.from({ length: L / 8 }, (_, q) => {
        const b = i * 8 + q,
          z = !!fm.K[c][b];
        return on
          ? `<button data-fb="${b}" class="${z ? 'z' : ''}" aria-pressed="${z}" aria-label="${b + 1}. ütem ${z ? 'lezárva, kinyitás' : 'lezárása'}">${LKS(z)}</button>`
          : `<span class="${z ? 'z' : ''}">${z ? LKS(1) : ''}</span>`;
      }).join('')}</div><i class="fmh"></i></div>`,
  ).join('');
};

/** fmSvg: Dallam kis rajza. */
const fmSvg = (N, E) => {
  const R = inAK(() => rows() - 1);
  return `<svg viewBox="0 0 ${E} 20" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: E / 8 - 1 }, (_, i) => `<rect x="${(i + 1) * 8 - 0.03}" y="0" width=".06" height="20" opacity=".35"/>`).join('')}${N.map((x) => `<rect x="${x.s + 0.06}" y="${(18 - (x.r / R) * 16).toFixed(1)}" width="${Math.max(0.4, x.l - 0.14)}" height="1.9"/>`).join('')}</svg>`;
};
/* lejátszás: a mag két ütemben köröz, a kész dallam négyben */

/** fmSet: Dallam megszólaltatása. */
function fmSet(N, lo) {
  ak.M = clone(N);
  ak.ML = true;
  ak.lo = lo;
  if (akP) akP.i = 0;
  else akPlay();
}

/** fmNext: A következő ötlet. */
function fmNext() {
  const A = FMF.map(() => {
    ak.rg = 2;
    ak.ot = 0;
    const s = fmSeed();
    fm.seen = [...(fm.seen || []), JSON.stringify(s.map((x) => [x.s, x.r]))].slice(-80);
    return s;
  });
  if (fm.F.length && fm.K.every((K) => Array.from({ length: fm.ln }, (_, b) => b).every((b) => K[b]))) {
    toast('Minden ütem le van zárva. Nyiss ki egyet, hogy legyen mit cserélni.');
    return;
  }
  fm.S = A;
  fm.R = A.map(() => 1 + rnd(9999));
  FMF.forEach((_, i) => fmJoin(i));
  fmFull();
  fmView();
}
/* minden dallam magját átalakítja */
const fmAll = (f) => {
  if (fm.S) fm.S = fm.S.map(f);
};
/* egy megjegyzett dallam visszatétele a helyére */

/** fmBack: Egy megjegyzett dallam visszatétele. */
function fmBack(x) {
  fm.S[x.i] = clone(x.N);
  fm.K[x.i] = clone(x.K || {});
  fm.R[x.i] = x.rs;
  fm.cur = x.i;
  fmFull();
  fmView();
}
/* a négy dallam azonnal elkészül, mindegyik a saját magjából */

/** fmFull: A teljes dallam újraszámolása és lejátszása. */
function fmFull() {
  fm.cur = Math.max(0, fm.cur);
  fmForms();
  fmSet(fm.F[fm.cur], fm.ln * 8);
}
/* mit tanul a tetszésekből: milyen sűrű és mekkorát ugró magokat szeretsz */

/** fmLike: Tetszik: négy dallam készül a magból. */
function fmLike() {
  if (!fm.seed) return;
  const N = fm.seed,
    lp = Math.max(...N.slice(1).map((x, i) => Math.abs(x.r - N[i].r)));
  fmP = { n: fmP.n + 1, d: fmP.d * 0.8 + N.length * 0.2, l: fmP.l * 0.8 + lp * 0.2 };
  try {
    localStorage.setItem('axiom-fulbe', JSON.stringify(fmP));
  } catch (e) {}
  const i = Math.max(0, fm.cur),
    x = { N: clone(N), i, rs: fm.R[i], K: clone(fm.K[i]) },
    k = JSON.stringify(x);
  if (!fm.L.some((y) => JSON.stringify(y) == k)) fm.L = [x, ...fm.L].slice(0, 6);
  fmView();
  toast('Megjegyeztem. Az új dallamok hasonlóan mozgalmasak lesznek.');
}

/** fmPick: Egy dallam kiválasztása. */
function fmPick(i) {
  if (akP && fm.cur == i) {
    akStop();
    return;
  }
  fm.cur = i;
  if (fm.S) fm.seed = fm.S[i];
  fmSet(fm.F[i], fm.ln * 8);
  fmView();
}
/* a mag mindig a kétoktávos rácson él */

/** inMag: A mag kétoktávos rácsa. */
const inMag = (fn) => {
  const a = ak.rg,
    b = ak.ot;
  ak.rg = 2;
  ak.ot = 0;
  try {
    return fn();
  } finally {
    ak.rg = a;
    ak.ot = b;
  }
};

/** fmView: A Fülbemászó kirajzolása. */
function fmView() {
  if ($('fm').hidden) return;
  $('fmk1').value = ak.key;
  $('fmk2').value = ak.scale;
  $('fmk').textContent = `Akkordok: ${akName({ C: ak.C, X: ak.X, n: 4 })}`;
  $('fmr').textContent = fm.rh ? 'Saját ritmus elengedése' : 'Bekopogom a ritmust';
  $('fmr').classList.toggle('on', !!fm.rh);
  $('fmt').hidden = !fm.tap;
  $('fml').innerHTML = fm.L.length
    ? '<span>Ami tetszett:</span>' +
      fm.L.map((x, i) => `<button data-fl="${i}" aria-label="${i + 1}. kedvelt ötlet">${inMag(() => fmSvg(x.N, 8))}</button>`).join('')
    : '';
  $('fml').hidden = !fm.L.length;
  $('fmf').hidden = !fm.F.length;
  if (fm.F.length) {
    $('fmg').innerHTML = FMF.map(([, n], i) => {
      const z = Array.from({ length: fm.ln }, (_, b) => b).every((b) => fm.K[i][b]);
      return `<div class="fmc${i == fm.cur ? ' on' : ''}" data-fc="${i}"><div class="fmt1"><button data-ff="${i}" aria-pressed="${i == fm.cur}">${n}</button><button data-fk="${i}" aria-pressed="${z}" aria-label="${n}, egész dallam ${z ? 'kinyitása' : 'lezárása'}">${LKS(z)}<span>Mind</span></button></div>${fmRows(fm.F[i], i)}</div>`;
    }).join('');
    for (const [q, v] of [
      ['ln', fm.ln],
      ['oc', fm.oc],
    ])
      document.querySelectorAll(`[data-f${q}]`).forEach((b) => {
        const z = +b.getAttribute('data-f' + q) == v;
        b.classList.toggle('on', z);
        b.setAttribute('aria-pressed', z);
      });
    $('fmg').dataset.ln = fm.ln;
    ['fm1', 'fm2', 'fm3'].forEach((id, i) => ($(id).value = fm.sl[i]));
  }
  fmBtn();
}

/** fmBtn: A PLAY gomb állapota. */
const fmBtn = () => {
  const b = $('fmp');
  if (b) {
    b.textContent = akP ? 'STOP' : 'PLAY';
    b.style.background = akP ? '#ff4a5a' : '#2bdc5c';
    b.style.color = '#000';
  }
  document.querySelectorAll('[data-fi]').forEach((z) => (z.textContent = akP && fmRe && z.dataset.fi == fm.pi ? 'Stop' : 'Lejátszás'));
};

/** fmOpen: A Fülbemászó megnyitása. */
function fmOpen(x) {
  if (on) stop();
  akStop();
  if (!fmOld) fmOld = ak;
  ak = { ...ak, n: 4, lo: 16, ins: 'pluck', auto: false, ML: true, M: null, L: [] };
  if (x) Object.assign(ak, { key: x.key, scale: x.scale, C: x.C.slice(0, 4), X: x.X.slice(0, 4) });
  else if (!fm.op || fm.k != S.key + S.scale) {
    fm.k = S.key + S.scale;
    Object.assign(ak, { key: S.key, scale: SC[S.scale] ? S.scale : 'minor' });
    const C = Array.from({ length: 4 }, (_, i) => S.chords[i % S.chords.length] || 0);
    if (new Set(C).size > 1) Object.assign(ak, { C, X: C.map((_, i) => cxo(i)) });
    else akGen();
    fm.L = [];
    fm.F = [];
    fm.S = null;
    fm.K = [{}, {}, {}, {}];
    fm.seed = null;
    fm.cur = -1;
  } else Object.assign(ak, fm.op);
  fm.op = { key: ak.key, scale: ak.scale, C: ak.C, X: ak.X };
  $('fm').hidden = false;
  sdList();
  fmIdeas();
  $('fm').scrollTop = 0;
  document.body.style.overflow = 'hidden';
  if (!fm.seed) fmNext();
  else fmFull();
  akStop();
  fmView();
  $('fmx').focus();
}

/** fmClose: A Fülbemászó bezárása. */
function fmClose() {
  akStop();
  fm.tap = null;
  if (fmOld) {
    ak = fmOld;
    fmOld = null;
  }
  $('fm').hidden = true;
  document.body.style.overflow = '';
}

/** fmIdea: A kiválasztott dallam ötletként. */
const fmIdea = () => ({
  key: ak.key,
  scale: ak.scale,
  n: 4,
  C: [...ak.C],
  X: [...ak.X],
  M: clone(fm.F[fm.cur < 0 ? 0 : fm.cur]),
  ...(fm.sd ? { sd: fm.sd } : {}),
  ...(fm.ln > 4 ? { ln: fm.ln } : {}),
  ...(fm.oc == 3 ? { rg: 3, ot: -1 } : {}),
});
/* a kész dallam átadása az Akkordkereső beíró lépéseinek */

/** fmDo: A dallam átadása a dalnak. */
function fmDo(fn, x) {
  if (x) akStop();
  const o = { ...clone(x || fmIdea()), ML: true };
  akStop();
  Object.assign(ak, { rg: 2, ot: 0, sd: '' }, o, { lo: x ? (x.ln > x.n ? x.ln * 8 : 0) : fm.ln > 4 ? fm.ln * 8 : 0, ins: '' });
  fn();
  fmClose();
}
/* kopogott ritmus: a koppintások a szóló dobhoz igazodnak */

/** fmTap: Egy koppintás feljegyzése. */
function fmTap() {
  const p = akP;
  if (!p || !fm.tap) return;
  const t = p.i - (p.nx - ac.currentTime + (ac.outputLatency || 0.03)) / st();
  fm.tap.T.push(t);
  const b = $('fmb');
  b.classList.add('dn');
  setTimeout(() => b.classList.remove('dn'), 90);
  $('fmn').textContent = fm.tap.T.length + ' koppintás';
  clearTimeout(fm.tap.h);
  fm.tap.h = setTimeout(fmTapEnd, Math.max(1300, st() * 6500));
}

/** fmTapEnd: A kopogott ritmus kiértékelése. */
function fmTapEnd() {
  const q = fm.tap;
  if (!q) return;
  fm.tap = null;
  const E = 16,
    T = [];
  let w = 0;
  q.T.forEach((t, i) => {
    if (i && t + w < T[i - 1] - 1) w += E;
    T.push(t + w);
  });
  const e = T.map((t) => t - Math.round(t)),
    c =
      Math.atan2(
        T.reduce((a, t) => a + Math.sin(2 * Math.PI * t), 0),
        T.reduce((a, t) => a + Math.cos(2 * Math.PI * t), 0),
      ) /
      2 /
      Math.PI,
    Q = T.map((t) => Math.round(t - c)),
    b = Math.floor(Q[0] / 8) * 8,
    P = Array(8).fill('.');
  for (const s of Q) if (s - b < 8 && s >= b) P[s - b] = 'x';
  if (P.filter((x) => x == 'x').length < 3) {
    const z = Q[0];
    P.fill('.');
    for (const s of Q) if (s - z < 8) P[s - z] = 'x';
  }
  if (P.filter((x) => x == 'x').length < 3) {
    fmView();
    toast('Legalább három koppintás kell egy ütemen belül.');
    return;
  }
  fm.rh = P.join('');
  fmNext();
  toast('Megvan a ritmusod. Most ehhez kapsz hangokat.');
}
/* hangszín: a Fülbemászó saját hangja; amit itt választasz, azzal kerül a dallam a dalba is */
const FMH = 'axiom-fulbe-hang';
try {
  fm.sd = localStorage.getItem(FMH);
} catch (e) {}
const sdPat = (v) => {
  try {
    const c = v.split(':');
    if (c[0] == 'c') return BK[+c[1]][2][+c[2]] ? bank(+c[1], +c[2]) : null;
    const u = lib.find((y) => 'u:' + y.id == v);
    return u ? { ...SY0, ...JSON.parse(u.json) } : SP[v] ? { ...SY0, ...SP[v][1] } : null;
  } catch (e) {
    return null;
  }
};
let sdC = ['', null];
const FMB = [2, 3, 4, 6, HG0, HG0 + 2, HG0 + 3, HG0 + 5];

/** sdTone: A Fülbemászó választott hangja. */
function sdTone(o, m, t, d, v) {
  if (v.slice(0, 2) == 'i:') return tone(ac, o, m, t, d, v.slice(2), 0.6, false);
  if (sdC[0] != v) sdC = [v, sdPat(v)];
  if (sdC[1]) synth(ac, o, m, t, d, 0.62, sdC[1], 5);
  else tone(ac, o, m, t, d, 'pluck', 0.6, false);
}

/** sdPut: A választott hang a dal dallamsávjára. */
function sdPut(v) {
  if (v.slice(0, 2) == 'i:') {
    S.inst = v.slice(2);
    return;
  }
  const y = sdPat(v);
  if (!y) return;
  if (S.et == 'mel') {
    S.sy = y;
    S.sn = v;
  } else {
    S.sys.mel = y;
    S.sns.mel = v;
  }
  S.inst = 'my';
}

/** sdList: Hangszerlista a Fülbemászóban. */
function sdList() {
  const e = $('fmh1');
  e.innerHTML =
    '<option value="">A dalom dallamhangja</option>' +
    og(
      'Igazi hangszerek',
      RIG.map(([k, v]) => ['i:' + k, v]),
    ) +
    og(
      'Hangszerek',
      INS.map(([k, v]) => ['i:' + k, v]),
    ) +
    og(
      'Saját mintáim',
      Object.entries(SMP).map(([i, x]) => ['i:smp_' + i, x.name]),
    ) +
    synO().replace(/^<option.*?<\/option>/, '');
  const v = fm.sd == null ? 'i:pluck' : fm.sd;
  e.value = v;
  if (e.selectedIndex < 0) {
    fm.sd = null;
    e.value = 'i:pluck';
  }
  ak.sd = e.value;
  if (e.value.slice(0, 5) == 'i:ri_') riLoad(e.value.slice(2));
  ak.ins = ak.sd ? 'pluck' : '';
}

/** sdSet: Hangszer váltása. */
function sdSet(v) {
  fm.sd = v;
  if (v.slice(0, 5) == 'i:ri_') riLoad(v.slice(2));
  try {
    localStorage.setItem(FMH, v);
  } catch (e) {}
  $('fmh1').value = v;
  ak.sd = v;
  ak.ins = v ? 'pluck' : '';
  if (!akP && ak.M) akPlay();
}
$('fmh1').onchange = (e) => sdSet(e.target.value);
$('fmh2').onclick = () => {
  const A = [...$('fmh1').querySelectorAll('option')]
    .map((o) => o.value)
    .filter(
      (v) =>
        v &&
        (v.slice(0, 5) == 'i:ri_' || Math.random() < 0.35) &&
        v != fm.sd &&
        (v[0] != 'c' || FMB.includes(+v.split(':')[1])) &&
        (v[1] == ':' || v == 'super' || v == 'pluck'),
    );
  sdSet(pick(A));
  toast($('fmh1').selectedOptions[0].text);
};
/* alaphang és skála: a dallam megmarad, csak az új hangsorra kerül */

/** fmRe2: Újraszámolás hangnemváltás után. */
function fmRe2() {
  fm.op = { key: ak.key, scale: ak.scale, C: ak.C, X: ak.X };
  fmFull();
  fmView();
}
$('fmk1').innerHTML = $('akk1').innerHTML;
$('fmk2').innerHTML = $('scale').innerHTML;
$('fmk1').onchange = (e) => {
  ak.key = +e.target.value;
  fmRe2();
};
$('fmk2').onchange = (e) => {
  const a = inAK(() => sc().length);
  ak.scale = e.target.value;
  const b = inAK(() => sc().length),
    T = (N) => N.map((x) => ({ ...x, r: Math.min(2 * b, Math.round((x.r * b) / a)) }));
  if (a != b) {
    const Y = (K) =>
      Object.fromEntries(Object.entries(K || {}).map(([k, N]) => [k, N.map((x) => ({ ...x, r: Math.round((x.r * b) / a) }))]));
    fmAll(T);
    fm.L = fm.L.map((x) => ({ ...x, N: T(x.N), K: Y(x.K) }));
    fm.K = fm.K.map(Y);
  }
  inAK(() => {
    ak.C = ak.C.map((c) => (okD(c) ? c : 0));
  });
  if (new Set(ak.C).size < 2) {
    ak.L = [];
    akGen();
  }
  fmAll((N) => inMag(() => inAK(() => fmFit(N, 0))));
  fmRe2();
};
/* mentett ötletek a Fülbemászóban: meghallgatás, MIDI, dalba, törlés */

/** fmIdeas: A mentett ötletek listája a Fülbemászóban. */
function fmIdeas() {
  const L = akI.filter((x) => x.M && x.M.length);
  $('fmi').innerHTML = L.length
    ? L.map(
        (x) =>
          `<div class="lbi"><span>${x.st ? '★ ' : ''}${esc(x.nm || akName(x))}<small>${LBNN[x.key]} ${esc((SC[x.scale] || SC.minor)[0].toLowerCase())}, ${x.ln || x.n} ütem</small></span><div class="lbb"><button data-fi="${x.id}">Lejátszás</button><button data-im="${x.id}">MIDI</button><button data-iu="${x.id}">Dalba</button><button data-id="${x.id}" aria-label="Ötlet törlése">Törlés</button></div></div>`,
      ).join('')
    : '<p class="hlp" style="margin:0">Itt gyűlik, amit a Mentem az ötletet gombbal elmentesz.</p>';
  fmBtn();
}

/** fmHear: Mentett ötlet lejátszása. */
function fmHear(id) {
  const was = fmRe && fm.pi == id;
  akStop();
  if (was) return;
  const x = akI.find((y) => y.id == id);
  if (!x) return;
  const o = ak;
  ak = {
    ...ak,
    rg: 2,
    ot: 0,
    sd: '',
    ...x,
    scale: SC[x.scale] ? x.scale : 'minor',
    n: x.n == 8 ? 8 : 4,
    lo: (x.ln || x.n) * 8,
    ins: x.sd ? 'pluck' : '',
    M: clone(x.M),
    auto: false,
  };
  fmRe = o;
  fm.pi = id;
  akPlay();
}
/* egy ötlet MIDI-fájlja: külön sáv a dallam, az akkordok és a basszus */

/** akMidi: Egy ötlet MIDI-fájlja három sávval. */
function akMidi(x) {
  const o = ak,
    bars = x.ln || x.n,
    Q = [[], [], []];
  ak = { ...ak, rg: 2, ot: 0, ...x, scale: SC[x.scale] ? x.scale : 'minor' };
  try {
    inAK(() => {
      for (const z of x.M || []) Q[0].push([midi(z.r), 100, z.s, z.s + z.l]);
      for (let b = 0; b < bars; b++) {
        const v = voicL(b % x.n);
        v.slice(1).forEach((m) => Q[1].push([m, 70, b * 8, b * 8 + 8]));
        Q[2].push([v[0] > 47 ? v[0] - 12 : v[0], 85, b * 8, b * 8 + 8]);
      }
    });
  } finally {
    ak = o;
  }
  const vl = (n) => {
      const a = [n & 127];
      while ((n >>= 7)) a.unshift((n & 127) | 128);
      return a;
    },
    u4 = (n) => [n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255],
    trk = (nm, E, end) => {
      const T = [0, 255, 3, nm.length, ...[...nm].map((c) => c.charCodeAt(0))];
      let p = 0;
      for (const [t, , ...d] of E.sort((a, b) => a[0] - b[0] || a[1] - b[1])) {
        T.push(...vl(t - p), ...d);
        p = t;
      }
      T.push(...vl(end - p), 255, 47, 0);
      return [77, 84, 114, 107, ...u4(T.length), ...T];
    },
    us = Math.round(6e7 / S.bpm),
    K = Q.map((N, c) => [N, ['Dallam', 'Akkordok', 'Basszus'][c], c]).filter((z) => z[0].length),
    E = bars * 8 * 240;
  return new Uint8Array([
    77,
    84,
    104,
    100,
    0,
    0,
    0,
    6,
    0,
    1,
    0,
    K.length + 1,
    1,
    224,
    ...trk('Purple Axiom', [[0, 0, 255, 81, 3, us >> 16, (us >> 8) & 255, us & 255]], E),
    ...K.flatMap(([N, nm, c]) =>
      trk(
        nm,
        N.flatMap(([m, v, a, b]) => [
          [a * 240, 1, 144 + c, m, v],
          [b * 240 - 1, 0, 128 + c, m, 0],
        ]),
        E,
      ),
    ),
  ]);
}
const akFile = (x) =>
  ('Otlet ' + akName(x) + ' ' + S.bpm + ' BPM')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9 ._-]/g, '')
    .replace(/ +/g, ' ');

/** akMid: Az ötlet MIDI letöltése. */
async function akMid(id) {
  const x = akI.find((y) => y.id == id);
  if (!x) return;
  const f = akFile(x),
    b = akMidi(x);
  if (window.claude) await save(f + '.zip', zip(f + '.mid', b));
  else await save(f + '.mid', b);
  toast($('msg').textContent || 'Kész: ' + f);
}
document.addEventListener('click', (e) => {
  const d = e.target.dataset || {};
  if (d.im) akMid(d.im);
  if (d.fi) fmHear(d.fi);
  if (d.iu) {
    const x = akI.find((y) => y.id == d.iu);
    if (x) fmDo(akUse, x);
  }
  if (d.id && e.target.closest('#fmi') && sure(e.target)) {
    akI = akI.filter((y) => y.id != d.id);
    akKeep();
    fmIdeas();
  }
});
/* ha egy mentett ötlet szól, bármely más művelet előtt visszaáll a saját munkád */
for (const k of ['click', 'change', 'input'])
  $('fm').addEventListener(
    k,
    (e) => {
      if (fmRe && e.target.id != 'fmp' && !e.target.dataset.fi) akStop();
    },
    true,
  );
/* emlékpróba: két perc múlva megkérdezi, megmaradt-e a dallam */
let fmRe = null;
/** fmAsk: Az emlékpróba kérdése. */
function fmAsk() {
  if (!fmQ || Date.now() < fmQ.t || on || akP || document.hidden || !$('hm').hidden || !$('en').hidden || !$('jp').hidden) return;
  $('fmq').hidden = false;
}
setInterval(fmAsk, 2000);
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-fm]')) fmOpen();
});
$('fmx').onclick = fmClose;
$('fmp').onclick = () => {
  if (!akP && !ak.M) return fmNext();
  akPlay();
};
$('fmj').onclick = fmLike;
$('fmu').onclick = fmNext;
$('fmr').onclick = () => {
  if (fm.rh) {
    fm.rh = null;
    fmNext();
    return;
  }
  fm.tap = { T: [] };
  fm.cur = -1;
  ak.M = null;
  ak.lo = 16;
  $('fmn').textContent = 'Kopogd a ritmust a dobra, egy ütemen át.';
  if (!akP) akPlay();
  fmView();
};
$('fmb').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  fmTap();
});
$('fmb').addEventListener('keydown', (e) => {
  if ((e.key == ' ' || e.key == 'Enter') && !e.repeat) {
    e.preventDefault();
    fmTap();
  }
});
$('fmc').onclick = () => {
  ak.L = [0, 1, 2, 3].map((q) => fm.K.some((K) => Object.keys(K).some((b) => b < fm.ln && b % 4 == q)));
  if (ak.L.every(Boolean)) {
    ak.L = [];
    toast('A lezárt ütemek mind a négy akkordot tartják. Nyiss ki néhányat.');
    return;
  }
  akGen();
  fm.op = { key: ak.key, scale: ak.scale, C: ak.C, X: ak.X };
  ak.L = [];
  fmAll((N) => inMag(() => inAK(() => fmFit(N, 0))));
  fmFull();
  fmView();
};
$('fm').addEventListener('click', (e) => {
  const a = e.target.closest('[data-fl]'),
    b = e.target.closest('[data-ff]');
  if (a) fmBack(fm.L[+a.dataset.fl]);
  const k = e.target.closest('[data-fk]'),
    l = e.target.closest('[data-fb]'),
    c = e.target.closest('[data-fc]');
  if (k) fmLockAll(+k.dataset.fk);
  else if (l) fmLock(fm.cur, +l.dataset.fb);
  else if (b) fmPick(+b.dataset.ff);
  else if (c && +c.dataset.fc != fm.cur) fmPick(+c.dataset.fc);
});
/* hossz és hangterjedelem; a magból újraszámol, a lejátszás az elejéről folytatódik */
$('fmf').addEventListener('click', (e) => {
  const a = e.target.dataset.fln,
    b = e.target.dataset.foc;
  if (!a && !b) return;
  if (a) fm.ln = +a;
  if (b) fm.oc = +b;
  fm.cur = Math.max(0, fm.cur);
  fmForms();
  fmSet(fm.F[fm.cur], fm.ln * 8);
  fmView();
});
/* lejátszótű a szóló dallamon */

/** fmHead: Lejátszótű mozgatása. */
function fmHead() {
  requestAnimationFrame(fmHead);
  const f = !$('fm').hidden,
    a = !$('ak').hidden;
  if (!f && !a) return;
  let H = [],
    p = -1;
  const E = ak.lo || ak.n * 8;
  if (akP && !(fmRe && f)) {
    p = akP.i - (akP.nx - ac.currentTime + (ac.outputLatency || 0)) / st();
    p = ((p % E) + E) % E;
  }
  if (a) H = [[document.querySelector('#akm .fmh'), p / E]];
  else {
    const Z = document.querySelectorAll(`#fmg [data-fc="${fm.cur}"] .fmh`),
      L = Math.min(64, E);
    Z.forEach((z, i) => H.push([z, p >> 6 == i || L < 64 ? (p % L) / L : -1]));
  }
  for (const [z, x] of H)
    if (z) {
      const v = p >= 0 && x >= 0;
      z.style.opacity = v ? 1 : 0;
      if (v) z.style.left = x * 100 + '%';
    }
}
requestAnimationFrame(fmHead);
['fm1', 'fm2', 'fm3'].forEach(
  (id, i) =>
    ($(id).oninput = (e) => {
      fm.sl[i] = +e.target.value;
      fmForms();
      fmView();
    }),
);
$('fme').onclick = () => {
  if (akAdd(fmIdea())) {
    fmIdeas();
    toast('Elmentve. Lent, az Ötleteim között találod.');
  }
};
$('fmd').onclick = () => fmDo(akSong);
$('fmo').onclick = () => fmDo(akUse);
$('fmw').onclick = () => {
  const x = fmIdea();
  akAdd(x);
  fmIdeas();
  fmQ = {
    t: Date.now() + 12e4,
    x,
    seed: { N: clone(fm.seed), i: Math.max(0, fm.cur), rs: fm.R[Math.max(0, fm.cur)], K: clone(fm.K[Math.max(0, fm.cur)]) },
  };
  toast('Rendben. Két perc múlva megkérdezem, emlékszel-e rá.');
};
$('fmq').onclick = (e) => {
  const k = e.target.dataset.q;
  if (!k || !fmQ) return;
  const { x, seed } = fmQ;
  if (k == 'y' || k == 'n') $('fmq').hidden = true;
  if (k == 'h') {
    akStop();
    fmRe = ak;
    ak = { ...ak, rg: 2, ot: 0, ...x, n: 4, lo: (x.ln || 4) * 8, ins: 'pluck', M: clone(x.M), auto: false };
    akPlay();
    const P = akP;
    setTimeout(
      () => {
        if (akP == P) akStop();
      },
      Math.min(64, (x.ln || 4) * 8) * st() * 1e3 + 300,
    );
    return;
  }
  akStop();
  if (k == 'y') {
    const h = JSON.stringify(x.M);
    akI = akI.map((y) => (JSON.stringify(y.M) == h ? { ...y, st: 1 } : y));
    akKeep();
    toast('Akkor ez jó dallam. Csillagot kapott az Ötleteim között.');
  }
  if (k == 'n') {
    fmOpen(x);
    fm.L = [seed, ...fm.L].slice(0, 6);
    fm.sl = [Math.max(0, fm.sl[0] - 30), fm.sl[1], Math.max(0, fm.sl[2] - 20)];
    fmBack(seed);
    toast('Egyszerűsítettem rajta. Hallgasd meg így.');
  }
  fmQ = null;
};
