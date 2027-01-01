/* dobalap: csak a dob és a felvett rétegek szólnak, a dal többi része érintetlen */

/** dbOn: Szól-e most a dobalap. */
const dbOn = () => on && (scQ == 8 || (scN == 8 && scQ < 0));
let dbZ = null;

/** dbGo: Dobalap be és ki. */
function dbGo(z) {
  if (z == null ? dbOn() : !z) {
    if (!dbOn()) return;
    stop();
    play(S.mode == 'song' ? cur0 : 0);
    dbView();
    return;
  }
  if (!S.drum) {
    S.drum = true;
    draw();
    bus && bus.set();
  }
  S.solo = [];
  if (!S.parts.some((p) => PD(p.id).beat.some((b) => /[1-4]/.test(b)))) {
    push();
    S.dv = drums5();
    useD(0);
  }
  scGo(8);
  dbView();
}

/** dbView: A dobalap gombjainak felirata. */
function dbView() {
  const z = dbOn();
  if (z === dbZ) return;
  dbZ = z;
  for (const b of [$('dbg'), ...document.querySelectorAll('[data-db]')]) {
    b.textContent = z ? 'Vissza a teljes zenéhez' : 'Csak a dob szóljon';
    b.setAttribute('aria-pressed', z);
  }
  if (!$('jp').hidden) jpView();
}
/* dob cseréje: a kiválasztott műfaj gyári ritmusaiból, a saját tempójában */

/** dbNew: Másik dob a dobalaphoz. */
function dbNew() {
  const k = $('dbs').value;
  push();
  if (!k) {
    S.dv = drums5();
    useD(rnd(S.dv.length));
  } else {
    const F = PKF.filter((x) => x.k == k && x.g[0] == 'ritmus' && x.n != dbL),
      x = pick(F);
    if (!x) return;
    dbL = x.n;
    mBar = 0;
    pkPut(x, 1);
    S.kit = GYM[k][2];
    S.smp = {};
    if (x.b) S.bpm = x.b;
  }
  keyM = {};
  if (bus && bus.cov) bus.cut(on ? next : 0);
  draw();
  if (!dbOn()) dbGo(true);
  toast((k ? GYM[k][0] + ' dob, ' + S.bpm + ' BPM.' : 'Új dob.') + ' A Vissza gomb visszahozza az előzőt.');
}
let dbL = '';
$('dbs').innerHTML =
  '<option value="">A mostani dalhoz illő</option>' +
  Object.entries(GYM)
    .filter(([k]) => PKF.some((x) => x.k == k && x.g[0] == 'ritmus'))
    .map(([k, v]) => `<option value="${k}">${v[0]}</option>`)
    .join('');
$('dbs').onchange = dbNew;
$('dbn').onclick = dbNew;
$('dbg').onclick = () => dbGo();
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-db]')) dbGo();
});
setInterval(dbView, 250);
/* kérdezz-felelek: két ütem a tiéd, két ütemben az app válaszol a te ritmusodból */
let cqOn = false,
  cqN = [],
  cqA = [],
  cqL = null;
/** cqG: Hol tart a kérdezz-felelek köre. */
const cqG = () => {
  const p = on && ac ? capPos(ac.currentTime) : null;
  return p == null ? -1 : ((p % 32) + 32) % 32;
};

/** cqSet: Kérdezz-felelek be és ki. */
function cqSet(z) {
  if (z == cqOn) return;
  cqOn = z;
  cqN = [];
  cqA = [];
  cqL = null;
  keyM = {};
  if (z) {
    if (rec) recSet(false);
    if (LPR) lpEnd(true);
    if (!on) play(S.mode == 'song' ? cur0 : 0);
  }
  if (on && bus) bus.cut(next);
  jpView();
  jpSync();
}

/** cqNote: A játékos hangjának feljegyzése. */
function cqNote(i, t) {
  if (!cqOn) return;
  const p = capPos(t);
  if (p == null) return;
  const g = (((Math.round(p * 2) / 2) % 32) + 32) % 32;
  if (g < 16 && !cqN.some((x) => x[0] == g)) cqN.push([g, i]);
}
/* a mostani ütem akkordjának hangjai */

/** cqCh: Az éppen szóló akkord hangjai. */
const cqCh = (G) => {
  const k = (scL || plOf(S.mode)).find((k) => k.t == 'acc' && (scL ? true : G >= k.s * 8 && G < (k.s + k.l) * 8));
  return k
    ? inPart(k.p, () => {
        const b = ((((scL ? G : G - k.s * 8 + (k.o || 0) * 8) >> 3) % S.bars) + S.bars) % S.bars;
        return cpc(S.chords[b], cxo(b));
      })
    : null;
};

/** cqMake: Válasz a játékos dallamára. */
function cqMake(G) {
  const k = [...cqN].sort((a, b) => a[0] - b[0]).join(';');
  let A;
  for (let q = 0; q < 8; q++) {
    A = cqTry(G);
    if (A.map((x) => x[0] + ',' + x[1]).join(';') != k) break;
  }
  return A;
}

/** cqTry: Egy lehetséges válasz. */
function cqTry(G) {
  const n = sc().length,
    fx = (i) => {
      while (i < 0 || i > 15) i = i < 0 ? -i : 30 - i;
      return i;
    },
    Q = [...cqN].sort((a, b) => a[0] - b[0]);
  let A;
  if (Q.length < 2) {
    let i = pick([4, 5, 7, 8]);
    A = pick(MOT.mel).map(([s]) => [s, (i = fx(i + pick([-2, -1, -1, 1, 1, 2])))]);
  } else {
    const k = rnd(4),
      d = pick([-2, -1, 1, 2]),
      m = Q[Q.length - 1][0] >= 8 ? 8 : 4,
      F = Q.filter((x) => x[0] < m),
      c = (F[F.length - 1] || Q[0])[1];
    A =
      k == 0
        ? Q.map(([s, i]) => [s, i + d])
        : k == 1
          ? Q.map(([s, i]) => [s, s < m ? i : 2 * c - i])
          : k == 2
            ? Q.map(([s], j) => [s, Q[Q.length - 1 - j][1]])
            : [
                ...Q.filter((x) => x[0] < 8),
                ...(Q.some((x) => x[0] < 8) ? Q.filter((x) => x[0] < 8).map(([s, i]) => [s + 8, i + d]) : Q),
              ];
  }
  const seen = new Set();
  A = A.map(([s, i]) => [s, fx(i)])
    .filter(([s]) => s < 16 && !seen.has(s) && seen.add(s))
    .sort((a, b) => a[0] - b[0]);
  const sn = (j, S1) => {
    let b = j,
      d = 99;
    for (let i = 0; i < 16; i++)
      if (S1.includes(jpN(i) % 12) && Math.abs(i - j) < d) {
        d = Math.abs(i - j);
        b = i;
      }
    return b;
  };
  A.forEach((x, j) => {
    const c = cqCh(G + x[0]);
    if (c && (x[0] % 4 == 0 || j == A.length - 1)) x[1] = sn(x[1], c);
  });
  const z = A[A.length - 1];
  if (!cqCh(G)) {
    z[1] = Math.round(z[1] / n) * n;
    if (z[1] > 15) z[1] -= n;
  }
  return A.map((x, j) => [x[0], x[1], Math.min(j == A.length - 1 ? 4 : 3, (A[j + 1] ? A[j + 1][0] : 16) - x[0])]);
}
/* az ütemező hívja minden lépésnél */

/** cqStep: A válasz megszólaltatása. */
function cqStep(G, t) {
  const g = ((G % 32) + 32) % 32;
  if (g == 16) cqA = cqMake(G);
  if (g >= 16) {
    const q = instOf('mel');
    for (const [s, i, l] of cqA)
      if (s >= g - 16 && s < g - 15) {
        const y = s % 1 ? t + st() / 2 + sw(G) / 2 : t + sw(G);
        tone(ac, bus.T.mel, jpN(i), y, l * st() * 0.95, q == 'my' ? 'my:mel' : q, 0.5, false);
        setTimeout(
          () => {
            const b = $('jpg').querySelector(`[data-jp="n${i}"]`);
            if (b) {
              b.classList.add('dn');
              setTimeout(() => b.classList.remove('dn'), 220);
            }
          },
          Math.max(0, (y - ac.currentTime) * 1e3),
        );
      }
  }
  if (g == 26 && cqA.length) {
    cqL = { Q: cqN.slice(), A: cqA.slice() };
  }
  if (g == 30) cqN = [];
}

/** cqKeep: A kérdés és válasz megőrzése rétegként. */
function cqKeep() {
  if (!cqL) return;
  const Q = cqL.Q.sort((a, b) => a[0] - b[0]),
    E = [
      ...Q.map(([s, i], j) => [s, 'n', jpN(i), Math.min(2, (Q[j + 1] ? Q[j + 1][0] : 16) - s)]),
      ...cqL.A.map(([s, i, l]) => [s + 16, 'n', jpN(i), l]),
    ];
  push();
  const id = lpMake('mel', E, Math.min(32, S.bars * 8));
  if (!id) {
    toast('Több sáv már nem fér el. Törölj egy réteget.');
    return;
  }
  cqL = null;
  keyM = {};
  cqSet(false);
  draw();
  bus && bus.set();
  jpSync();
  toast('Megvan: a kérdés és a válasz réteg lett, és szól tovább.');
}
/* 1 és 2 perces dal: a teljes szerkezetből a legfontosabb részek maradnak, a tempóhoz számolt hosszal */

/** shortSong: 1 és 2 perces dal a teljes szerkezetből. */
function shortSong(min) {
  if (!S.sec || !S.clips) return;
  const X = S.sec,
    N = Math.max(12, Math.round((min * 60 * S.bpm) / 240 / 4) * 4),
    H = /Drop|Refrén|Téma/,
    B = /Felép|Kiállás|Lebontás|Átvezet/,
    hs = X.filter((x) => H.test(x.n)),
    h2 = hs[hs.length - 1],
    h1 = hs.find((x) => x != h2 && x.s < h2.s);
  if (!h2) return;
  const I = X[0],
    O = X[X.length - 1],
    pre = (h, not) => {
      const i = X.indexOf(h) - 1;
      return i > 0 && !not.includes(X[i]) ? X[i] : null;
    },
    W = [];
  const add = (x, w, fix) => {
    if (x && !W.some((y) => y.x == x)) W.push({ x, w, fix, hi: H.test(x.n) });
  };
  if (min == 1) {
    add(I, 4, 1);
    add(pre(h2, [I]), N >= 28 ? 8 : 4, 1);
    add(h2, 8);
    if (O != h2) add(O, 4, 1);
  } else {
    const g = X.find((x, i) => i && !H.test(x.n) && !B.test(x.n) && x != O);
    add(I, N >= 52 ? 8 : 4, 1);
    if (g) add(g, 8, 1);
    if (h1) {
      add(pre(h1, [I, g]), 4, 1);
      add(h1, 8);
    }
    add(pre(h2, [I, g, h1]), N >= 52 ? 8 : 4, 1);
    add(h2, 8);
    if (O != h2) add(O, N >= 52 ? 8 : 4, 1);
  }
  W.sort((a, b) => a.x.s - b.x.s);
  W.forEach((y) => (y.l = Math.min(y.w, y.x.l)));
  let d = N - W.reduce((a, y) => a + y.l, 0);
  for (let q = 0; q < 60 && Math.abs(d) >= 4; q++) {
    const A =
      d > 0
        ? [...W.filter((y) => y.hi).reverse(), ...W.filter((y) => !y.hi)].filter(
            (y) => y.l + 4 <= Math.max(y.x.l, y.hi ? 16 : 0) && (y.hi ? y.l < 24 : y.l < 8),
          )
        : W.filter((y) => !y.hi && y.l > 4).concat(W.filter((y) => y.hi && y.l > 8));
    if (!A.length) {
      const y = d > 0 && W.find((y) => y.hi && y.l < 32);
      if (!y) break;
      y.l += 4;
      d -= 4;
      continue;
    }
    const y = A.reduce((a, b) => (d > 0 ? (b.hi == a.hi ? (b.l < a.l ? b : a) : a.hi ? a : b) : b.l > a.l ? b : a));
    const z = d > 0 ? 4 : -4;
    y.l += z;
    d -= z;
  }
  const E = S.env.master || [],
    ev = (b) => {
      let a = E[0];
      if (!a) return null;
      if (b <= a[0]) return a[1];
      for (const p of E) {
        if (p[0] > b) return a[1] + ((p[1] - a[1]) * (b - a[0])) / (p[0] - a[0] || 1);
        a = p;
      }
      return a[1];
    },
    K = [],
    sec = [],
    me = [];
  let s = 0;
  for (const { x, l, hi } of W) {
    let left = l,
      at = s;
    while (left > 0) {
      const n = Math.min(left, x.l),
        a = hi || (x == O && 0) ? x.s : x.s + x.l - n,
        b = a + n;
      for (const k of S.clips) {
        const p = Math.max(a, k.s),
          q = Math.min(b, k.s + k.l);
        if (q - p <= 0) continue;
        if (k.t == 'fx' && ((k.p != 'rise' && k.s < a) || (at > s && k.p != 'rise'))) continue;
        K.push({ ...k, s: at + p - a, l: q - p, o: k.t == 'fx' ? k.o || 0 : (k.o || 0) + p - k.s });
      }
      if (E.length) {
        me.push([at, ev(a)]);
        for (const e of E) if (e[0] > a && e[0] < b) me.push([at + e[0] - a, e[1]]);
        if (x == O || b < x.s + x.l || hi) me.push([at + n - 0.02, ev(b - 0.02)]);
      }
      at += n;
      left -= n;
    }
    sec.push({ ...x, s, l });
    s += l;
  }
  {
    const b = (x) => x.n.replace(/ \d$/, ''),
      c = {};
    sec.forEach((x) => {
      const k = b(x);
      c[k] = (c[k] || 0) + 1;
      x.n = k + (c[k] > 1 ? ' ' + c[k] : '');
    });
  }
  if (!K.some((k) => k.s + k.l == s)) return;
  S.clips = K;
  S.sec = sec;
  if (E.length) S.env = { ...S.env, master: me };
  S.mode = 'song';
}

/** genSong: Új dal; rövid hossznál a végén megvágja. */
function genSong() {
  genSong0();
  if (S.glen == '1' || S.glen == '2') shortSong(+S.glen);
}
