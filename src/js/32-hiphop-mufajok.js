/* Hipnotikus klub: egy feltöltött remixből mért ív. Hosszú groove, lassan nyíló szűrők, nyolcütemes kör, ellenütemes basszus, egy nagy kiállás lábdob nélkül, utána a legsűrűbb rész */
/* trap, drill és boom bap: fél tempójú pergő, pörgő cin, csúszó 808-as basszus */
const HIP = { s: [4, 16, 8, 8, 8, 4, 8, 4], m: [8, 16, 16, 16, 16, 8, 16, 8], l: [8, 24, 16, 24, 16, 16, 24, 8] };

/** beatRows: Dobritmus traphez, drillhez vagy boom baphoz. */
function beatRows(k) {
  const p = (...a) => pick(a);
  if (k == 'jazz')
    return [
      p('2000000000200000', '2000200020002000', '1000000000200000', '2000000020000000'),
      p('0000002000000002', '0000000200000020', '0000200000020000', '0002000000200002'),
      p('1000101010001010', '1000101210001012', '1001100110011001'),
      p('0'.repeat(16), '0000200000002000'),
      p('0'.repeat(16), '0'.repeat(16), '0000000000000010'),
    ];
  if (k == 'neo')
    return [
      p('1000000100100000', '1001000000110000', '1000000110000000', '1000001000100100'),
      p('0000100000001002', '0000100200001000', '0000100000001020'),
      p('1022102210221022', '1021102110211021', '1212121212121212'),
      '0'.repeat(16),
      p('0'.repeat(16), '0000001000000000'),
    ];
  if (k == 'regg')
    return [
      p('1000100010001000', '1000100010001000', '1000100010011000', '1000100110001000'),
      p('0001001000010010', '0001001000010010', '0001000000100010'),
      p('1010101010101010', '0010001000100010', '1022102210221022'),
      p('0'.repeat(16), '0000000000001000'),
      p('0'.repeat(16), '0000001000000010'),
    ];
  if (k == 'lofih')
    return [
      p('1000000000100000', '1001000000100000', '1000001000010000', '1000000100100000', '1000010000100000'),
      '0000100000001000',
      p('1020102010201020', '1012101210121012', '1210121012101210', '1212121212121212'),
      '0'.repeat(16),
      p('0'.repeat(16), '0'.repeat(16), '0000000100000000'),
    ];
  if (k == 'afrob')
    return [
      p('1000001000000010', '1000100000001000', '1000001000001000', '1000100010001000', '1000000010000010'),
      p('0001000000101000', '0001001000001000', '0001001000101000', '0001000000100000'),
      p('1022102210221022', '1212102212121022', '1012101210121012', '2212221222122212'),
      p('0'.repeat(16), '0001001000101000', '0000000000000010'),
      p('0'.repeat(16), '0010000000000010'),
    ];
  const K =
    k == 'trapn'
      ? p('1000000000100000', '1000001000100000', '1001000000100100', '1000000100100010', '1000000000000110', '1000001000010010')
      : k == 'drill'
        ? p('1000000000100100', '1000010000100000', '1000001000000100', '1001000000100010')
        : p('1000000100100000', '1001000000100100', '1000001000110000', '1000000100000010');
  let hh = [
    ...(k == 'trapn'
      ? p('1010101010101010', '1010101010101010', '1011101010111010')
      : k == 'drill'
        ? p('1001001010010010', '1001001000100100', '1001001010010100')
        : p('1010101010101010', '1020102010201020', '1012101210121012')),
  ];
  if (k != 'boom') {
    for (const [a, n] of [
      [p(6, 7, 3), p(1, 2)],
      [p(13, 14, 14), 2],
    ])
      if (rnd(4)) for (let i = a; i < Math.min(16, a + n); i++) hh[i] = p('3', '4', '4');
  }
  return [
    K,
    k == 'boom' ? '0000100000001000' : k == 'drill' ? p('0000000010000000', '0000000010000020', '0000000010000010') : '0000000010000000',
    hh.join(''),
    k == 'boom' ? '0'.repeat(16) : p('0000000010000000', '0'.repeat(16)),
    p('0'.repeat(16), '0000000000000010', '0000001000000000'),
  ];
}
/* 808-as basszus: a lábdobbal együtt szól és hosszan kitart, néha feljebb csúszik */

/** bass808: A lábdobot követő, csúszó 808-as basszus. */
function bass808(b, k) {
  const n = Array(16).fill('.'),
    g = Array(16).fill('0'),
    a = Array(16).fill('0');
  [...b[0]].forEach((x, i) => {
    if (x == '1') n[i] = '0';
  });
  n[0] = '0';
  a[0] = '1';
  const u = n.map((x, i) => (x != '.' && i ? i : -1)).filter((i) => i > 0);
  if (u.length && rnd(3)) {
    const i = pick(u);
    n[i] = pick(['2', '3', '0']);
  }
  if (k == 'drill' || rnd(2)) {
    const i = pick([13, 14, 15]);
    if (n[i] == '.') {
      n[i] = pick(['4', '2', '4']);
      g[i] = '1';
    }
  }
  if (k == 'drill' && rnd(2) && n[6] == '.') {
    n[6] = pick(['2', '4']);
    g[6] = '1';
  }
  return { n: n.join(''), a: a.join(''), g: g.join(''), k: -1 };
}
/* sétáló basszus negyedekben, és a latin hármas-hármas-kettes lüktetés */

/** walkBass: Sétáló jazzbasszus negyedekben. */
function walkBass() {
  const p = pick(['0...1...2...3...', '0...2...3...2...', '0...3...2...1...', '0...2...1...2...', '0...1...2...1...']);
  return { n: rnd(3) ? p : p.slice(0, 14) + pick(['3', '1', '2']) + '.', a: '1000000000000000', g: '0'.repeat(16), k: -1 };
}

/** tresBass: Latin 3-3-2-es basszus. */
const tresBass = () => ({
    n: pick(['0..0..0.0..0..0.', '0..0..0.0..0..3.', '0.....0.0...0...', '0..0..2.0..0..2.']),
    a: '1000000010000000',
    g: '0'.repeat(16),
    k: -1,
  }),
  /** bBass: A stílushoz illő basszusritmus. */
  bBass = (b, n, k) => (k == 'jazz' ? walkBass() : k == 'regg' ? tresBass() : grooveBass(b, n));

/** beatSong: Teljes trap, drill vagy boom bap dal. */
function beatSong(sub) {
  const k = sub || pick(GN.hip[1]),
    Z = ST[k],
    lo = k == 'lofih',
    af = k == 'afrob',
    jz = k == 'jazz',
    ns = k == 'neo',
    rg = k == 'regg',
    bm = k == 'boom' || lo || af || jz || ns || rg,
    CH = CHR[S.chr],
    gb = k + (CH ? S.chr : '');
  stopSoft();
  const keepB = S.sec && S.gb == gb;
  S.nt = 'mel';
  S.oct = 0;
  S.xo = {};
  S.xn = {};
  S.notes = [];
  S.xt = [];
  S.gone = {};
  S.solo = [];
  S.fxc = {};
  S.dep = {};
  S.kk = null;
  S.clips = null;
  S.parts = [{ id: 'p' + nid(), name: 'Verze', d: null }];
  S.pid = S.parts[0].id;
  S.tr = {};
  S.fx = '';
  S.bars = 8;
  S.mood = 1;
  S.et = 'mel';
  S.smp = {};
  if (!S.strict) S.key = CH && CH.key != null ? CH.key : pick([0, 1, 2, 3, 5, 6, 8, 10]);
  if (!keepB) S.bpm = CH ? CH.bpm : Z[3] + rnd(7) - 3;
  S.gb = gb;
  applyStyle(k);
  if (CH && CH.sw) S.swing = CH.sw;
  S.bars = 8;
  S.chords = Array.from({ length: 8 }, (_, i) => S.chords[i % 4]);
  putS(
    'mel',
    pick(
      jz
        ? [
            [4, 0],
            [4, 8],
            [6, 5],
            [4, 1],
          ]
        : ns
          ? [
              [4, 8],
              [4, 1],
              [8, 5],
              [4, 11],
            ]
          : rg
            ? [
                [3, 1],
                [3, 11],
                [6, 6],
                [6, 15],
                [3, 4],
              ]
            : af
              ? [
                  [3, 3],
                  [3, 13],
                  [6, 2],
                  [4, 1],
                  [3, 2],
                ]
              : lo
                ? [
                    [4, 0],
                    [4, 1],
                    [4, 7],
                    [8, 26],
                  ]
                : bm
                  ? [
                      [4, 1],
                      [4, 0],
                      [4, 2],
                      [4, 7],
                    ]
                  : [
                      [6, 1],
                      [4, 0],
                      [3, 0],
                      [3, 5],
                      [6, 2],
                      [7, 0],
                      [8, 15],
                    ],
    ),
  );
  putS(
    'acc',
    pick(
      jz
        ? [
            [4, 8],
            [4, 0],
            [4, 1],
          ]
        : ns
          ? [
              [4, 1],
              [4, 8],
              [4, 11],
            ]
          : rg
            ? [
                [5, 7],
                [5, 5],
                [8, 21],
              ]
            : bm
              ? [
                  [4, 2],
                  [4, 8],
                  [8, 26],
                  [4, 1],
                ]
              : [
                  [5, 0],
                  [5, 2],
                  [5, 5],
                  [8, 21],
                  [5, 3],
                ],
    ),
  );
  S.inst = 'my';
  S.uacc = true;
  S.ubass = false;
  riGen(k);
  S.bg = { on: true, ch: bm ? 'gumi' : 'b808', rate: '1/4', p: null };
  S.bg.p = {
    ...BC[S.bg.ch][1],
    ...(bm
      ? { cut: 42, env: 30, res: 16, dec: 45, drv: 22, sub: 40, len: 80, gl: 15 }
      : { drv: 44, gl: k == 'drill' ? 85 : 60, dec: 85, len: 100 }),
  };
  const R = addTrack('ctr');
  putS(
    R,
    pick(
      bm
        ? [
            [5, 5],
            [8, 24],
          ]
        : [
            [5, 5],
            [7, 0],
            [8, 17],
            [5, 3],
          ],
    ),
  );
  S.xt.find((x) => x.id == R).name = bm ? 'Vonósok' : 'Sötét szőnyeg';
  const Pq = af || rg ? addTrack('perc') : null;
  if (Pq) S.mix[Pq] = 72;
  let G = null;
  if (!bm) {
    G = addTrack('arp');
    putS(
      G,
      pick([
        [6, 1],
        [3, 0],
        [6, 3],
        [3, 9],
      ]),
    );
    S.xt.find((x) => x.id == G).name = 'Csengők';
  }
  Object.assign(S.mix, { mel: 78, acc: bm ? 66 : 54, bass: bm ? 64 : 74, drum: 80, [R]: 46 });
  if (G) S.mix[G] = 38;
  for (const [t] of T4) S[t] = true;
  S.master = 82;
  S.sc = bm ? 18 : 26;
  S.echo = 16;
  S.rev = 22;
  S.ch[R].pan = 18;
  if (G) {
    S.ch[G].pan = -28;
    S.ch[G].es = 35;
  }
  S.ch.mel = { ...CH0.mel, es: 35, rs: 45 };
  const V = beatRows(k);
  S.kit = pick(
    jz
      ? ['br', 'br', 'ak']
      : ns
        ? ['lf', 'ak', 'br']
        : rg
          ? ['t8', 't9', 't8']
          : af
            ? ['ak', 't9', 'deep']
            : lo
              ? ['lf', 'lf', 'br']
              : bm
                ? ['lf', 'ak', 'lf']
                : ['t8', 't8', 't9'],
  );
  S.di = 0;
  S.dv = DN.map((_, i) => ({ b: i ? beatRows(k) : [...V], kit: S.kit }));
  S.beat = [...V];
  S.bs = bm ? bBass(V, 2, k) : bass808(V, k);
  S.ap = rg
    ? pick(['80000000', '80000000', '30030020'])
    : jz || ns
      ? pick(['30050000', '30050000', '40004000', '80000000'])
      : bm
        ? pick(['30050000', '40004000', '30020030'])
        : pick(['80000000', '80000000', '30030020']);
  const mk = (n, f) => {
      const id = 'p' + nid(),
        d = grab(PK);
      d.tr = {};
      d.fx = '';
      f(d);
      S.parts.push({ id, name: n, d });
      return id;
    },
    V1 = S.pid,
    cs = Z[2].filter((x) => x.join() != S.chords.slice(0, 4).join()),
    c2 = rnd(2) ? pick(cs) : S.chords.slice(0, 4);
  const W = beatRows(k);
  W[0] = V[0];
  W[1] = V[1];
  const Rf = mk('Refrén', (d) => {
      d.chords = Array.from({ length: 8 }, (_, i) => c2[i % 4]);
      d.beat = W;
      d.bs = bm ? bBass(W, 3, k) : bass808(W, k);
    }),
    In = mk('Intró', (d) => {
      d.beat = [Z0, Z0, V[2].replace(/[34]/g, '1'), Z0, Z0];
    }),
    Bk = mk('Kiállás', (d) => {
      d.beat = [Z0, Z0, '1000100010001000', Z0, Z0];
      d.ap = '80000000';
    });
  for (const t of MEL())
    if (t != 'mel')
      for (const ids of [[V1, In, Bk], [Rf]]) {
        const N = inPart(ids[0], () => clone(genFor(t)));
        ids.forEach((i) => setN(i, t, N));
      }
  const F = (t, L) => (S.fxc[t] = L.map(([t, p]) => ({ id: nid(), t, on: true, p: { ...FC0(t), ...p } })));
  F('mel', [
    ['eq', { lc: 34, hc: bm ? 74 : 90, hi: bm ? 0 : 3 }],
    ['delay', { tm: '1/8P', fb: 34, tone: 44, mix: 18 }],
    ['rev', { size: bm ? 34 : 58, mix: bm ? 12 : 24 }],
  ]);
  F('acc', [
    ['eq', { lc: 36, hc: bm ? 72 : 84 }],
    ['rev', { size: 60, mix: bm ? 12 : 30 }],
    ['wid', { w: 140 }],
  ]);
  F('drum', [
    ['eq', { hi: bm ? -1 : 3, mf: 62, mid: 2 }],
    ['comp', { th: -16, ra: 3, at: 20, re: 110, mk: 3 }],
  ]);
  F('bass', [
    ['comp', { th: -18, ra: 4, mk: 3 }],
    ['wid', { w: 0 }],
  ]);
  F('master', [
    ['eq', { lc: 3, hi: bm ? -1 : 1 }],
    ['comp', { th: -14, ra: 2, at: 28, re: 180, mk: 2 }],
  ]);
  const L = HIP[S.glen] || HIP.m,
    NM = ['Intró', 'Verze', 'Refrén', 'Verze 2', 'Refrén 2', 'Kiállás', 'Refrén 3', 'Outró'],
    K = [],
    sec = [],
    me = [],
    lv = [84, 84, 93, 86, 95, 88, 100, 90];
  let s = 0;
  const c = (t, p, a, l, x) => {
    if (t && l > 0) K.push({ t, p, s: a, l, o: 0, ...x });
  };
  const EN = rnd(2);
  L.forEach((l, i) => {
    sec.push({ n: NM[i], s, l });
    const h2 = l >> 1;
    me.push([s, lv[i]], [s + l - 0.1, i == 7 && !EN ? 35 : lv[i]]);
    if (i == 0) {
      c('mel', In, s, l, { au: 'open' });
      c('acc', In, s, l, { au: 'in' });
      c('drum', In, s + h2, l - h2);
      c('fx', 'rise', s + l - Math.min(2, l), Math.min(2, l));
    }
    if (i == 1 || i == 3) {
      c('drum', V1, s, l, { f: 1 });
      c('bass', V1, s, l);
      c('mel', V1, s, l);
      if (i == 3) c('acc', V1, s, l);
      if (bm) c('acc', V1, s, i == 3 ? 0 : l);
      if (G) c(G, V1, s + h2, l - h2);
      if (i == 3) c(R, V1, s + h2, l - h2, { au: 'in' });
    }
    if (i == 2 || i == 4 || i == 6) {
      for (const t of ['drum', 'bass', 'acc', 'mel', R]) c(t, Rf, s, l, t == 'drum' ? { f: 1 } : {});
      if (i > 2) c(G, Rf, s, l);
      c('fx', 'boom', s, 1);
    }
    if (i == 5) {
      c('mel', Bk, s, l, { au: 'open' });
      c('acc', Bk, s, l);
      c(R, Bk, s, l, { au: 'in' });
      c('bass', V1, s, h2, { au: 'close' });
      c('drum', Bk, s + h2, l - h2, { au: 'in' });
      c('fx', 'rise', s + l - Math.min(4, l), Math.min(4, l));
    }
    if (i == 7 && EN)
      endLoop(c, s, l, [
        ['drum', V1],
        ['mel', V1],
        ['bass', V1],
        ['acc', V1],
      ]);
    if (i == 7 && !EN) {
      c('drum', V1, s, h2);
      c('bass', V1, s, h2);
      c('mel', V1, s, l, { au: 'close' });
      c('acc', V1, s, l, { au: 'out' });
    }
    s += l;
  });
  S.env = { master: me };
  S.fs = rnd(997);
  S.fo = 1;
  S.ax = {};
  setMel(mGrp().map((g) => newMel(g[0].id)));
  if (jz || ns)
    eachP((d) => {
      d.cx = d.chords.map((c, i) => ok9(c, (jz ? ['7', '7', '7', '9'] : ['7', '9', '7', '9'])[i % 4]));
    });
  if (k == 'boom') ghostAll();
  if (!bm && rnd(5) < 3)
    for (const p of S.parts)
      inPart(p.id, () => {
        const N = notesOf('mel'),
          M = N.filter((x) => x.s % 16 > 1);
        if (M.length > 4) setN(p.id, 'mel', M);
      });
  if (Pq) {
    percAll();
    for (const x of [...K]) if (x.t == 'drum' && x.p != In) c(Pq, x.p, x.s, x.l);
  }
  S.lz = lo ? 45 : ns ? 50 : jz ? 15 : rg ? 0 : af ? 0 : bm ? 35 : 0;
  S.ca = 0;
  crashAll(K, sec);
  blur(K, sec);
  S.clips = K;
  S.sec = sec;
  S.mode = 'song';
  S.loop = true;
  S.pz = Math.max(7, Math.min(14, S.pz));
  brush = V1;
  selC = -1;
  cur0 = 0;
  pv = null;
}
