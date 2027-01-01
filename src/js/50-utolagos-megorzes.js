/* utólagos megőrzés: minden zongorán vagy párnán játszott hangot megjegyez, felvétel nélkül is */
let CL = [],
  CD = [];

/** capPos: Hol tart a zene, amikor egy hang megszólal. */
const capPos = (t) => {
  if (!on || !q.length) return null;
  let a = q[0];
  for (const y of q) if (y[1] <= ac.currentTime) a = y;
  return a[0] + Math.max(0, (t - a[1]) / st());
};

/** capLog: Lejátszott hang megjegyzése. */
function capLog(m) {
  const t = qTime();
  CL.push({ m, t, p: capPos(t), d: 0, song: S.mode == 'song' });
  if (CL.length > 400) CL.shift();
  capView();
}

/** capHit: Leütött dobpárna megjegyzése. */
function capHit(k, t) {
  CD.push({ k, t, p: capPos(t) });
  if (CD.length > 600) CD.shift();
  capView();
}
addEventListener('pointerup', () => {
  const x = CL[CL.length - 1];
  if (x && !x.d && ac) x.d = Math.max(0.05, ac.currentTime - x.t);
});
/* az utolsó összefüggő játék: két ütemnél hosszabb szünet új játékot kezd, és legfeljebb 8 ütem marad */

/** capTake: Az utolsó összefüggő játék kiválasztása. */
function capTake(L) {
  if (!L.length) return [];
  const bar = st() * 8,
    o = [L[L.length - 1]];
  for (let i = L.length - 2; i >= 0; i--) {
    if (o[0].t - L[i].t > bar * 2.05 || (!!L[i].p != !!o[0].p && (L[i].p == null) != (o[0].p == null))) break;
    o.unshift(L[i]);
  }
  const e = o[o.length - 1].t;
  return o.filter((x) => x.t > e - bar * 8);
}

/** nearR: A hanghoz legközelebbi sor a skálában. */
const nearR = (m) => {
  let r = 0,
    d = 99;
  for (let i = 0; i < rows(); i++) {
    const v = midi(i) - m,
      z = Math.abs(v) + (v % 12 ? 0 : -30);
    if (z < d) {
      d = z;
      r = i;
    }
  }
  if ((midi(r) - m) % 12) {
    d = 99;
    for (let i = 0; i < rows(); i++) {
      const z = Math.abs(midi(i) - m);
      if (z < d) {
        d = z;
        r = i;
      }
    }
  }
  return r;
};

/** capNotes: A megjegyzett játék rácsra igazítása. */
function capNotes() {
  const T = capTake(CL);
  if (!T.length) return null;
  const n = S.bars * 8,
    s0 = T[0],
    p0 = s0.p == null ? 0 : s0.song ? s0.p % 8 : s0.p % n,
    A = T.map((x) => ({
      s: Math.round(p0 + (x.t - s0.t) / st()),
      m: x.m,
      l: Math.max(1, Math.min(8, Math.round((x.d || st()) / st()))),
    })),
    end = A[A.length - 1].s,
    by = new Map();
  for (const x of A) {
    if (x.s <= end - n) continue;
    const k = ((x.s % n) + n) % n,
      y = by.get(k);
    if (!y || y.a != x.s || x.m > y.m) by.set(k, { a: x.s, m: x.m, l: x.l });
  }
  const N = [...by].sort((a, b) => a[0] - b[0]).map(([s, x]) => ({ s, r: nearR(x.m), l: x.l }));
  N.forEach((x, i) => {
    x.l = Math.min(x.l, (N[i + 1] ? N[i + 1].s : n) - x.s);
  });
  return N;
}

/** capMel: Az utolsó játék megőrzése dallamként. */
function capMel() {
  if (CL.length < 2) {
    toast('Előbb játssz pár hangot a zongorán vagy a párnákon.');
    return false;
  }
  push();
  const was = S.nt;
  if (was != 'mel') setNT('mel');
  const N = capNotes();
  S.notes = N;
  S.mel = true;
  const p = S.parts.find((p) => p.id == S.pid);
  CL = [];
  keyM = {};
  draw();
  capView();
  toast(
    `Megőriztem: ${N.length} hang${S.parts.length > 1 ? ' ebben a részben: ' + p.name : ''}. A Vissza gomb visszahozza az előző dallamot.`,
  );
  return true;
}

/** capDrum: Az utolsó dobolás megőrzése a dobrácson. */
function capDrum() {
  const T = capTake(CD);
  if (T.length < 2) {
    toast('Előbb játssz pár ütést a dobpárnákon.');
    return false;
  }
  push();
  const s0 = T[0],
    p0 = s0.p == null ? 0 : s0.p % 8,
    A = T.map((x) => [Math.round((p0 + (x.t - s0.t) / st()) * 2), x.k]),
    nb = (A[A.length - 1][0] >> 4) - (A[0][0] >> 4) + 1,
    c = {};
  for (const [s, k] of A) {
    const y = k + '_' + (s & 15);
    (c[y] = c[y] || new Set()).add(s >> 4);
  }
  const need = Math.max(1, Math.ceil(nb / 2)),
    R = Array.from({ length: 5 }, () => Array(16).fill('0'));
  let n = 0;
  for (const y in c)
    if (c[y].size >= need) {
      const [k, s] = y.split('_').map(Number);
      R[k][s] = '1';
      n++;
    }
  if (!n)
    for (const y in c) {
      const [k, s] = y.split('_').map(Number);
      R[k][s] = '1';
      n++;
    }
  const used = new Set(T.map((x) => x.k));
  S.beat = S.beat.map((b, i) => (used.has(i) ? R[i].join('') : b));
  S.di = -1;
  S.drum = true;
  CD = [];
  touch('drum');
  keyM = {};
  draw();
  capView();
  toast(`Megőriztem ${n} dobütést. A többi dobsor megmaradt.`);
  return true;
}

/** capView: A megőrző gombok felirata. */
function capView() {
  const a = CL.length,
    b = CD.length;
  $('cpm').textContent = a > 1 ? `Megőrzöm, amit játszottam (${Math.min(a, capTake(CL).length)} hang)` : 'Megőrzöm, amit játszottam';
  $('cpm').classList.toggle('main', a > 1);
  if ($('jp').hidden) return;
  $('jpq').style.visibility = LPR ? 'hidden' : '';
  if (jpM == 'sc') {
    const n = scLog.length;
    $('jpk').hidden = false;
    $('jpk').textContent = n > 3 ? `Elmentem dalnak (${n} ütem)` : 'Válts jeleneteket, és dal lesz belőle';
    $('jpk').classList.toggle('on', n > 3);
    return;
  }
  if (jpM == 'mel' && (cqOn || cqL)) {
    $('jpk').hidden = false;
    $('jpk').textContent = cqL ? 'Megtartom rétegként' : 'Játssz, én válaszolok';
    $('jpk').classList.toggle('on', !!cqL);
    return;
  }
  const d = jpM == 'drum',
    n = d ? b : a;
  $('jpk').hidden = jpM == 'acc';
  $('jpk').textContent = n > 1 ? `Megőrzöm, amit játszottam (${capTake(d ? CD : CL).length})` : 'Játssz, és utólag is megőrizheted';
  $('jpk').classList.toggle('on', n > 1);
}
$('cpm').onclick = () => {
  if (capMel() && !on) play(S.mode == 'song' ? curS() : 0);
};
$('jpk').onclick = () => {
  if (jpM == 'sc') return scSave();
  if (jpM == 'mel' && (cqOn || cqL)) return cqKeep();
  (jpM == 'drum' ? capDrum : capMel)();
  jpSync();
};
/* a szerkesztett rész első helye a dalban */

/** curS: A szerkesztett rész első helye a dalban. */
const curS = () => {
  const k = clipsNow()
    .filter((k) => k.p == S.pid)
    .sort((a, b) => a.s - b.s)[0];
  return k ? k.s : 0;
};
/* dallamváltozatok: nyolc rokon ötlet a mostani dallamból; az eredeti mindig visszahozható */
const VRN = ['Díszített', 'Ritkított', 'Más befejezés', 'Tükörkép', 'Eltolt', 'Kérdés és válasz', 'Emelkedő', 'Új ritmus'];
let vrS = null;

/** nKey: Egy dallam ujjlenyomata összehasonlításhoz. */
const nKey = (N) =>
  [...N]
    .sort((a, b) => a.s - b.s || a.r - b.r)
    .map((x) => x.s + ',' + x.r + ',' + x.l)
    .join(';');

/** vrFix: Változat rendbetétele: sorrend, hossz, akkordhoz igazítás. */
function vrFix(N, n) {
  const by = new Map();
  for (const x of N) if (x.s >= 0 && x.s < n && !by.has(x.s)) by.set(x.s, { s: x.s, r: cl(x.r), l: Math.max(1, x.l) });
  const o = [...by.values()].sort((a, b) => a.s - b.s);
  o.forEach((x, i) => {
    x.l = Math.min(x.l, (o[i + 1] ? o[i + 1].s : n) - x.s);
    if (x.s % 8 == 0 && x.l > 1) x.r = snap(x.r, x.s >> 3);
  });
  return o;
}

/** vrMake: Egy dallamváltozat elkészítése. */
function vrMake(i, O) {
  const n = S.bars * 8,
    N = O.map((x) => ({ s: x.s, r: x.r, l: x.l })).sort((a, b) => a.s - b.s),
    H = n / 2,
    R = () => pick([-1, 1]);
  let o = N;
  if (i == 0)
    o = N.flatMap((x, k) =>
      x.l >= 2 && (x.l >= 3 || rnd(2))
        ? [
            { ...x, l: x.l - 1 },
            { s: x.s + x.l - 1, l: 1, r: N[k + 1] ? x.r + (Math.sign(N[k + 1].r - x.r) || R()) : x.r + R() },
          ]
        : [x],
    );
  if (i == 1) {
    o = N.filter((x, k) => !k || x.s % 8 == 0 || x.l >= 3 || (x.s % 4 == 0 && rnd(3)));
    if (o.length > N.length * 0.8) o = N.filter((x, k) => k % 3 != 2);
    o.forEach((x, k) => (x.l = Math.min((o[k + 1] ? o[k + 1].s : n) - x.s, x.l + 2)));
  }
  if (i == 2)
    for (const e of n > 16 ? [H, n] : [n]) {
      const T = N.filter((x) => x.s >= e - 8 && x.s < e);
      T.forEach((x, k) => (x.r += (k < T.length / 2 ? 1 : 2) * R()));
      const z = T[T.length - 1];
      if (z) z.r = snap(z.r, z.s >> 3);
    }
  if (i == 3) {
    const R0 = N.map((x) => x.r).sort((a, b) => a - b),
      c = R0[R0.length >> 1];
    N.forEach((x) => (x.r = 2 * c - x.r));
    const lo = Math.min(...N.map((x) => x.r)),
      hi = Math.max(...N.map((x) => x.r)),
      d = lo < 0 ? -lo : hi > rows() - 1 ? rows() - 1 - hi : 0;
    N.forEach((x) => (x.r += d));
  }
  if (i == 4) {
    const d = pick([1, 1, 2, -1]);
    o = N.map((x) => ({ ...x, s: (x.s + d + n) % n }));
  }
  if (i == 5) {
    const A = N.filter((x) => x.s < H);
    o = A.concat(A.map((x) => ({ ...x, s: x.s + H })));
    const T = o.filter((x) => x.s >= n - Math.min(16, H)),
      k = Math.ceil(T.length / 2);
    T.slice(-k).forEach((x, j) => (x.r += j % 2 ? -1 : -2));
    const z = o[o.length - 1];
    if (z) {
      let b = z.r,
        m = 99;
      for (let r = 0; r < rows(); r++)
        if (r % sc().length == 0 && Math.abs(r - z.r) < m) {
          m = Math.abs(r - z.r);
          b = r;
        }
      z.r = b;
      z.l = Math.max(z.l, 2);
    }
  }
  if (i == 6) N.forEach((x) => (x.r += ((x.s >> 4) % 4) % 2 ? pick([2, 2]) : 0));
  if (i == 6 && n <= 16) N.forEach((x) => (x.r += x.s >= 8 ? 2 : 0));
  if (i == 7) {
    const P = pick(MOT[N.length / S.bars > 2 ? 'mel' : 'min']);
    o = [];
    let k = 0;
    for (let b = 0; b < n; b += 16) for (const [s, l] of P) if (b + s < n) o.push({ s: b + s, l, r: N[k++ % N.length].r });
  }
  return vrFix(o, n);
}

/** vrGo: Nyolc változat készítése. */
function vrGo() {
  const O = clone(notesOf(S.nt));
  if (O.length < 3) {
    $('vrm').textContent = 'Előbb kell egy legalább három hangból álló dallam.';
    return;
  }
  const k0 = nKey(O),
    same = S.parts.filter((p) => inPart(p.id, () => nKey(notesOf(S.nt))) == k0).map((p) => p.id),
    seen = new Set([k0]),
    L = VRN.map((_, i) => {
      let b = null;
      for (let q = 0; q < 12; q++) {
        const v = vrMake(i, O),
          k = nKey(v);
        b = b || v;
        if (!seen.has(k) && v.length > 1) {
          seen.add(k);
          return v;
        }
      }
      return b;
    });
  vrS = { nt: S.nt, pid: S.pid, O, L, same, bars: S.bars };
  $('vrm').textContent = 'Koppints egy változatra, és rögtön azt hallod.';
  vrView();
}

/** vrPut: Egy változat betétele és megszólaltatása. */
function vrPut(i) {
  const N = i < 0 ? vrS.O : vrS.L[i],
    t = vrS.nt;
  push();
  for (const p of S.parts)
    if (vrS.same.includes(p.id))
      inPart(p.id, () => {
        if (p.id == S.pid) S.notes = clone(N);
      });
  for (const p of S.parts)
    if (p.id != S.pid && vrS.same.includes(p.id)) {
      const d = PD(p.id);
      if (t == d.nt || t == S.nt) d.notes = clone(N);
      else {
        d.xn = d.xn || {};
        d.xn[t] = clone(N);
      }
    }
  if (t == 'mel' && slowP().length && mainP() && vrS.same.includes(mainP().id)) slowSet('mel');
  keyM = {};
  if (bus && bus.cov) bus.cut();
  draw();
  $('vrm').textContent =
    (i < 0 ? 'Az eredeti dallam' : VRN[i]) + ' szól' + (vrS.same.length > 1 ? ', a dal ' + vrS.same.length + ' részében' : '') + '.';
  if (!on) play(S.mode == 'song' ? curS() : 0);
}

/** vrView: A változatok kirajzolása. */
function vrView() {
  if (vrS && (vrS.nt != S.nt || vrS.pid != S.pid || vrS.bars != S.bars)) vrS = null;
  $('vrg').textContent = vrS ? 'Másik nyolc' : 'Nyolc változat ebből';
  $('vrl').hidden = !vrS;
  if (!vrS) {
    $('vrl').innerHTML = '';
    return;
  }
  const k = nKey(S.notes);
  $('vrl').innerHTML = [['Eredeti', vrS.O, -1], ...VRN.map((n, i) => [n, vrS.L[i], i])]
    .map(([n, N, i]) => {
      const z = nKey(N) == k,
        r = N.map((x) => x.r),
        lo = Math.min(...r),
        h = Math.max(1, Math.max(...r) - lo),
        W = S.bars * 8;
      return `<button data-vr="${i}" class="${z ? 'on' : ''}" aria-pressed="${z}"><svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">${N.map((x) => `<rect x="${((x.s / W) * 100).toFixed(1)}" y="${(25 - ((x.r - lo) / h) * 23).toFixed(1)}" width="${Math.max(1.4, (x.l / W) * 100 - 0.6).toFixed(1)}" height="3.4"/>`).join('')}</svg>${n}</button>`;
    })
    .join('');
}
