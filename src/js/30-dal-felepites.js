const LAY = { s: [8, 16, 8, 4, 16, 8, 8, 4, 16, 8], m: [16, 16, 8, 8, 16, 8, 16, 8, 16, 16], l: [32, 16, 16, 8, 32, 16, 16, 8, 32, 16] };

/** tile: Egy rövid minta ismétlése hosszabb részben. */
const tile = (N, from, to) => {
  const o = [];
  for (let b = 0; b < to; b += from)
    N.forEach((x) => {
      if (x.s + b * 8 < to * 8) o.push({ ...x, s: x.s + b * 8, l: Math.min(x.l, to * 8 - x.s - b * 8) });
    });
  return o;
};

/** setN: Hangok beírása egy rész egyik sávjába. */
function setN(id, t, N) {
  const d = PD(id),
    m = tile(N, 8, d.bars);
  if (t == S.nt) d.notes = m;
  else {
    d.xn = d.xn || {};
    d.xn[t] = m;
  }
}
/* egy sáv frázisa egyszer készül el, és minden rész ezt játssza: ettől lesz egységes a dal */
/* visszatérő rész kis eltéréssel: a téma marad, a mondatok vége, a ritmus és a basszus utolsó hangja más */
/* elmosott határok: egy hang átlóg a következő részbe, egy másik előbb belép, vagy egy ütemre kihagy. A drop kezdete éles marad */

/** blur: Finom átmenetek a részek között: a sávok kicsit előbb vagy később lépnek be. */
function blur(K, sec) {
  const tr = K.filter((k) => k.t != 'fx' && k.t != 'drum'),
    busy = (t, a, b, me) => K.some((k) => k != me && k.t == t && k.s < b && k.s + k.l > a),
    end = sec[sec.length - 1].s + sec[sec.length - 1].l;
  sec.forEach((x, i) => {
    const b = x.s;
    if (!i || /^(Drop|Refrén)/.test(x.n)) return;
    const E = tr.filter((k) => k.s + k.l == b),
      T = tr.filter((k) => k.s == b),
      out = E.filter((k) => !busy(k.t, b, b + 2, k)),
      inn = T.filter((k) => !busy(k.t, b - 2, b, k) && PD(k.p)),
      thru = E.filter((k) => k.l > 4 && k.t != 'bass' && T.some((q) => q.t == k.t));
    if (out.length && rnd(5)) {
      const k = pick(out),
        n = k.t == 'bass' ? 1 : pick([1, 2]);
      if (k.s + k.l + n <= end) k.l += n;
    }
    if (inn.length && rnd(5)) {
      const k = pick(inn),
        n = pick([1, 2]),
        B = PD(k.p).bars;
      k.s -= n;
      k.l += n;
      k.o = ((k.o || 0) - n + B * 4) % B;
    }
    if (thru.length && rnd(2)) {
      const k = pick(thru);
      k.l -= 1;
    }
  });
}
/* a dallam mondatvégeinek apró változata az utolsó dropban vagy refrénben */

/** bend: A mondatvégek apró átírása, hogy az ismétlés ne legyen ugyanolyan. */
function bend(t) {
  const N = notesOf(t),
    r = (S.xt.find((x) => x.id == t) || {}).role;
  if (r == 'ctr') return;
  let c = 0;
  for (const x of N) {
    const b = x.s >> 3,
      e = b % 4 == 3 || b >= 6;
    if (e && x.s % 8 && (r == 'arp' ? hsh(x.s) < 0.3 : hsh(x.s + x.r) < 0.75)) {
      const y = snap(cl(x.r + (x.r > rows() * 0.7 ? -2 : 2)), b);
      if (y != x.r) {
        x.r = y;
        c++;
      }
    }
  }
  if (!c && N.length && r != 'arp') {
    const x = N[N.length - 1];
    x.r = snap(cl(x.r + (x.r > rows() * 0.7 ? -3 : 3)), x.s >> 3);
  }
}
/* dallam pontozása: ismétlődő ritmus, énekelhető lépések, egy jól hallható ugrás, levegő, nyugvópont a végén */

/** mScore: Dallam pontozása: ismétlődő ritmus, lépések, levegő, nyitott kérdés és lezárt felelet. */
function mScore(N, n = 64) {
  if (N.length < 4) return -9;
  const B = n >> 3,
    rh = (b) =>
      N.filter((x) => x.s >> 3 == b)
        .map((x) => x.s % 8)
        .join(),
    R = N.map((x) => x.r),
    rg = Math.max(...R) - Math.min(...R);
  let v = 0,
    st1 = 0,
    lp = 0,
    big = 0,
    rep = 0,
    gap = 0;
  for (let i = 1; i < N.length; i++) {
    const g = Math.abs(R[i] - R[i - 1]);
    g && g < 3 ? st1++ : g > 7 ? big++ : g > 2 && lp++;
    if (!g) rep++;
    if (N[i].s - (N[i - 1].s + N[i - 1].l) >= 2) gap++;
  }
  const m = N.length - 1;
  let same = 0,
    tot = 0;
  for (let b = 2; b < B; b++) {
    tot++;
    if (rh(b) == rh(b - 2) || (b > 3 && rh(b) == rh(b - 4))) same++;
  }
  v += 3 * (tot ? same / tot : 0);
  const d = N.length / B;
  v -= Math.abs(d - 3.6) * 0.5;
  v += 1.6 * Math.min(0.6, st1 / m) - (2.5 * big) / m - 1.8 * Math.max(0, rep / m - 0.35);
  v += lp / m > 0.08 && lp / m < 0.5 ? 0.8 : 0;
  v -= Math.abs(rg - 7) * 0.16;
  v += Math.min(3, gap) * 0.45;
  const e = N[N.length - 1];
  v += fits(e.r, Math.min(B - 1, e.s >> 3)) ? 0.6 : -0.6;
  v += (new Set(N.map((x) => (x.s >> 4) + ':' + x.r)).size / N.length) * 0.8;
  const top = R.indexOf(Math.max(...R));
  v += R.filter((r) => r == R[top]).length <= B / 2 ? 0.4 : -0.3;
  const Ln = sc().length,
    mid = N.filter((x) => x.s < n / 2).pop();
  v += e.r % Ln == 0 ? 0.5 : 0;
  v += mid && mid.r % Ln != 0 ? 0.4 : 0;
  return v;
}
/* azonos akkordmenetű részek egy dallamot kapnak; a legjobb jelölt marad */

/** mGrp: Az azonos akkordmenetű részek csoportjai. */
const mGrp = () => {
  const m = new Map();
  for (const p of S.parts) {
    if (p.slow) continue;
    const d = PD(p.id),
      k = cKey(d);
    m.has(k) ? m.get(k).push(p) : m.set(k, [p]);
  }
  return [...m.values()];
};

/** inEight: Művelet futtatása nyolcütemes keretben. */
const inEight = (id, fn) => {
  const o = S,
    d = PD(id);
  S = {
    ...S,
    ...d,
    bars: 8,
    chords: Array.from({ length: 8 }, (_, i) => d.chords[i % d.chords.length]),
    cx: Array.from({ length: 8 }, (_, i) => (d.cx || [])[i % d.chords.length] || ''),
  };
  try {
    return fn();
  } finally {
    S = o;
  }
};

/** newMel: Több dallamot készít, és a legjobb pontszámút adja vissza. */
const newMel = (id, n = 10) =>
  inEight(id, () => {
    const min = /^(min|riff)$/.test(((ST[S.style] || ST.pop)[15] || {}).form || '') || S.style == 'sj5';
    let b = null,
      bs = -1e9;
    for (let i = 0; i < (min ? 1 : n); i++) {
      const N = clone(genFor('mel')),
        v = mScore(N) + Math.random() * 0.5;
      if (v > bs) {
        bs = v;
        b = N;
      }
    }
    return b;
  });

/** mTwin: Második csúcspont-e ez a rész. */
const mTwin = (p) => /^(Drop 2|Refrén 3)$/.test(p.name);
/* a kiállás akkordjai és dallama fele olyan gyorsan haladnak, ettől nagyobbat szól utána a csúcspont */

/** slowP: A fele olyan gyors akkordváltású részek. */
const slowP = () => S.parts.filter((p) => p.slow),
  /** mainP: Az első rendes tempójú rész. */
  mainP = () => S.parts.find((p) => !p.slow);

/** slowCh: A kiállás akkordjai a fő menetből, fele olyan gyorsan. */
function slowCh() {
  const m = mainP();
  if (m)
    for (const p of slowP()) {
      const a = PD(m.id),
        d = PD(p.id);
      d.chords = Array.from({ length: d.bars }, (_, i) => a.chords[(i >> 1) % a.chords.length]);
      d.cx = Array.from({ length: d.bars }, (_, i) => (a.cx || [])[(i >> 1) % a.chords.length] || '');
    }
}

/** slowSet: Egy sáv hangjai a lassú kiálláshoz igazítva. */
function slowSet(t) {
  const m = mainP();
  if (m)
    for (const p of slowP()) {
      const N = inPart(m.id, () => clone(notesOf(t)));
      inPart(p.id, () => {
        const n = S.bars * 8,
          M = t == 'mel' ? N.filter((x) => x.s < n / 2).map((x) => ({ ...x, s: x.s * 2, l: x.l * 2 })) : N;
        M.forEach((x) => {
          if (x.s % 8 == 0 || x.l >= 4) x.r = snap(cl(x.r), x.s >> 3);
        });
        setN(p.id, t, M);
      });
    }
}
/* halk pergők a fő ütések közé, és a stílushoz illő időzítés */

/** ghostAll: Halk pergők elhelyezése az egész dalban. */
function ghostAll() {
  const G = genreOf(S.style),
    V = PD(S.parts[0].id).beat,
    free = [3, 6, 7, 9, 10, 11, 14, 15].filter((z) => ![0, 1, 3].some((j) => (V[j] || '')[z] == '1')).sort(() => Math.random() - 0.5);
  S.ca = G == 'house' || G == 'trance' || G == 'techno' ? 1 : 0;
  S.lz = { techno: -22, trance: -28, house: 26, minim: 18, sajat: 20, hip: 30 }[G] ?? 14;
  for (const p of S.parts) {
    if (!/Groove|Drop|Verze|Refrén|Téma/.test(p.name)) continue;
    const d = PD(p.id),
      b = [...d.beat];
    if (!/1/.test(b[0]) || !/1/.test(b[2])) continue;
    const n = (/Drop|Refrén/.test(p.name) ? 3 : 2) - (G == 'minim' ? 1 : 0),
      a = [...(b[1] || Z0)];
    free.slice(0, n).forEach((z) => {
      if (a[z] == '0') a[z] = '2';
    });
    b[1] = a.join('');
    d.beat = b;
  }
}
/* befejezés: az utolsó nyolc ütemben egyre rövidebb részlet ismétlődik, közben fogynak a sávok; L: a sávok abban a sorrendben, ahogy maradnak */

/** endLoop: Befejezés egyre rövidebb ismétléssel. */
function endLoop(c, s, l, L) {
  const E = Math.min(8, l),
    g = l - E;
  L.forEach(([t, p]) => c(t, p, s, g, t == 'drum' ? { f: 1 } : {}));
  let q = s + g;
  (E == 8 ? [2, 2, 1, 1, 1, 1] : Array(E).fill(1)).forEach((n, i) => {
    L.slice(0, Math.max(2, L.length - (i >> 1))).forEach(([t, p]) => c(t, p, q, n));
    q += n;
  });
}

/** setMel: Dallam beírása az egész dalba. */
function setMel(I) {
  mGrp().forEach((g, i) => {
    const N = I[i % I.length];
    for (const p of g) {
      setN(p.id, 'mel', clone(N));
      if (mTwin(p)) inPart(p.id, () => bend('mel'));
    }
  });
  slowSet('mel');
  answer();
}

/** curMel: A dal mostani dallama. */
const curMel = () =>
  mGrp().map((g) => {
    const p = g.find((x) => !mTwin(x)) || g[0];
    return inPart(p.id, () => clone(notesOf('mel')));
  });
/* felelgetés: ahol a dallam mozog, az arpeggio elhallgat, a szünetekben válaszol. Az utolsó csúcsponton mindenki együtt szól */

/** answer: Az arpeggio elhallgat, ahol a dallam mozog, és a szünetekben válaszol. */
function answer() {
  const A = (S.xt.find((x) => x.role == 'arp') || {}).id;
  if (!A || !S.fo || (S.lock && S.lock[A])) return;
  S.ax = S.ax || {};
  for (const p of S.parts)
    if (/^(Drop|Refrén|Téma)$/.test(p.name))
      inPart(p.id, () => {
        const full = S.ax[p.id] || (S.ax[p.id] = clone(notesOf(A))),
          M = notesOf('mel'),
          n = S.bars * 8,
          hit = Array(n >> 2).fill(0);
        for (const x of M) for (let i = x.s; i < Math.min(n, x.s + Math.min(x.l, 3)); i++) hit[i >> 2]++;
        let K = full.filter((x) => hit[x.s >> 2] < 2);
        if (K.length < full.length * 0.22) K = full.filter((x) => (x.s >> 3) % 2 == 1 && x.s % 8 >= 2);
        setN(p.id, A, K);
      });
}

/** twin: Egy rész enyhén átírt másolata. */
function twin(id, name) {
  const d = clone(PD(id)),
    n = 'p' + nid();
  S.parts.push({ id: n, name, d });
  const o = S.dv && S.dv.length ? S.dv.map((x, i) => i).filter((i) => i != d.di && i != 1) : [];
  if (o.length && d.di >= 0) {
    const i = pick(o),
      k = d.beat[0];
    d.beat = [...S.dv[i].b];
    if (/^1000100010001000$/.test(k)) d.beat[0] = k;
    d.di = i;
  }
  inPart(n, () => MEL().forEach(bend));
  if (d.bs && d.bs.n) {
    const q = [...d.bs.n];
    for (const i of [14, 15, 11, 10])
      if (q[i] != '.') {
        q[i] = q[i] == '4' ? '2' : '4';
        break;
      }
    d.bs = { ...d.bs, n: q.join('') };
  }
  return n;
}

/** phrase: Új nyolcütemes anyag egy sávnak. */
function phrase(t) {
  const o = S,
    d = PD(S.parts[0].id);
  S = { ...S, bars: 8, chords: Array.from({ length: 8 }, (_, i) => d.chords[i % d.chords.length]) };
  try {
    return clone(genFor(t));
  } finally {
    S = o;
  }
}
/* sűrű menetnél a lábdob helyén szünet, a többi hang a kettő közé esik: így nem ütik egymást */

/** kickFit: A basszus igazítása a lábdob közé. */
function kickFit(b, beat) {
  const k = beat[0] || '',
    n = [...b.n],
    cnt = n.filter((x) => x != '.').length;
  if ((k.match(/1/g) || []).length < 4) return b;
  for (let i = 0; i < 16; i++)
    if (k[i] == '1' && n[i] != '.' && (cnt > 6 || i % 16)) {
      if (n[(i + 2) % 16] == '.' && k[(i + 2) % 16] != '1') n[(i + 2) % 16] = n[i];
      n[i] = '.';
    }
  if (!n.some((x) => x != '.')) n[2] = n[10] = '0';
  return { ...b, n: n.join(''), g: [...b.g].map((x, i) => (n[i] == '.' ? '0' : x)).join('') };
}
