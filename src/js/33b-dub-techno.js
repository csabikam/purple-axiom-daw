/* dub techno: egy-két akkord visszhangban, mély szub, kevés elem, hosszú, lassan nyíló szűrők */
const LAYD = { s: [16, 16, 8, 16, 8, 16, 12], m: [16, 32, 8, 32, 16, 32, 16], l: [32, 48, 16, 48, 16, 48, 32] };

/** dubSong: Teljes dub techno dal. */
function dubSong() {
  const k = 'dub',
    Z = ST[k],
    keepB = S.sec && S.gb == k;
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
  S.clips = null;
  S.parts = [{ id: 'p' + nid(), name: 'Groove', d: null }];
  S.pid = S.parts[0].id;
  S.tr = {};
  S.fx = '';
  S.bars = 8;
  S.mood = 0;
  S.et = 'mel';
  S.smp = {};
  if (!S.strict) S.key = pick([0, 2, 3, 5, 7, 9, 10]);
  if (!keepB) S.bpm = 118 + rnd(6);
  S.gb = k;
  applyStyle(k);
  S.bars = 8;
  const pr = pick(Z[2]);
  S.chords = [pr[0], pr[0], pr[1], pr[1], pr[2], pr[2], pr[3], pr[3]].map((d) => (okD(d) ? d : 0));
  S.cx = S.chords.map((d, i) => ok9(d, i % 4 == 3 ? '7' : '9'));
  /* akkordszúrás: kevés ütés, a többit a visszhang tölti ki */
  S.ap = pick(['00010000', '00010000', '01000000', '00010010', '00100100', '01000010']);
  putS(
    'acc',
    pick([
      [8, 31],
      [8, 30],
      [8, 29],
      [HG0 + 7, rnd(25)],
      [HG0 + 7, rnd(25)],
      [HG0 + 7, rnd(25)],
    ]),
  );
  putS(
    'mel',
    pick([
      [8, 8],
      [8, 2],
      [3, 8],
      [6, 10],
      [8, 27],
    ]),
  );
  S.inst = 'my';
  S.uacc = true;
  S.ubass = false;
  S.bg = { on: true, ch: pick(['gumi', 'gumi', 'b808', 'roll']), rate: '1/4', p: null };
  S.bg.p = { ...BC[S.bg.ch][1], cut: 33, env: 14, res: 6, dec: 58, drv: 20, sub: 60, len: 88, gl: 12, mov: 0 };
  const bs = (n) => ({ n, a: '0'.repeat(16), g: '0'.repeat(16), k: 0 }),
    BD = pick([
      ['..0...0.....0.0.', '..0...0...0.....'],
      ['......0...0.....', '......0...0...3.'],
      ['...0..0.........', '...0..0....0..2.'],
      ['..0.......0.....', '..0.......0..3..'],
    ]);
  S.bs = bs(BD[0]);
  /* két háttérsáv: távoli visszhang és párás szőnyeg */
  const E = addTrack('own'),
    T = addTrack('ctr');
  putS(
    E,
    pick([
      [3, 0],
      [3, 14],
      [6, 11],
      [8, 9],
      [8, 7],
    ]),
  );
  putS(
    T,
    pick([
      [8, 17],
      [8, 19],
      [8, 22],
      [5, 2],
    ]),
  );
  S.xt.find((q) => q.id == E).name = 'Visszhang';
  S.xt.find((q) => q.id == T).name = 'Pára';
  for (const [t] of T4) S[t] = true;
  const kit = pick(['deep', 'deep', 'mel', 'mini']);
  S.dv = drums5();
  S.dv[0].b = [...Z[13]];
  S.dv.forEach((q) => (q.kit = kit));
  S.kit = kit;
  S.kk = { d: 50, l: 54, c: 34, f: 42 };
  S.di = 0;
  S.beat = [...Z[13]];
  const V1 = S.pid,
    mk = (n, f) => {
      const id = 'p' + nid(),
        d = grab(PK);
      d.tr = {};
      d.fx = '';
      f(d);
      S.parts.push({ id, name: n, d });
      return id;
    },
    V = Z[13],
    hat = '0010001000100010',
    rim = pick(['0000000200000200', '0002000000020000', '0000000000020000']),
    oh = '0000000000200000';
  const In = mk('Lábdob', (d) => {
      d.beat = [V[0], Z0, Z0, Z0, Z0];
    }),
    Bk = mk('Kiállás', (d) => {
      d.beat = [Z0, rim, '0020002000200020', Z0, Z0];
    }),
    Dr = mk('Drop', (d) => {
      d.beat = [V[0], rim, hat, V[3], oh];
      d.bs = bs(BD[1]);
    }),
    D2 = mk('Drop 2', (d) => {
      d.beat = [V[0], rim, '2212221222122212', V[3], oh];
      d.bs = bs(BD[1]);
    });
  /* ritkás hangok: egy-egy akkordhang, közte hosszú csend */
  const top = rows() - 1,
    spare = (bars, off, hi) => {
      const N = [];
      for (const b of bars) {
        const s = b * 8 + pick(off);
        N.push({ s, r: snap(Math.round(top * (hi + Math.random() * 0.2)), b), l: 1 + rnd(2) });
        if (rnd(2)) N.push({ s: Math.min(s + 3, b * 8 + 7), r: snap(Math.round(top * (hi + Math.random() * 0.25)), b), l: 1 });
      }
      return N.filter((n, i, A) => A.findIndex((m) => m.s == n.s) == i);
    },
    /* párás szőnyeg: négy ütemenként egy hosszú hang */
    lng = [0, 4].map((b) => ({ s: b * 8, r: snap(Math.round(top * 0.4) + rnd(2), b), l: 32 })),
    nm = spare(pick([[1, 5], [0, 3, 6], [2, 6]]), [1, 3, 5], 0.45),
    ne = spare(pick([[3, 7], [1, 4, 7], [0, 4]]), [2, 4, 5], 0.62);
  for (const p of S.parts) {
    setN(p.id, 'mel', nm);
    setN(p.id, E, ne);
    setN(p.id, T, lng);
  }
  const Pc = addTrack('perc');
  Object.assign(S.mix, { mel: 56, acc: 92, bass: 68, drum: 78, [E]: 56, [T]: 52, [Pc]: 52 });
  S.master = 84;
  S.ch[E].pan = 34;
  S.ch[E].es = 30;
  S.ch[T].pan = -12;
  S.ch[T].es = 0;
  S.ch.mel = { ...CH0.mel, pan: -24, es: 30 };
  S.ch[Pc].rs = 45;
  S.ch[Pc].es = 35;
  const F = (t, L) => (S.fxc[t] = L.map(([t, p]) => ({ id: nid(), t, on: true, p: { ...FC0(t), ...p } })));
  F('acc', [
    ['filt', { cut: 62, res: 30, dep: 28, rt: '4/1' }],
    ['delay', { tm: '1/8P', fb: 68, tone: 38, mix: 44 }],
    ['rev', { size: 82, pre: 20, mix: 34 }],
    ['eq', { lc: 46, hc: 82 }],
    ['wid', { w: 150 }],
  ]);
  F('mel', [
    ['eq', { lc: 46, hc: 78 }],
    ['delay', { tm: '1/4P', fb: 62, tone: 35, mix: 42 }],
    ['rev', { size: 84, mix: 40 }],
  ]);
  F(E, [
    ['eq', { lc: 50, hc: 80 }],
    ['delay', { tm: '1/8P', fb: 72, tone: 40, mix: 52 }],
    ['rev', { size: 88, mix: 46 }],
    ['wid', { w: 165 }],
  ]);
  F(T, [
    ['eq', { lc: 44, hc: 66 }],
    ['rev', { size: 90, mix: 55 }],
    ['wid', { w: 170 }],
  ]);
  F('bass', [
    ['comp', { th: -20, ra: 4, mk: 3 }],
    ['wid', { w: 0 }],
  ]);
  F('drum', [
    ['eq', { lo: 1, hi: -2 }],
    ['rev', { size: 42, mix: 7 }],
  ]);
  F(Pc, [
    ['delay', { tm: '1/8P', fb: 50, tone: 40, mix: 30 }],
    ['rev', { size: 60, mix: 24 }],
  ]);
  F('master', [['comp', { th: -14, ra: 2, at: 30, re: 180, mk: 3 }]]);
  const L = LAYD[S.glen] || LAYD.m,
    NM = ['Intró', 'Groove', 'Kiállás', 'Drop', 'Kiállás 2', 'Drop 2', 'Outró'],
    lv = [84, 90, 86, 97, 86, 100, 90],
    K = [],
    sec = [],
    me = [];
  let s = 0;
  const c = (t, p, a, l, x) => {
    if (l > 0) K.push({ t, p, s: a, l, o: 0, ...x });
  };
  L.forEach((l, i) => {
    sec.push({ n: NM[i], s, l });
    me.push([s, lv[i]], [s + l - 0.1, i == 6 ? 30 : lv[i]]);
    const h2 = l >> 1,
      q = l >> 2;
    if (i == 0) {
      c(T, V1, s, l, { au: 'in' });
      c('acc', V1, s, l, { au: 'open' });
      c('drum', In, s + q, l - q);
    }
    if (i == 1) {
      c('drum', V1, s, l, { f: 1 });
      c('bass', V1, s, l);
      c('acc', V1, s, l, { au: 'open' });
      c(Pc, V1, s + h2, l - h2);
      c(E, V1, s + h2, l - h2, { au: 'in' });
      c(T, V1, s, h2, { au: 'out' });
    }
    if (i == 2 || i == 4) {
      c('acc', Bk, s, l, { au: i == 2 ? 'close' : 'open' });
      c(T, Bk, s, l);
      c('mel', Bk, s, l, { au: 'open' });
      if (i == 4) c(E, Bk, s, l);
      c('drum', Bk, s + h2, l - h2, { au: 'in' });
      c('fx', 'rise', s + l - 4, 4);
    }
    if (i == 3 || i == 5) {
      const P = i == 5 ? D2 : Dr;
      c('fx', 'boom', s, 1);
      c('drum', P, s, l, { f: 1 });
      c('bass', P, s, l);
      c('acc', P, s, l);
      c(Pc, P, s, l);
      c(E, P, s + (i == 3 ? h2 : 0), i == 3 ? h2 : l);
      c('mel', P, s + (i == 3 ? 0 : h2), h2);
      c(T, P, s + h2, l - h2, { au: 'in' });
    }
    if (i == 6) {
      c('drum', V1, s, h2);
      c('drum', In, s + h2, q);
      c('bass', V1, s, h2, { au: 'close' });
      c('acc', V1, s, l, { au: 'close' });
      c(T, V1, s, l, { au: 'out' });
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
