const CLB = { s: [16, 16, 8, 16, 8, 8, 16, 12], m: [16, 24, 8, 24, 8, 16, 32, 16], l: [32, 32, 16, 32, 16, 16, 32, 32] };

/** clubSong: Teljes dal a hipnotikus klubstílusban. */
function clubSong() {
  const k = 'sj5',
    Z = ST[k];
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
  S.parts = [{ id: 'p' + nid(), name: 'Groove', d: null }];
  S.pid = S.parts[0].id;
  S.tr = {};
  S.fx = '';
  S.bars = 8;
  S.mood = 1;
  S.et = 'mel';
  S.smp = {};
  if (!S.strict) S.key = pick([0, 2, 3, 5, 7, 8, 9]);
  if (!keepB) S.bpm = 126;
  S.gb = k;
  applyStyle(k);
  S.bars = 8;
  const x = pick([5, 6, 3]);
  S.chords = [0, 0, 0, 0, x, x, x, x];
  putS(
    'mel',
    pick([
      [8, 0],
      [8, 8],
      [8, 3],
      [8, 4],
      [8, 7],
      [3, 9],
    ]),
  );
  putS(
    'acc',
    pick([
      [8, 20],
      [8, 17],
      [8, 24],
      [8, 30],
      [8, 31],
    ]),
  );
  S.bg = { on: true, ch: pick(['gumi', 'b808', 'reese']), rate: '1/4', p: null };
  S.bg.p = { ...BC[S.bg.ch][1], cut: 40, env: 34, res: 14, dec: 40, drv: 18, sub: 62, len: 70, gl: 10, mov: S.bg.ch == 'reese' ? 12 : 0 };
  const A = addTrack('arp');
  putS(
    A,
    pick([
      [8, 1],
      [8, 5],
      [8, 0],
      [3, 6],
      [8, 4],
    ]),
  );
  S.xt.find((q) => q.id == A).name = 'Hipnotikus kör';
  const P = addTrack('ctr');
  putS(
    P,
    pick([
      [8, 17],
      [8, 19],
      [8, 22],
      [8, 18],
    ]),
  );
  S.xt.find((q) => q.id == P).name = 'Szőnyeg';
  Object.assign(S.mix, { mel: 80, acc: 72, bass: 64, drum: 78, [A]: 70, [P]: 68 });
  for (const [t] of T4) S[t] = true;
  S.master = 84;
  S.ch[A].pan = -22;
  S.ch[A].es = 45;
  S.ch[P].pan = 15;
  S.ch[P].es = 0;
  S.ch.mel = { ...CH0.mel, es: 55 };
  S.echo = 16;
  S.rev = 20;
  const V = Z[13],
    kit = pick(['mel', 'deep', 't9']);
  S.dv = drums5();
  S.dv[0].b = [...V];
  S.dv.forEach((q) => (q.kit = kit));
  S.kit = kit;
  S.di = 0;
  S.beat = [...V];
  /* basszus: mindig a lábdobok között, nyolcadokon, itt-ott egy tizenhatoddal */
  const bp = (b) => {
    const n = [...'..0...0...0...0.'];
    [3, 7, 11, 15, 14, 10]
      .sort(() => Math.random() - 0.5)
      .slice(0, b)
      .forEach((i) => (n[i] = pick(['0', '0', '4', '2', '3'])));
    return { n: n.join(''), a: '0010000000100000', g: '0'.repeat(16), k: 0 };
  };
  S.bs = bp(2);
  const V1 = S.pid,
    mk = (n, f) => {
      const id = 'p' + nid(),
        d = grab(PK);
      d.tr = {};
      d.fx = '';
      f(d);
      S.parts.push({ id, name: n, d });
      return id;
    };
  const In = mk('Lábdob és cin', (d) => {
      d.beat = [V[0], Z0, '0010001000100010', Z0, Z0];
    }),
    Gr = mk('Groove 2', (d) => {
      d.beat = [V[0], Z0, V[2], Z0, V[4]];
    }),
    Tm = mk('Téma', (d) => {
      d.beat = [V[0], '0000000000000001', V[2], V[3], V[4]];
      d.bs = bp(3);
    }),
    Bk = mk('Kiállás', (d) => {
      d.beat = [Z0, Z0, '0010001000100010', Z0, Z0];
    }),
    Dr = mk('Drop', (d) => {
      d.beat = [V[0], '0000000100000010', '1111111111111111', V[3], V[4]];
      d.bs = bp(4);
    });
  const all = S.parts.map((p) => p.id);
  for (const t of MEL()) {
    const o = S;
    let N;
    S = { ...S, bars: 8 };
    try {
      N = clone(genFor(t));
    } finally {
      S = o;
    }
    if (t == 'mel') {
      /* négy ütem motívum, négy ütem pihenő vagy válasz: teret hagy */ const q = N.filter((n) => n.s < 32),
        w = clone(q).map((n) => ({ ...n, s: n.s + 32, r: n.s % 8 == 0 ? snap(n.r, 4 + (n.s >> 3)) : n.r }));
      N = q.concat(rnd(3) ? w.filter((_, i) => i % 3) : w);
    }
    all.forEach((i) => setN(i, t, N));
  }
  const Pc = addTrack('perc');
  S.mix[Pc] = 68;
  S.ch[Pc].es = 15;
  S.ch[Pc].rs = 40;
  const F = (t, L) => (S.fxc[t] = L.map(([t, p]) => ({ id: nid(), t, on: true, p: { ...FC0(t), ...p } })));
  F('mel', [
    ['eq', { lc: 38, hc: 94, hi: 4 }],
    ['delay', { tm: '1/8P', fb: 55, tone: 45, mix: 32 }],
    ['rev', { size: 55, mix: 26 }],
  ]);
  F('acc', [
    ['eq', { lc: 40, mf: 50, mid: 3, hi: 3 }],
    ['rev', { size: 60, mix: 30 }],
    ['wid', { w: 150 }],
  ]);
  F('drum', [
    ['eq', { lo: 0, mf: 70, mid: 5, hi: 9 }],
    ['comp', { th: -16, ra: 3, at: 24, re: 100, mk: 3 }],
  ]);
  F('bass', [
    ['comp', { th: -20, ra: 5, mk: 4 }],
    ['wid', { w: 0 }],
  ]);
  F('master', [
    ['eq', { lc: 3, lo: 0, mf: 52, mid: 3, hi: 2 }],
    ['comp', { th: -16, ra: 2.5, at: 28, re: 160, mk: 6 }],
  ]);
  const L = CLB[S.glen] || CLB.m,
    NM = ['Intró', 'Groove', 'Átvezetés', 'Téma', 'Lebontás', 'Kiállás', 'Drop', 'Outró'],
    K = [],
    sec = [],
    me = [],
    lv = [90, 94, 92, 96, 92, 96, 100, 95];
  let s = 0;
  const c = (t, p, a, l, x) => {
    if (l > 0) K.push({ t, p, s: a, l, o: 0, ...x });
  };
  const EN = rnd(2);
  L.forEach((l, i) => {
    sec.push({ n: NM[i], s, l });
    const h2 = l >> 1,
      q = l >> 2;
    me.push(
      [s, lv[i]],
      ...(i == 5
        ? [
            [s + l - 0.27, 94],
            [s + l - 0.25, 4],
            [s + l - 0.02, 4],
          ]
        : [[s + l - 0.1, i == 7 && !EN ? 45 : lv[i]]]),
    );
    if (i == 0) {
      c('drum', In, s, h2);
      c('drum', Gr, s + h2, l - h2, { f: 1 });
      c('bass', V1, s + h2, l - h2, { au: 'open' });
      c(A, V1, s + l - q, q, { au: 'in' });
    }
    if (i == 1) {
      c(Pc, V1, s + h2, l - h2);
      c('drum', V1, s, l, { f: 1 });
      c('bass', V1, s, l);
      c(A, V1, s, l, { au: 'open' });
      c('acc', V1, s + h2, l - h2, { au: 'in' });
    }
    if (i == 2) {
      c('drum', Gr, s, l, { f: 1 });
      c('bass', V1, s, l, { au: 'close' });
      c('mel', V1, s, l, { au: 'open' });
      c('fx', 'rise', s + l - 4, 4);
    }
    if (i == 3) {
      c(Pc, Tm, s, l);
      c('fx', 'boom', s, 1);
      c('drum', Tm, s, l, { f: 1 });
      c('bass', Tm, s, l);
      c('mel', Tm, s, l);
      c('acc', Tm, s, l);
      c(A, Tm, s + h2, l - h2, { au: 'in' });
    }
    if (i == 4) {
      c('drum', Gr, s, l, { f: 1 });
      c('bass', V1, s, h2);
      c('mel', Bk, s, l);
      c(P, Bk, s, l, { au: 'in' });
    }
    if (i == 5) {
      c(P, Bk, s, l);
      c('acc', Bk, s, l, { au: 'open' });
      c('mel', Bk, s, l, { au: 'open' });
      c(A, Bk, s + h2, l - h2, { au: 'open' });
      c('drum', Bk, s + h2, l - h2 - 1, { au: 'in' });
      c('fx', 'rise', s + l - Math.min(8, h2), Math.min(8, h2));
    }
    if (i == 6) {
      c('fx', 'boom', s, 1);
      for (const t of ['drum', 'bass', 'mel', 'acc', A, Pc]) c(t, Dr, s, l, t == 'drum' ? { f: 1 } : {});
      c(P, Dr, s + h2, l - h2, { au: 'in' });
    }
    if (i == 7 && EN)
      endLoop(c, s, l, [
        ['drum', V1],
        [Pc, V1],
        [A, V1],
        ['bass', V1],
        ['acc', V1],
      ]);
    if (i == 7 && !EN) {
      c('drum', V1, s, h2, { f: 1 });
      c('drum', In, s + h2, l - h2);
      c('bass', V1, s, l - q, { au: 'close' });
      c(Pc, V1, s, l - q);
      c(A, V1, s, h2, { au: 'close' });
      c('acc', V1, s, h2, { au: 'out' });
    }
    s += l;
  });
  S.env = { master: me };
  S.fs = rnd(997);
  S.fo = 1;
  S.ax = {};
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
const Z0 = '0'.repeat(16);

/** genSong0: Új dal a választott műfajban. */
function genSong0() {
  S.rg = 2;
  keyM = {};
  if (S.zero) nuSave();
  S.zero = 0;
  if (bus && bus.cov) bus.cut();
  const [g0, sub] = $('ggn').value.split('.'),
    C0 = CHR[$('gch').value];
  if (!C0 && g0 == 'sajat') {
    S.chr = '';
    S.tk = 0;
    return ownSong(sub);
  }
  if (!C0 && g0 == 'hip') {
    S.chr = '';
    S.tk = 0;
    return beatSong(sub);
  }
  if (!C0 && g0 == 'dub') {
    S.chr = '';
    S.tk = 0;
    return dubSong();
  }
  if (C0 && C0.hip) {
    S.chr = $('gch').value;
    S.tk = 0;
    return beatSong(C0.hip);
  }
  const g = C0 ? C0.g : g0,
    [, sts, , , , bp0] = GN[g],
    bpm = C0 ? C0.bpm : bp0,
    k = pick(C0 ? C0.st : sts),
    keepB = S.sec && S.gb == g && (S.chr || '') == $('gch').value;
  stopSoft();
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
  S.parts = [{ id: 'p' + nid(), name: 'Groove', d: null }];
  S.pid = S.parts[0].id;
  S.tr = {};
  S.fx = '';
  S.bars = 8;
  S.mood = g == 'minim' || g == 'techno' ? pick([0, 1]) : 1;
  if (!S.strict) S.key = C0 && C0.key != null ? C0.key : pick(g == 'melt' ? [4, 5, 6, 7, 8, 9, 10] : [0, 2, 4, 5, 7, 9, 10]);
  if (bpm && !keepB) S.bpm = bpm;
  S.gb = g;
  applyStyle(k);
  S.bars = 8;
  S.chords = Array.from({ length: 8 }, (_, i) => S.chords[i % 4]);
  if (EL.includes(k) && (rnd(5) < 3 || !S.chords.every(okD))) {
    const pg = progGen();
    S.chords = S.chords.map((_, i) => pg[i % 4]);
  }
  if (EL.includes(k)) {
    const M8 = /^(melt|prog|melh)$/.test(g),
      q8 = (a, b) => [8, a + rnd(b - a + 1)];
    putS('mel', M8 && rnd(5) ? pick([q8(0, 9), q8(10, 16), q8(0, 9), q8(25, 28)]) : pick(GS.mel));
    putS('acc', M8 && rnd(6) ? pick([q8(17, 24), q8(17, 24), q8(29, 31)]) : pick(GS.acc));
    const [c, p] = pick(GS.bass);
    S.bg = { on: true, ch: c, rate: pick(['1/4', '1/8']), p: { ...BC[c][1] } };
    S.bs = kickFit(bpat(p), S.beat);
    S.ap = pick([
      '80000000',
      '80000000',
      '40004000',
      '30030020',
      '20020020',
      ...(/^(prog|trance|house|melt|melh)$/.test(g) ? ['20202020', '20202020', '11111111'] : []),
      S.ap,
    ]);
  }
  const CH = CHR[$('gch').value],
    mx = !!CH || g == 'melt';
  S.chr = CH ? $('gch').value : '';
  S.tk = mx ? 1 : 0;
  if (mx) {
    const cb = !CH || CH.x.some((a) => a.some(Boolean)),
      x =
        cb && rnd(2)
          ? colBar(S.chords.slice(0, 4))
          : pick(
              CH
                ? CH.x
                : [
                    ['', '9', '7', ''],
                    ['7', '7', '9', '7'],
                    ['', '', '', ''],
                  ],
            );
    S.cx = Array.from({ length: 8 }, (_, i) => ok9(S.chords[i], x[i % 4]));
  }
  if (CH) S.swing = CH.sw || S.swing;
  if (mx && !CH && rnd(2)) ((S.bg = { on: true, ch: 'roll', rate: '1/4', p: { ...BC.roll[1] } }), (S.bs = roll()));
  if (CH) {
    putS('mel', pick(CH.mel));
    putS('acc', pick(CH.acc));
    const b = pick(CH.bass);
    S.bg = { on: true, ch: b, rate: '1/4', p: { ...BC[b][1] } };
    S.bs = CH.bp < 0 ? roll() : kickFit(bpat(CH.bp), S.beat);
    S.kit = CH.kit;
    S.dv.forEach((x) => {
      x.kit = CH.kit;
      if (CH.hh) {
        x.b = [...x.b];
        x.b[2] = CH.hh;
      }
    });
    S.ap = pick(CH.ap);
  }
  for (const role of g == 'minim' ? ['arp'] : ['arp', 'ctr']) {
    const id = addTrack(role);
    putS(id, /^(melt|prog|melh)$/.test(g) && rnd(4) ? (role == 'arp' ? [8, rnd(10)] : [8, 17 + rnd(8)]) : pick(GS[role]));
    S.ch[id].es = 40;
    if (CH) putS(id, pick(role == 'arp' ? CH.arp : CH.acc));
  }
  const Pc = addTrack('perc');
  S.mix[Pc] = { techno: 78, minim: 74, house: 76 }[g] || 68;
  if (mx) S.ch[Pc].es = 20;
  const A = S.xt.find((x) => x.role == 'arp').id,
    C = (S.xt.find((x) => x.role == 'ctr') || {}).id;
  Object.assign(S.mix, { mel: 70, acc: 52, bass: 66, drum: 74, [A]: 42 });
  if (C) S.mix[C] = 40;
  for (const [t] of T4) S[t] = true;
  S.master = 80;
  S.ch.mel = { ...CH0.mel };
  const mk = (n, di, strip) => {
    const id = 'p' + nid(),
      d = grab(PK),
      v = S.dv[di];
    d.beat = [...v.b];
    d.di = di;
    if (strip) d.beat = d.beat.map((x, i) => (strip.includes(i) ? x : '0'.repeat(16)));
    d.tr = {};
    S.parts.push({ id, name: n, d });
    return id;
  };
  S.di = 0;
  S.beat = [...S.dv[0].b];
  const kit = S.kit;
  S.dv.forEach((x) => (x.kit = kit));
  const Gv = S.pid,
    In = mk('Intró', 1, [0, 2]),
    Dr = mk('Drop', pick([2, 4])),
    Bk = mk('Kiállás', 1, [2]),
    Bu = mk('Felépítés', 0, [0, 2]);
  for (const t of MEL()) {
    const N = phrase(t);
    for (const p of S.parts) setN(p.id, t, N);
  }
  if (g != 'minim' && rnd(4) && new Set(S.chords.slice(0, 4)).size > 2) {
    S.parts.find((p) => p.id == Bk).slow = 1;
    slowCh();
    MEL().forEach(slowSet);
  }
  const Dz = twin(Dr, 'Drop 2');
  S.fs = rnd(997);
  const fx = (k, ch) => (S.fxc[k] = FCH[ch][1].map(([t, p]) => ({ id: nid(), t, on: true, p: { ...FC0(t), ...p } })));
  fx('mel', pick(['pl', 'lead']));
  Object.assign(S.fxc.mel[0].p, { hc: 80, hi: -3 });
  fx('acc', 'pad');
  S.fxc.acc = S.fxc.acc.filter((f) => f.t != 'pha');
  fx('drum', 'dr');
  fx('master', 'mst');
  S.fxc.bass = [
    { id: nid(), t: 'comp', on: true, p: { ...FC0('comp'), th: -20, mk: 3 } },
    { id: nid(), t: 'wid', on: true, p: { w: 0 } },
  ];
  if (mx) {
    const E = (k, a) => (S.fxc[k] = a.map(([t, p]) => ({ id: nid(), t, on: true, p: { ...FC0(t), ...p } })));
    Object.assign(S.mix, { mel: 94, acc: 78, bass: 66, drum: 86, [A]: 70 });
    if (C) S.mix[C] = 56;
    E('mel', [
      ['eq', { lc: 42, mid: 0, hi: 4 }],
      ['delay', { tm: '1/8P', fb: 48, mix: 22 }],
      ['rev', { size: 48, pre: 30, mix: 15 }],
      ['wid', { w: 115 }],
    ]);
    E('acc', [
      ['eq', { lc: 50, lo: -3, mid: -1, hi: -2, hc: 84 }],
      ['cho', { mix: 30 }],
      ['rev', { size: 78, mix: 42 }],
      ['wid', { w: 160 }],
    ]);
    E(A, [
      ['eq', { lc: 52, hi: 3 }],
      ['delay', { tm: '1/8P', fb: 48, mix: 30 }],
      ['wid', { w: 150 }],
    ]);
    if (C)
      E(C, [
        ['eq', { lc: 48, hi: -3, hc: 80 }],
        ['rev', { size: 84, mix: 50 }],
        ['wid', { w: 165 }],
      ]);
    E('bass', [
      ['eq', { lc: 6, lo: 0, mf: 25, mid: -3 }],
      ['comp', { th: -20, ra: 4, mk: 3 }],
      ['wid', { w: 0 }],
    ]);
    E('drum', [['eq', { hi: 2 }]]);
    E('master', [['comp', { th: -12, ra: 2, at: 30, re: 160, mk: 2 }]]);
    S.sc = 68;
    S.master = 90;
    S.ch.mel.rs = 40;
    S.ch.mel.es = 50;
    if (CH) {
      S.sc = CH.sc;
      for (const t in CH.mix) S.mix[t] = Math.min(100, CH.mix[t] + (t == 'mel' ? 14 : t == 'acc' ? 16 : 0));
    }
  }
  /* elrendezés */
  const L = CH
      ? CH.lay.map((x) => (S.glen == 's' ? Math.max(4, (x >> 2) << 1) : S.glen == 'l' ? Math.round((x * 1.5) / 4) * 4 : x))
      : LAY[S.glen] || LAY.m,
    NM = ['Intró', 'Groove', 'Kiállás', 'Felépítés', 'Drop', 'Groove 2', 'Kiállás 2', 'Felépítés 2', 'Drop 2', 'Outró'],
    K = [],
    sec = [];
  let s = 0;
  const c = (t, p, a, l, x) => {
    if (t && l > 0) K.push({ t, p, s: a, l, o: 0, ...x });
  };
  const EN = rnd(2);
  L.forEach((l, i) => {
    sec.push({ n: NM[i], s, l });
    const h2 = l >> 1,
      q = Math.max(4, l >> 1);
    if (i == 0) {
      c('drum', In, s, h2, { au: 'open' });
      c('drum', Gv, s + h2, l - h2, { f: 1 });
      c('bass', Gv, s + h2, l - h2, { au: 'open' });
      if (l >= 16) c(A, Gv, s + l - l / 4, l / 4, { au: 'in' });
      c('fx', 'rise', s + l - 4, 4);
    }
    if (i == 1) {
      c(Pc, Gv, s + h2, l - h2);
      c('drum', Gv, s, l, { f: 1 });
      c('bass', Gv, s, l);
      c(A, Gv, s, l, { au: 'open' });
      c('acc', Gv, s + h2, l - h2, { au: 'in' });
      if (l >= 16) c('mel', Gv, s + h2, l - h2, { au: 'open' });
    }
    if (i == 2) {
      c('acc', Bk, s, l, { au: 'open' });
      c('mel', Bk, s, l);
      if (C) c(C, Bk, s + h2, l - h2, { au: 'in' });
    }
    if (i == 3 || i == 7) {
      c('acc', Bu, s, l);
      c(A, Bu, s, l, { au: 'open' });
      c('mel', Bu, s, l, { au: 'open' });
      c('drum', Bu, s, l - 1, { au: 'open' });
      c('fx', 'rise', s, l);
    }
    if (i == 4 || i == 8) {
      c('fx', 'boom', s, 1);
      for (const t of ['drum', 'bass', 'acc', 'mel', A, Pc]) {
        const w = i == 4 && (t == A || t == Pc) && l >= 16 ? l >> 2 : 0;
        c(t, i == 8 ? Dz : Dr, s + w, l - w, t == 'drum' ? { f: 1 } : {});
      }
      if (C && i == 8) c(C, Dz, s, l);
    }
    if (i == 5) {
      c(Pc, Gv, s, l);
      c('fx', 'boom', s, 1);
      c('drum', Gv, s, l, { f: 1 });
      c('bass', Gv, s, l);
      c(A, Gv, s, l);
      c('acc', Gv, s, l, { au: 'close' });
    }
    if (i == 6) {
      c('acc', Bk, s, l);
      if (C) c(C, Bk, s, h2, { au: 'open' });
      c('mel', Bk, s + h2, l - h2, { au: 'open' });
      c(A, Bk, s + h2, l - h2, { au: 'in' });
      c('drum', Bk, s + h2, l - h2, { au: 'in' });
    }
    if (i == 9 && EN) {
      c('fx', 'boom', s, 1);
      endLoop(c, s, l, [
        ['drum', Gv],
        [Pc, Gv],
        [A, Gv],
        ['bass', Gv],
        ['acc', Gv],
      ]);
    }
    if (i == 9 && !EN) {
      /* tükör: a sávok fordított sorrendben hagyják el a dalt */ c('fx', 'boom', s, 1);
      const w = l >> 2;
      c('drum', Gv, s, l - w, { f: 1 });
      c('drum', In, s + l - w, w, { au: 'close' });
      c('bass', Gv, s, l - w);
      c(Pc, Gv, s, l - w);
      c(A, Gv, s, h2, { au: 'close' });
      c('acc', Gv, s, w, { au: 'out' });
    }
    s += l;
  });
  const V = [70, 80, 78, 72, 92, 85, 76, 74, 100, 82],
    me = [];
  sec.forEach((x, i) => {
    me.push([x.s, V[i]]);
    if (i == 3 || i == 7) me.push([x.s + x.l - 0.27, 90], [x.s + x.l - 0.25, 4], [x.s + x.l - 0.02, 4]);
    else if (i == 9)
      me.push(
        ...(EN
          ? [[x.s + x.l - 0.1, 86]]
          : [
              [x.s + x.l * 0.75, 80],
              [x.s + x.l, 30],
            ]),
      );
    else if (i == 0) me.push([x.s + x.l - 0.1, 80]);
    else me.push([x.s + x.l - 0.1, V[i]]);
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
  brush = Gv;
  selC = -1;
  cur0 = 0;
  pv = null;
}

/** stopSoft: Lejátszás leállítása új dal előtt. */
const stopSoft = () => {
  if (rec) recSet(false);
};
/* zárolt sávok átmentése az új dalba: a hangnem, az akkordok és a tempó is marad, hogy illeszkedjen */

/** genKeep: Új dal úgy, hogy a zárolt sávok megmaradnak. */
function genKeep() {
  /* az új dal új hangokat kap, a régi második hang nem illene alá */
  S.l2 = Object.fromEntries(Object.entries(S.l2 || {}).filter(([t]) => S.lock[t] && !S.gone[t]));
  const LK = TR.map((t) => t[0]).filter((t) => S.lock[t] && !S.gone[t]);
  if (!LK.length || !S.parts.length) {
    genSong();
    return;
  }
  const O = clone(S),
    main = O.parts.find((p) => /Groove$|Verze$|Téma/.test(p.name) && (p.id == O.pid || p.d)) || O.parts.find((p) => p.id == O.pid),
    dOf = (p) => (p.id == O.pid ? O : p.d),
    D0 = dOf(main),
    noteT = (d, t) => (t == O.nt ? d.notes : (d.xn || {})[t] || []),
    xt = Object.fromEntries(O.xt.map((x) => [x.id, x])),
    tonal = LK.some((t) => t != 'drum' && (xt[t] || {}).role != 'perc');
  const strict0 = S.strict;
  S.strict = tonal ? true : S.strict;
  genSong();
  S.strict = strict0;
  S.lock = O.lock;
  S.bpm = O.bpm;
  S.swing = O.swing;
  if (LK.includes('drum')) {
    S.lz = O.lz || 0;
    S.kk = O.kk || null;
    S.ca = O.ca || 0;
  }
  if (tonal) {
    S.key = O.key;
    S.scale = O.scale;
    eachP((d) => {
      const src = dOf(O.parts.find((p) => p.name == (S.parts.find((q) => PD(q.id) == d) || {}).name && dOf(p)) || main);
      d.chords = Array.from({ length: d.bars }, (_, i) => src.chords[i % src.chords.length]);
      d.cx = Array.from({ length: d.bars }, (_, i) => (src.cx || [])[i % src.chords.length] || '');
      const o = S;
      S = { ...S, ...d };
      const f = (a) =>
        a.forEach((x) => {
          x.r = cl(x.r);
          if (x.s % 8 == 0 && x.s < S.bars * 8) x.r = snap(x.r, x.s >> 3);
        });
      f(d.notes);
      Object.values(d.xn || {}).forEach(f);
      S = o;
    });
  }
  const map = {};
  for (const t of LK) {
    let n = t;
    if (t[0] == 'x') {
      const same = S.xt.find((x) => x.role == xt[t].role && !Object.values(map).includes(x.id));
      if (same) n = same.id;
      else if (S.xt.length < 8) {
        n = addTrack(xt[t].role);
      } else continue;
      Object.assign(
        S.xt.find((x) => x.id == n),
        { name: xt[t].name, role: xt[t].role },
      );
    }
    map[t] = n;
    S.mix[n] = O.mix[t];
    S.ch[n] = O.ch[t];
    if (O.dep && O.dep[t] != null) S.dep[n] = O.dep[t];
    S[n] = O[t];
    if (O.fxc[t]) S.fxc[n] = O.fxc[t];
    else delete S.fxc[n];
    if (t == 'drum') {
      S.smp = O.smp;
      for (const p of S.parts) {
        const d = PD(p.id),
          q = O.parts.find((x) => x.name == p.name && dOf(x)),
          b = dOf(q || main).beat;
        d.beat = q ? clone(b) : b.map((x, i) => (/1/.test(d.beat[i] || '') ? x : '0'.repeat(16)));
        d.kit = O.kit;
      }
      S.kit = D0.kit || O.kit;
      eachP((d) => (d.kit = S.kit));
    } else {
      const y = t == O.et ? O.sy : O.sys[t],
        sn = t == O.et ? O.sn : O.sns[t];
      if (y) {
        if (n == S.et) {
          S.sy = y;
          S.sn = sn;
        } else {
          S.sys[n] = y;
          S.sns[n] = sn;
        }
      }
      if (t == 'bass') {
        S.bg = O.bg;
        S.ubass = O.ubass;
        for (const p of S.parts) {
          const q = O.parts.find((x) => x.name == p.name && dOf(x));
          Object.assign(PD(p.id), clone({ bs: dOf(q || main).bs, bp: D0.bp, bq: D0.bq }));
        }
      } else if (t == 'acc') {
        S.uacc = O.uacc;
        S.ainst = O.ainst;
        eachP((d) => (d.ap = D0.ap));
      } else {
        if (t == 'mel') S.inst = O.inst;
        else {
          S.xi[n] = O.xi[t];
          S.xo[n] = O.xo[t] || 0;
        }
        for (const p of S.parts) {
          const q = O.parts.find((x) => x.name == p.name && dOf(x) && noteT(dOf(x), t).length),
            d = PD(p.id),
            m = tile(clone(noteT(dOf(q || main), t)), dOf(q || main).bars, d.bars);
          if (n == S.nt) d.notes = m;
          else {
            d.xn = d.xn || {};
            d.xn[n] = m;
          }
        }
      }
    }
  }
  {
    const t = LK.find((t) => (xt[t] || {}).role == 'perc');
    if (t && map[t]) {
      S.pk = O.pk;
      for (const p of S.parts) {
        const q = O.parts.find((x) => x.name == p.name && dOf(x));
        PD(p.id).pb = clone(dOf(q || main).pb);
      }
    }
  }
  const L = {};
  for (const t in map) L[map[t]] = 1;
  S.lock = L;
  keyM = {};
}
