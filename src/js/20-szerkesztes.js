/* szerkesztés */

/** toggle: Hang lerakása vagy törlése a rácson. */
function toggle(s, r) {
  if (on) folSet(false);
  push();
  const h = S.notes.find((x) => x.r == r && x.s <= s && s < x.s + x.l);
  if (h) S.notes.splice(S.notes.indexOf(h), 1);
  else {
    const o = S.notes.find((x) => x.s < s && s < x.s + x.l);
    if (o) o.l = s - o.s;
    S.notes = S.notes.filter((x) => x.s != s);
    S.notes.push({ s, r, l: S.len });
    peek(r);
  }
  draw();
}
let nd = null,
  moved = false;
const RL = $('roll');
RL.onpointerdown = (e) => {
  moved = false;
  const i = e.target.dataset.i;
  if (i == null) return;
  const b = e.target.getBoundingClientRect();
  nd = {
    el: e.target,
    x: S.notes[i],
    s: S.notes[i].s,
    r: S.notes[i].r,
    l: S.notes[i].l,
    px: e.clientX,
    py: e.clientY,
    rz: vt ? e.clientY > b.bottom - Math.min(20, b.height * 0.35) : e.clientX > b.right - Math.max(12, Math.min(20, b.width * 0.35)),
  };
  RL.setPointerCapture(e.pointerId);
};
RL.onpointermove = (e) => {
  if (!nd) return;
  const X0 = e.clientX - nd.px,
    Y0 = e.clientY - nd.py,
    dx = vt ? Y0 : X0,
    dy = vt ? -X0 : Y0;
  if (!moved && Math.hypot(dx, dy) < 6) return;
  if (on && foll) folSet(false);
  moved = true;
  const n = S.bars * 8,
    o = nd.r;
  if (nd.rz) nd.l = Math.max(1, Math.min(n - nd.x.s, nd.x.l + Math.round(dx / cw)));
  else {
    nd.s = Math.max(0, Math.min(n - nd.x.l, nd.x.s + Math.round(dx / cw)));
    nd.r = cl(nd.x.r - Math.round(dy / PU));
    if (nd.r != o) peek(nd.r);
  }
  nd.el.style.cssText = nBox(nd);
};
RL.onpointerup = (e) => {
  if (nd && moved) {
    push();
    const { x, s, r, l } = nd;
    S.notes = S.notes.filter((y) => y == x || y.s < s || y.s >= s + l);
    Object.assign(x, { s, r, l });
    draw();
  }
  nd = null;
};
RL.onpointercancel = () => {
  if (nd) {
    nd = null;
    draw();
  }
};
document.querySelectorAll('[data-mv]').forEach(
  (b) =>
    (b.onclick = () => {
      const d = +b.dataset.mv;
      if (!S.notes.length || S.notes.some((x) => x.r + d < 0 || x.r + d >= rows())) return;
      push();
      S.notes.forEach((x) => (x.r += d));
      draw();
    }),
);
document.querySelectorAll('[data-zm]').forEach(
  (b) =>
    (b.onclick = () => {
      S.zoom = Math.max(0.5, Math.min(3, S.zoom * (b.dataset.zm > 0 ? 1.35 : 1 / 1.35)));
      draw();
    }),
);
$('roll').onclick = (e) => {
  if (moved) {
    moved = false;
    return;
  }
  const b = $('roll').getBoundingClientRect(),
    x = e.clientX - b.left,
    y = e.clientY - b.top;
  toggle(
    Math.max(0, Math.min(S.bars * 8 - 1, Math.floor((vt ? y : x) / cw))),
    cl(vt ? Math.floor(x / PU) : rows() - 1 - Math.floor(y / RH)),
  );
};
$('roll').onkeydown = (e) => {
  const m = (
    vt
      ? { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] }
      : { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }
  )[e.key];
  if (m) {
    e.preventDefault();
    cur.s = Math.max(0, cur.s + m[0]);
    cur.r = cl(cur.r + m[1]);
    draw();
  } else if (e.key == 'Enter') {
    e.preventDefault();
    toggle(cur.s, cur.r);
  }
};
document.onkeydown = (e) => {
  if (/SELECT|INPUT|BUTTON/.test(e.target.tagName) && !(e.ctrlKey || e.metaKey)) return;
  if (e.key == ' ') {
    e.preventDefault();
    pp();
  } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() == 'z') {
    e.preventDefault();
    $(e.shiftKey ? 'redo' : 'undo').click();
  }
};

/** pp: Play és Stop váltása. */
const pp = () => {
  if (on) {
    cur0 = Math.floor(vG / 8);
    stop();
    if (cur0 >= lenOf(S.mode) / 8) cur0 = 0;
    skView(cur0 * 8);
  } else play(cur0);
};
$('play2').onclick = $('play').onclick = pp;
$('gen0').innerHTML = Object.entries(GN)
  .map(([k, v]) => `<button data-g="${k}">${v[0]}</button>`)
  .join('');

/** styBar: A stílusgombok sora. */
const styBar = () => {
  const g = genreOf(S.style);
  document.querySelectorAll('#gen0 button').forEach((b) => {
    const z = b.dataset.g == g;
    b.classList.toggle('on', z);
    b.setAttribute('aria-pressed', z);
  });
  if ($('sty').dataset.g != g) {
    $('sty').dataset.g = g;
    $('sty').innerHTML = GN[g][1].map((k) => `<button data-s="${k}">${ST[k][0]}</button>`).join('');
  }
};
/* műfajváltás: irány, ütemszám, lendület, alaphang, tempó és kísérő arpeggio egyszerre */

/** applyGenre: Főműfaj beállítása: stílus, hangulat, tempó, kísérősáv. */
function applyGenre(g) {
  const [, s, bars, mood, key, bpm, arp] = GN[g];
  S.bars = bars;
  S.mood = mood;
  if (!S.strict) S.key = key;
  if (bpm) S.bpm = bpm;
  S.xt.filter((x) => x.auto).forEach((x) => delTrack(x.id));
  if (arp && !S.xt.length) {
    const id = addTrack('arp');
    Object.assign(
      S.xt.find((x) => x.id == id),
      { auto: 1 },
    );
    S.mix[id] = 36;
    putS(id, [3, { prog: 2, melt: 9, melh: 0 }[g] || 0]);
    syncTR();
  }
  applyStyle(s[0]);
}
$('gen0').onclick = (e) => {
  const g = e.target.dataset.g;
  if (g) {
    push(SK);
    applyGenre(g);
    draw();
    replay();
  }
};

/** putS: Beépített hangszín betöltése egy sávra. */
const putS = (t, [c, i]) => {
  const y = bank(c, i),
    n = `c:${c}:${i}`;
  if (t == S.et) {
    S.sy = y;
    S.sn = n;
  } else {
    S.sys[t] = y;
    S.sns[t] = n;
  }
};

/** applyStyle: Stílus beállítása: skála, akkordok, dob, basszus. */
function applyStyle(k) {
  const Z = ST[k],
    x = Z[15];
  S.style = k;
  if (!S.strict) chScale(pick(Z[1]));
  S.cx = [];
  const p = pick(Z[2]);
  S.chords = Array.from({ length: S.bars }, (_, i) => p[i % 4]);
  S.inst = Z[4];
  S.swing = Z[5];
  S.ap = Z[10];
  S.bp = Z[11];
  S.bq = Z[12];
  S.dv = drums5();
  S.di = 0;
  S.beat = [...S.dv[0].b];
  S.kit = S.dv[0].kit;
  S.fx = '';
  if (x) {
    S.sc = x.sc;
    putS('mel', x.mel);
    S.inst = 'my';
    putS('acc', x.acc);
    S.uacc = true;
    S.bg = { on: true, ch: x.bass, rate: '1/8', p: { ...BC[x.bass][1] } };
    S.bs = bpat(x.bk);
    S.ubass = false;
  } else {
    S.sc = 0;
    S.uacc = false;
    S.ainst = 'pad';
    S.bg.on = false;
  }
  if (!/1/.test(Z[13].join(''))) {
    S.beat = [...Z[13]];
    S.di = -1;
  }
  for (const t of MEL()) {
    const g = genFor(t);
    if (t == S.nt) S.notes = g;
    else S.xn[t] = g;
  }
}
$('sty').onclick = (e) => {
  const k = e.target.dataset.s;
  if (!k) return;
  push(SK);
  const x = $('sty').scrollLeft;
  applyStyle(k);
  draw();
  $('sty').scrollLeft = x;
  replay();
};

/** hint: Rövid üzenet a dallamszerkesztőben. */
const hint = (t) => ($('hint').textContent = t);
$('gen').onclick = () => {
  hint('');
  push();
  S.notes = genFor(S.nt);
  draw();
  replay();
};
$('vary').onclick = () => {
  if (S.notes.length < 2) return $('gen').click();
  push();
  const c = S.notes.slice(0, -1);
  let k = Math.max(1, Math.round(c.length * 0.3));
  while (k--) {
    const x = pick(c),
      o = x.r;
    x.r = cl(x.r + pick([-2, -1, 1, 2]));
    if (x.s % 4 == 0) x.r = snap(x.r, x.s >> 3);
    if (x.r == o && x.s % 4) x.r = o ? o - 1 : 1;
  }
  draw();
  replay();
};
$('fill').onclick = () => {
  const e = [];
  for (let b = 0; b < S.bars; b++) if (!S.notes.some((x) => x.s < b * 8 + 8 && x.s + x.l > b * 8)) e.push(b);
  hint(e.length ? '' : 'Nincs üres ütem.');
  if (!e.length) return;
  push();
  S.notes.push(...makeBars(e));
  draw();
  replay();
};
document.querySelectorAll('[data-oct]').forEach(
  (b) =>
    (b.onclick = () => {
      const o = S.oct + +b.dataset.oct;
      if (Math.abs(o) > 2) return;
      push();
      S.oct = o;
      draw();
      peek(Math.floor(rows() / 2));
    }),
);

/** ALL: Az összes ütem sorszáma. */
const ALL = () => [...Array(S.bars).keys()];

/** chScale: Skálaváltás úgy, hogy a dallam a lehető legközelebb maradjon. */
function chScale(ns) {
  const L = sc().length,
    A = [
      S.notes,
      ...Object.values(S.xn),
      ...S.parts.filter((p) => p.id != S.pid && p.d).flatMap((p) => [p.d.notes, ...Object.values(p.d.xn || {})]),
    ],
    M = A.map((a) => a.map((x) => midi(x.r)));
  S.scale = ns;
  if (sc().length != L)
    A.forEach((a, i) =>
      a.forEach((x, j) => {
        let d = 99;
        for (let r = 0; r < rows(); r++) {
          const z = Math.abs(midi(r) - M[i][j]);
          if (z < d) {
            d = z;
            x.r = r;
          }
        }
      }),
    );
}
const ROLE = {
  arp: ['Arpeggio', 3],
  ctr: ['Ellenszólam', 5],
  par: ['Párhuzamos szólam', 2],
  riff: ['Riff', 6],
  own: ['Üres hangszer', 4],
  perc: ['Ütősök', 6],
};
/* 5 és 7 lépéses arpeggiók: elcsúsznak az ütemhez képest. Szám: akkordhang, p: átmenő hang, pont: szünet */
const PA = ['02n21', '0n0.2p1', '0n01p23.1p2', '012p3', '021p.', '20.13', '0123p21', '0.21p3.', '32p10.1', '02p1.'];

/** polyArp: 5, 7 vagy 11 lépéses arpeggio, amely elcsúszik az ütemhez képest. */
function polyArp(c) {
  const N = [],
    top = rows() - 1,
    n = S.bars * 8;
  for (let i = 0; i < n; i++) {
    const z = c[i % c.length];
    if (z == '.') continue;
    const T = [];
    for (let q = Math.floor(top * 0.25); q <= top; q++) if (fits(q, i >> 3)) T.push(q);
    if (!T.length) continue;
    const o = N[N.length - 1];
    let r;
    if (z == 'p' && i % 8 && o) {
      const nx = c[(i + 1) % c.length],
        to = T[(+nx || 0) % T.length];
      r = cl(o.r + (to >= o.r ? 1 : -1));
    } else if (z == 'n' && o) r = o.r + 1 <= top ? o.r + 1 : o.r - 1;
    else r = T[(z == 'p' || z == 'n' ? 0 : +z) % T.length];
    N.push({ s: i, r, l: 1, v: i % c.length == 0 ? 0.96 : z == 'p' || z == 'n' ? 0.52 : 0.68 });
  }
  return N;
}
/* kettes és hármas csoportokból rakott ritmusok, nyolcadban; a nyolcas egy ütem, a tizenhatos kettő */
const ADD = [
  [3, 3, 2],
  [3, 2, 3],
  [2, 3, 3],
  [3, 3, 3, 3, 2, 2],
  [3, 3, 2, 2, 3, 3],
  [2, 3, 3, 2, 3, 3],
  [3, 3, 4, 3, 3],
  [4, 3, 3, 2, 4],
  [3, 3, 2, 4, 4],
];

/** motifMel: Kérdés-felelet dallam egy rövid motívumból: 3+3+2-es ritmus, egy jellegzetes ugrás, nyitott kérdés, alaphangon záró felelet. */
function motifMel() {
  const n = S.bars * 8,
    top = rows() - 1,
    L = sc().length,
    five = L == 7 ? 4 : L == 5 ? 3 : L == 6 ? 4 : Math.round(L * 0.58);
  let C = pick(ADD);
  if (C.reduce((a, b) => a + b) == 8) C = C.concat(rnd(3) ? C.slice(0, -1).concat(C[C.length - 1]) : [4, 4]);
  let s = 0;
  const on1 = C.map((l) => {
      const x = [s, l];
      s += l;
      return x;
    }),
    R = on1.filter((_, i) => !i || i == on1.length - 1 || rnd(5)),
    up = rnd(4) ? 1 : -1,
    leap = pick(L == 5 ? [2, 3, 3] : [2, 2, 3, 4, 5]),
    w = [0, up * leap];
  while (w.length < R.length) w.push(w[w.length - 1] + pick([-1, -1, -1, -2, 1, 0]) * up);
  const lo = Math.min(...w),
    hi = Math.max(...w),
    c0 = Math.max(-lo, Math.min(top - hi - 2, Math.round(top * (0.3 + Math.random() * 0.2)))),
    near = (r, d) => {
      let b = r,
        m = 99;
      for (let i = 0; i <= top; i++)
        if (i % L == d && Math.abs(i - r) < m) {
          m = Math.abs(i - r);
          b = i;
        }
      return b;
    },
    N = [],
    ph = n / 16;
  for (let p = 0; p < ph; p++) {
    const k = p % 4,
      lift = k == 2 ? pick([1, 2]) : 0,
      end = p == ph - 1;
    R.forEach(([a, l], i) => {
      const at = p * 16 + a,
        z = i == R.length - 1;
      let r = cl(c0 + (k % 2 && i >= R.length / 2 ? w[i] - up * pick([1, 2]) : w[i]) + lift);
      if (at % 8 == 0 || l >= 3) r = snap(r, at >> 3);
      if (z && end) r = near(r, 0);
      else if (z && k == 1) r = near(r, five);
      N.push({ s: at, r, l: z && k % 2 ? Math.max(1, 16 - a - 1) : Math.max(1, l - (l > 2 && rnd(2) ? 1 : 0)) });
    });
  }
  return N;
}

/** genFor: Hangokat ír egy sávnak a szerepe szerint: dallam, arpeggio, ellenszólam, párhuzam. */
function genFor(t) {
  const x = S.xt.find((y) => y.id == t),
    role = x ? x.role : '';
  if (t == 'mel' && !((ST[S.style] || ST.pop)[15] || {}).form && S.bars % 2 == 0 && rnd(2)) return motifMel();
  if (!role || role == 'riff' || role == 'own') return makeBars(ALL());
  const N = [],
    top = rows() - 1,
    n = S.bars * 8;
  if (role == 'par') {
    const m = notesOf('mel'),
      up = sc().length > 6 ? 2 : sc().length > 5 ? 2 : 1;
    return m.map((y) => ({ ...y, r: y.r + up <= top ? y.r + up : Math.max(0, y.r - up) }));
  }
  if (role == 'arp') {
    const Q = (ST[S.style] || ST.pop)[15];
    if ((Q && (!Q.own || S.style == 'sj5') && rnd(5) < 3) || (EL.includes(S.style) && rnd(4) == 0)) return polyArp(pick(PA));
    const P = pick(['11111111', '10110110', '11011011', '01110111']),
      dn = pick([
        [0, 1, 2, 3, 2, 1],
        [0, 1, 2, 3],
        [3, 2, 1, 0],
        [0, 2, 1, 3],
      ]);
    let k = 0;
    for (let i = 0; i < n; i++) {
      if (i % 8 == 0) k = 0;
      if (P[i % 8] == '0') continue;
      const T = [];
      for (let q = Math.floor(top * 0.25); q <= top; q++) if (fits(q, i >> 3)) T.push(q);
      if (T.length) {
        let r = T[dn[k++ % dn.length] % T.length];
        const o = N[N.length - 1];
        if (i % 2 && o && o.s == i - 1 && rnd(5) == 0) r = cl(o.r + (r > o.r ? 1 : -1));
        N.push({ s: i, r, l: 1 });
      }
    }
    return N;
  }
  let c = Math.floor(top * 0.55);
  const H = pick([[8], [4, 4], [6, 2]]);
  for (let b = 0; b < S.bars; b++) {
    let s = b * 8;
    for (const l of H) {
      c = snap(cl(c + pick([-2, -1, 1, 2])), b);
      N.push({ s, r: c, l });
      s += l;
    }
  }
  return N;
}

/** setNT: Melyik sávot szerkeszti a dallamrács. */
function setNT(t) {
  if (t == S.nt) return;
  const o = S.nt;
  S.xo[o] = S.oct;
  const sw = (d) => {
    d.xn = d.xn || {};
    d.xn[o] = d.notes;
    d.notes = d.xn[t] || [];
    delete d.xn[t];
  };
  sw(S);
  S.parts.forEach((p) => {
    if (p.id != S.pid && p.d) sw(p.d);
  });
  S.nt = t;
  S.oct = S.xo[t] || 0;
}

/** addTrack: Új hangszersáv hozzáadása. */
function addTrack(role) {
  if (role == 'perc' && pcId()) return pcId();
  if (S.xt.length >= 8) return;
  let i = 1;
  while (S.xt.some((x) => x.id == 'x' + i)) i++;
  const id = 'x' + i,
    R = ROLE[role],
    same = S.xt.filter((x) => x.role == role).length,
    k = rnd(16);
  S.xt.push({ id, role, name: R[0] + (same ? ' ' + (same + 1) : '') });
  S.xi[id] = 'my';
  S.xo[id] = 0;
  S[id] = true;
  S.mix[id] = role == 'own' ? 70 : 50;
  S.ch[id] = { pan: [-35, 35, -20, 20][i % 4], lo: 0, mid: 0, hi: 0, rs: 100, es: 50 };
  S.sys[id] = bank(R[1], k);
  S.sns[id] = `c:${R[1]}:${k}`;
  if (role == 'perc') {
    S.xi[id] = 'perc';
    S.ch[id].pan = 0;
    S.mix[id] = 62;
    if (!S.pb) percAll();
  } else if (role != 'own')
    for (const p of S.parts)
      inPart(p.id, () => {
        S.xn[id] = genFor(id);
      });
  if (S.clips) S.clips.push(...S.clips.filter((k) => k.t == 'acc').map((k) => ({ ...k, t: id })));
  return id;
}

/** delTrack: Hangszersáv törlése. */
function delTrack(id) {
  if (S.nt == id) setNT('mel');
  S.xt = S.xt.filter((x) => x.id != id);
  if (S.clips) S.clips = S.clips.filter((k) => k.t != id);
  delete S.xn[id];
  delete S.fxc[id];
  if (S.l2) delete S.l2[id];
  S.parts.forEach((p) => {
    if (p.d && p.d.xn) delete p.d.xn[id];
  });
}
const ORD = ['arp', 'ctr', 'par', 'riff'];
$('tcount').onchange = (e) => {
  push();
  const n = +e.target.value - 4;
  let i = S.xt.length;
  while (S.xt.length < n) addTrack(ORD[i++ % 4]);
  while (S.xt.length > n) delTrack(S.xt[S.xt.length - 1].id);
  draw();
};
const roleO =
  '<option value="">Új hangszer</option>' +
  Object.entries(ROLE)
    .map(([k, v]) => `<option value="${k}">${v[0]}</option>`)
    .join('');
$('tadd').innerHTML = roleO;

/** addT: Új sáv a gombokról: hozzáadja és kiválasztja. */
const addT = (v, ed) => {
  if (!v) return;
  if (S.xt.length >= 8) return hint('Legfeljebb 12 hangszer lehet.');
  push();
  const id = addTrack(v);
  S.sel = id;
  if (ed && v != 'perc') setNT(id);
  draw();
  if (ed && v == 'perc') go('dobok');
  if (!on && v != 'own') replay();
};
$('tadd').onchange = (e) => {
  const v = e.target.value;
  e.target.value = '';
  addT(v);
};
$('tbar').onchange = (e) => addT(e.target.value, true);
$('tbar').onclick = (e) => {
  const t = e.target.dataset.nt;
  if (t) {
    setNT(t);
    draw();
  }
};

/** nid: Új egyedi azonosító. */
const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
