/* Saját stílusom: a hét feltöltött számból mért közös jegyek. Kettes-négyes pergő, a lábdobbal együtt mozgó basszus, négyütemes akkordkör, verze-refrén szerkezet egy kiállással, telt mélyközép és lágy magasak */
const OWN = { s: [4, 16, 8, 8, 8, 8, 16, 4], m: [8, 16, 8, 16, 8, 8, 24, 8], l: [16, 16, 16, 16, 16, 16, 32, 16] };

/** grooveBass: Groove-os basszus a dobhoz. */
function grooveBass(beat, busy) {
  const K = [...(beat[0] || '').padEnd(16, '0')],
    four = /^1000100010001000$/.test(K.join('')),
    n = Array(16).fill('.'),
    a = Array(16).fill('0'),
    g = Array(16).fill('0');
  for (let i = 0; i < 16; i++) if (four ? i % 4 == 2 || i == 0 : K[i] == '1') n[i] = '0';
  n[0] = '0';
  a[0] = '1';
  const free = [3, 6, 7, 10, 11, 14, 15]
    .filter((i) => n[i] == '.' && !(four && i % 4 == 0))
    .sort(() => Math.random() - 0.5)
    .slice(0, busy);
  free.forEach((i, q) => {
    n[i] = pick(i > 12 ? ['3', '4', '2'] : ['2', '0', '4', '3']);
    if (i > 12 && rnd(2)) g[0] = '1';
  });
  return { n: n.join(''), a: a.join(''), g: g.join(''), k: -1 };
}

/** ownSong: Teljes dal a saját stílusban. */
function ownSong(sub) {
  const k = sub || pick(GN.sajat[1]);
  if (k == 'sj5') return clubSong();
  const Z = ST[k],
    club = k == 'sj4',
    slow = k == 'sj2';
  stopSoft();
  const keepB = S.sec && S.gb == k;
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
  S.mood = slow ? 0 : 1;
  S.et = 'mel';
  S.smp = {};
  if (!S.strict) S.key = pick([1, 3, 8, 9, 4, 6, 2]);
  if (!keepB) S.bpm = Z[3] + rnd(5) - 2;
  S.gb = k;
  applyStyle(k);
  S.bars = 8;
  S.chords = Array.from({ length: 8 }, (_, i) => S.chords[i % 4]);
  putS(
    'mel',
    pick(
      slow
        ? [
            [3, 5],
            [8, 1],
            [8, 26],
            [6, 10],
            [8, 5],
          ]
        : k == 'sj3'
          ? [
              [2, 5],
              [8, 12],
              [4, 5],
              [8, 15],
            ]
          : [
              [4, 1],
              [8, 26],
              [8, 12],
              [4, 10],
              [8, 10],
            ],
    ),
  );
  putS(
    'acc',
    pick(
      slow
        ? [
            [8, 21],
            [8, 24],
            [5, 5],
            [8, 23],
          ]
        : k == 'sj3'
          ? [
              [4, 5],
              [4, 11],
              [8, 28],
              [4, 3],
            ]
          : [
              [4, 8],
              [4, 1],
              [8, 26],
              [8, 28],
              [4, 13],
            ],
    ),
  );
  S.bg = { on: true, ch: pick(slow ? ['gumi', 'b808'] : ['gumi', 'gumi', 'b808']), rate: '1/4', p: null };
  S.bg.p = {
    ...BC[S.bg.ch][1],
    cut: slow ? 44 : 52,
    env: slow ? 32 : 46,
    res: 22,
    dec: 45,
    drv: 24,
    sub: 24,
    len: slow ? 92 : 72,
    gl: 30,
  };
  const R = addTrack('ctr');
  putS(
    R,
    pick([
      [8, 21],
      [8, 24],
      [5, 5],
      [8, 17],
    ]),
  );
  S.xt.find((x) => x.id == R).name = 'Vonós szőnyeg';
  const G = addTrack('arp');
  putS(
    G,
    pick(
      slow
        ? [
            [3, 3],
            [8, 7],
            [8, 1],
          ]
        : [
            [3, 5],
            [8, 7],
            [8, 3],
            [3, 8],
          ],
    ),
  );
  S.xt.find((x) => x.id == G).name = 'Pengetett kíséret';
  Object.assign(S.mix, { mel: 76, acc: 68, bass: 58, drum: 68, [R]: 50, [G]: 50 });
  for (const [t] of T4) S[t] = true;
  S.master = 80;
  S.ch[R].pan = 18;
  S.ch[G].pan = -24;
  S.ch[G].es = 25;
  S.ch[R].es = 0;
  S.ch.mel = { ...CH0.mel, es: 35, rs: 45 };
  S.ch[R].hi = -2;
  S.echo = 10;
  S.rev = 18;
  S.di = 0;
  const V = Z[13],
    kit = pick({ sj1: ['ak', 't8'], sj2: ['br', 'lf', 'ak'], sj3: ['ak', 'lf'], sj4: ['deep', 't9'] }[k]);
  S.dv = drums5();
  S.dv[0].b = [...V];
  S.dv.forEach((x) => (x.kit = kit));
  S.kit = kit;
  S.beat = [...V];
  S.bs = grooveBass(V, slow ? 1 : 2);
  /* a refrén más akkordkört és saját dallamot kap */
  const mk = (n, f) => {
      const id = 'p' + nid(),
        d = grab(PK);
      d.tr = {};
      d.fx = '';
      f(d);
      S.parts.push({ id, name: n, d });
      return id;
    },
    cs = Z[2].filter((x) => x.join() != S.chords.slice(0, 4).join()),
    c2 = pick(cs.length ? cs : Z[2]);
  const hat = (x) => x.map((v, i) => (i == 4 ? '0000000000000010' : v)),
    V1 = S.pid,
    Rf = mk('Refrén', (d) => {
      d.chords = Array.from({ length: 8 }, (_, i) => c2[i % 4]);
      d.beat = club ? [...V] : hat(V).map((v, i) => (i == 2 ? '1010101010101010' : v));
      d.bs = grooveBass(V, slow ? 2 : 3);
      d.ap = slow ? '40004000' : '40004000';
    }),
    In = mk('Intró', (d) => {
      d.beat = [V[0], Z0, V[2], Z0, Z0];
    }),
    Bk = mk('Kiállás', (d) => {
      d.beat = [Z0, Z0, '1000100010001000', Z0, Z0];
      d.ap = '80000000';
    });
  const as = (ids, t) => {
    const o = S,
      d = PD(ids[0]);
    S = { ...S, ...d };
    let N;
    try {
      N = clone(genFor(t));
    } finally {
      S = o;
    }
    ids.forEach((i) => setN(i, t, N));
  };
  for (const t of MEL()) {
    if (t == 'mel') {
      as([V1, In, Bk], t);
      const m0 = S.mood;
      S.mood = Math.min(2, m0 + 1);
      as([Rf], t);
      S.mood = m0;
    } else {
      as([V1, In, Bk], t);
      as([Rf], t);
    }
  }
  const Rz = twin(Rf, 'Refrén 3');
  S.fs = rnd(997);
  const F = (t, L) => (S.fxc[t] = L.map(([t, p]) => ({ id: nid(), t, on: true, p: { ...FC0(t), ...p } })));
  F('mel', [
    ['eq', { lc: 30, hc: 92, hi: 3 }],
    ['delay', { tm: '1/8P', fb: 28, tone: 42, mix: 14 }],
    ['rev', { size: 38, mix: 16 }],
  ]);
  F('acc', [
    ['eq', { lc: 28, hc: 92, hi: 4 }],
    ['cho', { rt: '1/1', dep: 30, mix: 28 }],
  ]);
  F('drum', [
    ['eq', { lo: -4, mf: 72, mid: 4, hi: 2 }],
    ['comp', { th: -18, ra: 3, at: 22, re: 120, mk: 3 }],
    ['rev', { size: 18, pre: 5, tone: 55, mix: 9 }],
  ]);
  F('bass', [
    ['comp', { th: -20, ra: 4, mk: 3 }],
    ['wid', { w: 0 }],
  ]);
  F('master', [
    ['eq', { lc: 4, lo: -2, mf: 68, mid: 3, hi: -1, hc: 93 }],
    ['comp', { th: -15, ra: 2.2, at: 25, re: 200, mk: 2 }],
    ['wid', { w: 135 }],
  ]);
  const L = OWN[S.glen] || OWN.m,
    NM = ['Intró', 'Verze', 'Refrén', 'Verze 2', 'Refrén 2', 'Kiállás', 'Refrén 3', 'Outró'],
    K = [],
    sec = [],
    me = [],
    lv = [86, 84, 91, 86, 94, 90, 100, 92];
  let s = 0;
  const c = (t, p, a, l, x) => {
    if (l > 0) K.push({ t, p, s: a, l, o: 0, ...x });
  };
  const EN = rnd(2);
  L.forEach((l, i) => {
    sec.push({ n: NM[i], s, l });
    const h2 = l >> 1;
    me.push([s, lv[i]], [s + l - 0.1, i == 5 ? 94 : i == 7 && !EN ? 35 : lv[i]]);
    if (i == 0) {
      c(G, In, s, l, { au: 'in' });
      c('drum', In, s + h2, l - h2);
      c('acc', In, s, l, { au: 'open' });
      c('bass', V1, s + h2, l - h2);
    }
    if (i == 1 || i == 3) {
      c('drum', V1, s, l, { f: 1 });
      c('bass', V1, s, l);
      c('acc', V1, s, l);
      c('mel', V1, s + (i == 1 && l >= 16 ? 4 : 0), l - (i == 1 && l >= 16 ? 4 : 0));
      if (i == 3) c(G, V1, s, l);
      else c(G, V1, s + h2, l - h2);
      if (i == 3 && l >= 16) c(R, V1, s + h2, l - h2, { au: 'in' });
    }
    if (i == 2 || i == 4 || i == 6) {
      const Q = i == 6 ? Rz : Rf;
      for (const t of ['drum', 'bass', 'acc', 'mel', R]) c(t, Q, s, l, t == 'drum' ? { f: 1 } : {});
      if (i > 2) c(G, Q, s, l);
      if (i == 6) c('fx', 'boom', s, 1);
    }
    if (i == 5) {
      c('acc', Bk, s, l);
      c(R, Bk, s, l, { au: 'open' });
      c('mel', Bk, s + h2, l - h2, { au: 'in' });
      c('bass', V1, s + h2, l - h2, { au: 'open' });
      c('drum', Bk, s + h2, l - h2, { au: 'in' });
    }
    if (i == 7 && EN)
      endLoop(c, s, l, [
        ['drum', V1],
        [G, V1],
        ['bass', V1],
        ['acc', V1],
      ]);
    if (i == 7 && !EN) {
      c('drum', V1, s, l);
      c('bass', V1, s, l);
      c('acc', V1, s, l, { au: 'out' });
      c(G, V1, s, l, { au: 'out' });
    }
    s += l;
  });
  S.env = { master: me };
  S.fo = 1;
  S.ax = {};
  setMel(mGrp().map((g) => newMel((g.find((x) => !mTwin(x)) || g[0]).id)));
  ghostAll();
  percAll();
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
