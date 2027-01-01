/* akkordműhely: azokra a részekre hat, amelyek ugyanazt a menetet játsszák */
let cSel = 0,
  cPart = '';
/** cKey: Egy rész akkordmenetének kulcsa. */
const cKey = (d) => JSON.stringify([d.chords, d.cx || []]),
  /** cGrp: Azonos akkordmenetű részek az akkordszerkesztőhöz. */
  cGrp = () => {
    const m = new Map();
    for (const p of S.parts) {
      const d = PD(p.id);
      if (!d || !d.chords) continue;
      const k = cKey(d);
      m.has(k) ? m.get(k).push(p) : m.set(k, [p]);
    }
    return [...m.values()];
  };

/** cCur: Az akkordszerkesztőben kiválasztott csoport. */
const cCur = () => {
    const g = cGrp();
    return g.find((x) => x.some((p) => p.id == cPart)) || g.find((x) => x.some((p) => p.id == S.pid)) || g[0];
  },
  /** cLen: Az akkordmenet hossza ütemben. */
  cLen = (d) =>
    d.chords.length > 4 && d.chords.every((c, i) => c == d.chords[i % 4] && ((d.cx || [])[i] || '') == ((d.cx || [])[i % 4] || ''))
      ? 4
      : d.chords.length;

/** chordView: Az akkordszerkesztő megjelenítése. */
function chordView() {
  const G = cGrp(),
    g = cCur();
  if (!g) return;
  {
    const v = PD(g[0].id).ap;
    $('crh').value = CRH.some((c) => c[0] == v) ? v : '';
  }
  const d = PD(g[0].id),
    n = cLen(d);
  if (cSel >= n) cSel = 0;
  $('cgl').hidden = G.length < 2;
  $('cgrp').innerHTML = G.map(
    (x) =>
      `<option value="${x[0].id}"${x == g || x[0].id == g[0].id ? ' selected' : ''}>${esc(x.map((p) => p.name).join(', '))}</option>`,
  ).join('');
  const X = (b) => (d.cx || [])[b] || '';
  $('cbar').innerHTML = d.chords
    .slice(0, n)
    .map(
      (c, b) =>
        `<button data-b="${b}" class="${b == cSel ? 'on' : ''}" aria-pressed="${b == cSel}">${cnameX(c, X(b))}<small>${b + 1}. ütem</small></button>`,
    )
    .join('');
  $('cwh').textContent = `${cSel + 1}. ütem: ${cnameX(d.chords[cSel], X(cSel))}. A vastag keretesek jól következnek az előző után.`;
  const pr = d.chords[(cSel + n - 1) % n],
    rc = (NX()[pr] || []).filter(okD).slice(0, 3);
  $('cdeg').innerHTML = ROM.map(
    (_, c) =>
      `<button data-d="${c}" class="${c == d.chords[cSel] ? 'on ' : ''}${rc.includes(c) ? 'rc' : ''}" aria-pressed="${c == d.chords[cSel]}">${cname(c)}</button>`,
  ).join('');
  $('cext').innerHTML = XT.map(
    ([k, t]) => `<button data-x="${k}" class="${k == X(cSel) ? 'on' : ''}" aria-pressed="${k == X(cSel)}">${t}</button>`,
  ).join('');
}

/** setChords: Akkord cseréje, a dallam hozzáigazításával. */
function setChords(fn) {
  const g = cCur(),
    n = cLen(PD(g[0].id));
  for (const p of g) {
    const d = PD(p.id),
      C = [...d.chords],
      E = C.map((_, i) => (d.cx || [])[i] || '');
    fn(C, E, n);
    const F = inPart(p.id, () => MEL().flatMap((t) => notesOf(t).filter((x) => x.s >> 3 < C.length && fits(x.r, x.s >> 3))));
    d.chords = C;
    d.cx = E;
    inPart(p.id, () => {
      for (const x of F) if (!fits(x.r, x.s >> 3)) x.r = snap(x.r, x.s >> 3);
    });
  }
  cPart = g[0].id;
  keyM = {};
  draw();
  bus && bus.set();
}

/** chHit: Egy akkord megszólaltatása. */
const chHit = (b, t, l) => {
    const v = inPart(cCur()[0].id, () => voicL(b)),
      i = S.uacc ? 'my:acc' : S.ainst;
    [v[0] + 12, ...v.slice(1)].forEach((m) => tone(ac, pv.T.acc, m, t, l, i, 0.2, 1));
  },
  /** chPrev: Az akkord meghallgatása, ha áll a lejátszás. */
  chPrev = () => {
    if (on) return;
    audio();
    pv = pv || mkbus(ac, true);
    pv.set();
    chHit(cSel, ac.currentTime + 0.03, 1.1);
  };
$('cgrp').onchange = (e) => {
  cPart = e.target.value;
  cSel = 0;
  chordView();
};
$('cbar').onclick = (e) => {
  const b = e.target.closest('[data-b]');
  if (b) {
    cSel = +b.dataset.b;
    chordView();
    chPrev();
  }
};

/** cAt: Érték beírása az ismétlődő ütemekbe. */
const cAt = (A, n, v) =>
  A.forEach((_, i) => {
    if (i % n == cSel) A[i] = v;
  });
$('cdeg').onclick = (e) => {
  const c = e.target.dataset.d;
  if (c != null) {
    setChords((C, E, n) => cAt(C, n, +c));
    chPrev();
  }
};
$('cext').onclick = (e) => {
  const x = e.target.dataset.x;
  if (x != null) {
    setChords((C, E, n) => cAt(E, n, x));
    chPrev();
  }
};
$('call').onclick = () => {
  const d = PD(cCur()[0].id),
    x = (d.cx || [])[cSel] || '';
  setChords((C, E) => E.fill(x));
};
$('cgen').onclick = () => {
  const p = progGen();
  cSel = 0;
  const x = colBar(p);
  setChords((C, E) =>
    C.forEach((_, i) => {
      C[i] = p[i % 4];
      E[i] = x[i % 4];
    }),
  );
  if (!on) $('cplay').onclick();
};
/* érzés szerinti akkordmenetek: [név, moll, dúr]; a fokok a skálán belül értendők */
const CMO = {
    rem: [
      'Reményteli',
      [
        [5, 6, 0, 2],
        [0, 5, 6, 6],
        [2, 5, 6, 0],
        [5, 6, 0, 0],
      ],
      [
        [5, 3, 0, 4],
        [3, 0, 4, 5],
        [0, 5, 3, 4],
        [3, 4, 5, 0],
      ],
    ],
    szo: [
      'Szomorú',
      [
        [0, 5, 4, 4],
        [0, 3, 5, 4],
        [5, 4, 0, 0],
        [3, 0, 5, 4],
      ],
      [
        [0, 2, 5, 3],
        [5, 2, 3, 0],
        [5, 4, 3, 3],
        [0, 2, 0, 2],
      ],
    ],
    nos: [
      'Nosztalgikus',
      [
        [5, 6, 4, 5],
        [0, 6, 4, 3],
        [2, 6, 0, 3],
        [5, 3, 0, 6],
      ],
      [
        [0, 5, 1, 4],
        [4, 5, 3, 0],
        [0, 5, 2, 4],
        [0, 2, 3, 3],
      ],
    ],
    rej: [
      'Rejtélyes',
      [
        [0, 2, 5, 4],
        [0, 6, 5, 4],
        [0, 0, 5, 4],
        [3, 3, 0, 4],
      ],
      [
        [1, 5, 1, 4],
        [2, 5, 1, 4],
        [0, 1, 3, 3],
        [5, 1, 5, 4],
      ],
    ],
    kal: [
      'Kalandos',
      [
        [0, 4, 0, 6],
        [0, 4, 5, 2],
        [0, 6, 2, 3],
        [2, 3, 0, 4],
      ],
      [
        [0, 4, 5, 2],
        [0, 3, 1, 4],
        [0, 4, 1, 3],
        [3, 4, 2, 5],
      ],
    ],
    der: [
      'Derűs',
      [
        [0, 6, 3, 3],
        [0, 6, 3, 0],
        [2, 6, 3, 3],
        [0, 2, 6, 3],
      ],
      [
        [0, 3, 0, 4],
        [0, 4, 5, 3],
        [0, 5, 4, 3],
        [0, 2, 3, 4],
      ],
    ],
    klu: [
      'Klubos',
      [
        [5, 6, 0, 4],
        [5, 3, 6, 0],
        [0, 6, 5, 6],
        [5, 0, 6, 4],
        [3, 6, 2, 0],
      ],
      [
        [5, 3, 0, 4],
        [3, 0, 4, 4],
        [0, 0, 3, 5],
        [5, 5, 3, 4],
      ],
    ],
  },
  CRH = [
    ['80000000', 'Kitartott'],
    ['40004000', 'Ütemenként kettő'],
    ['20202020', 'Negyedek'],
    ['11111111', 'Nyolcadok'],
    ['01010101', 'Ellenütem'],
    ['30030020', 'Szinkópa'],
    ['20020020', 'Pattogó'],
    ['00100000', 'Egyetlen szúrás'],
  ];

/** isMi: Moll jellegű-e a skála. */
const isMi = () => (raw(0)[1] - raw(0)[0] + 12) % 12 == 3;
