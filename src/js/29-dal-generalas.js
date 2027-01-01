/* teljes dal generálása */
const GS = {
  mel: [
    [3, 2],
    [3, 9],
    [2, 0],
    [6, 4],
    [2, 10],
    [3, 6],
    [3, 10],
    [4, 1],
    [3, 11],
    [6, 14],
  ],
  acc: [
    [5, 8],
    [5, 11],
    [5, 0],
    [5, 3],
    [5, 7],
    [4, 13],
    [5, 12],
  ],
  arp: [
    [3, 9],
    [3, 6],
    [3, 1],
    [3, 2],
    [6, 0 + 5],
    [3, 3],
  ],
  ctr: [
    [5, 1],
    [2, 0],
    [5, 8],
    [7, 0],
    [2, 9],
  ],
  bass: [
    ['reese', 1],
    ['gumi', 1],
    ['gumi', 0],
    ['b808', 1],
    ['fm', 1],
    ['reese', 0],
    ['acid', 2],
  ],
};
/* karakterek: tíz referenciaszámon mért tempó, hangszínarány (mély, magas), szélesség és hangosság, hozzájuk illő hangokkal és szerkezettel */

/** okD: Tiszta dúr vagy moll-e az adott fok (nem szűkített). */
const okD = (d) => {
    const p = raw(d),
      a = (p[1] - p[0] + 12) % 12,
      b = (p[2] - p[0] + 12) % 12;
    return b == 7 && (a == 3 || a == 4);
  },
  /** NX: Szokásos továbblépések egy akkordról. */
  NX = () => {
    const p = raw(0);
    return (p[1] - p[0] + 12) % 12 == 3
      ? { 0: [5, 3, 2, 6, 4], 1: [4, 0], 2: [6, 5, 3], 3: [0, 4, 6, 5], 4: [0, 5, 2, 3], 5: [6, 2, 3, 0, 4], 6: [0, 5, 4, 2] }
      : { 0: [4, 5, 3, 2], 1: [4, 3, 0], 2: [5, 3], 3: [0, 4, 1, 5], 4: [5, 0, 3], 5: [3, 4, 1, 2], 6: [0] };
  };
/* négyütemes menet: a szokásos hangzatkapcsolatok szerint lép, a vége visszavezet az elejére */
/* szín a hangzat szerepe szerint: mollra 7, 9, sus2; dúrra maj7, add2, 6; a menet végére feszültség */

/** colGen: Akkordszín választása a hangzat szerepe szerint. */
const colGen = (d, last) => {
    const p = raw(d),
      mi = (p[1] - p[0] + 12) % 12 == 3;
    return last && !rnd(3) ? 's4' : pick(mi ? ['', '7', '7', '9', 's2', ''] : ['', '7', 'a2', '6', 'a2', '7']);
  },
  /** colBar: Akkordszínek egy négyütemes menethez. */
  colBar = (C) => C.map((c, i) => colGen(c, i == 3)).map((x, i, A) => (C[i] == C[0] && i && i < 3 ? A[0] : x));
/* alaphang-lépés ereje: kvart/kvint a legerősebb, a terc lágy, a szekund kontrasztos */

/** rootW: Az alaphang-lépés ereje két akkord között. */
const rootW = (a, b) => [0, 1.3, 1.6, 3, 3, 1.6, 1.3][(((b - a) % 7) + 7) % 7];
/* a kis nóna bántó súrlódás: ilyen fokon a 9-es hangzatból 7-es lesz */

/** ok9: Kis nónás fokon a 9-es hangzatot 7-esre cseréli. */
const ok9 = (d, x) => (x == '9' && (par()[(d + 1) % 7] - par()[d % 7] + 12) % 12 == 1 ? '7' : x);

/** progGen: Négyütemes akkordmenet, amelynek a vége visszavezet az elejére. */
function progGen() {
  if (rnd(7) == 0) {
    const a = 0,
      b = pick([5, 3, 6].filter(okD));
    if (b != null) return [a, a, b, b];
  }
  const N = NX(),
    mi = (raw(0)[1] - raw(0)[0] + 12) % 12 == 3,
    end = mi ? [6, 4, 3, 2] : [4, 3, 1];
  for (let q = 0; q < 60; q++) {
    const o = [mi ? pick([0, 0, 0, 0, 0, 5, 5, 5, 3, rnd(2) ? 2 : 4]) : Math.random() < 0.65 ? 0 : pick([5, 5, 3])],
      E1 = o[0] ? [...end, 0] : end;
    while (o.length < 4) {
      const c = (N[o[o.length - 1]] || [0]).filter(okD);
      if (!c.length) break;
      const w = c.map((x, i) => rootW(o[o.length - 1], x) / (1 + i * 0.35));
      let z = Math.random() * w.reduce((a, b) => a + b),
        i = 0;
      while ((z -= w[i]) > 0 && i < c.length - 1) i++;
      o.push(c[i]);
    }
    if (o.length == 4 && o.every(okD) && E1.includes(o[3]) && new Set(o).size > 2) return o;
  }
  return [0, 5, mi ? 2 : 3, mi ? 6 : 4];
}

/** roll: Gördülő basszusminta. */
const roll = () => ({
  n: pick(['.000.000.000.000', '..00..00..00..00', '.00..00..00..000', '.0.0.00..0.0.004']),
  a: '0010001000100010',
  g: '0'.repeat(16),
  k: 1,
});
/* karakterek: a tanult dalokból készültek a végére kerülnek */
const CHR = {
  mely: {
    n: 'Mély, sötét melodikus',
    h: 'Vastag mélytartomány, középre húzott hangkép, éjszakai hangulat.',
    g: 'melt',
    st: ['meltx', 'meltd'],
    bpm: 124,
    t: [5.7, -5, -12.7],
    lo: 9.2,
    hi: -9,
    w: -16.3,
    l: -9.6,
    kit: 'mel',
    sc: 66,
    bass: ['roll'],
    x: [
      ['', '9', '7', ''],
      ['7', '7', '9', '7'],
    ],
    bp: -1,
    mel: [
      [8, 0],
      [8, 3],
      [8, 8],
      [8, 12],
    ],
    acc: [
      [8, 17],
      [8, 20],
      [8, 23],
    ],
    arp: [
      [8, 2],
      [8, 7],
      [8, 9],
    ],
    ap: ['80000000'],
    lay: [16, 16, 8, 8, 24, 8, 8, 8, 24, 12],
    mix: { bass: 76, mel: 74 },
  },
  hipno: {
    n: 'Hipnotikus progresszív',
    h: 'Hosszan sodró groove, kevés kiállás, visszafogott magas hangok.',
    g: 'prog',
    st: ['progd'],
    bpm: 125,
    t: [5.2, -3.3, -12.3],
    lo: 6.9,
    hi: -10.2,
    w: -13.1,
    l: -9.5,
    kit: 'deep',
    sc: 60,
    bass: ['roll', 'reese'],
    x: [
      ['7', '7', '7', '7'],
      ['9', '', '7', ''],
    ],
    bp: -1,
    mel: [
      [8, 2],
      [8, 5],
      [8, 8],
    ],
    acc: [
      [8, 19],
      [8, 20],
      [8, 31],
    ],
    arp: [
      [8, 0],
      [8, 4],
      [8, 9],
    ],
    ap: ['80000000', '40004000'],
    lay: [16, 24, 8, 4, 24, 24, 8, 4, 16, 8],
    mix: { mel: 62, acc: 58 },
  },
  nyers: {
    n: 'Nyers tech house',
    h: 'Szikár dob és basszus, rövid visszatérő riff, éles magasak, nagy leállás.',
    g: 'house',
    st: ['techh'],
    bpm: 125,
    t: [5.4, -4.8, -8.6],
    lo: 3.8,
    hi: -6.2,
    w: -7.8,
    l: -9.3,
    kit: 't9',
    sc: 50,
    bass: ['gumi', 'fm'],
    x: [['', '', '', '']],
    bp: 3,
    mel: [
      [3, 15],
      [3, 6],
      [2, 4],
    ],
    acc: [
      [8, 30],
      [3, 11],
    ],
    arp: [
      [3, 12],
      [3, 6],
    ],
    ap: ['01001000', '00100000'],
    lay: [16, 8, 8, 4, 16, 16, 16, 4, 24, 16],
    mix: { drum: 92, acc: 44, mel: 72 },
  },
  emel: {
    n: 'Emelkedő trance',
    h: 'Gyors, csillogó, hosszú érzelmes kiállás, majd széles csúcspont.',
    g: 'trance',
    st: ['trance'],
    bpm: 137,
    t: [5.9, -2.3, -5.7],
    lo: 6.1,
    hi: -5.8,
    w: -10.1,
    l: -10.2,
    kit: 't9',
    sc: 68,
    bass: ['gumi', 'roll'],
    x: [
      ['', '', '', 's4'],
      ['', 's2', '', ''],
    ],
    bp: 0,
    mel: [
      [2, 0],
      [8, 11],
      [2, 1],
    ],
    acc: [
      [8, 17],
      [5, 1],
      [8, 21],
    ],
    arp: [
      [3, 2],
      [3, 3],
      [8, 0],
    ],
    ap: ['80000000'],
    lay: [16, 16, 16, 8, 16, 8, 24, 8, 24, 12],
    mix: { mel: 80, acc: 62 },
  },
  klub: {
    n: 'Fényes klubsláger',
    h: 'Pörgős, széles, erős ütés 100 Hz körül, rögtön fogó dallam.',
    g: 'trance',
    st: ['elec'],
    bpm: 140,
    t: [4.7, -2.3, -8],
    lo: 3.6,
    hi: -7.3,
    w: -6.3,
    l: -8.2,
    kit: 't9',
    sc: 64,
    bass: ['gumi', 'reese'],
    x: [['', '', '', '']],
    bp: 0,
    mel: [
      [2, 0],
      [2, 1],
      [2, 15],
    ],
    acc: [
      [4, 7],
      [8, 31],
      [5, 1],
    ],
    arp: [
      [3, 2],
      [3, 11],
    ],
    ap: ['01010101', '80000000'],
    lay: [8, 16, 8, 8, 16, 8, 16, 8, 24, 8],
    mix: { mel: 86 },
  },
  retro: {
    n: 'Retró swing house',
    h: 'Hintázó ritmus, jazzes akkordok, vágott zongora, éles magasak.',
    g: 'house',
    st: ['disco'],
    bpm: 125,
    t: [5.7, -2.3, -5.2],
    lo: 3.4,
    hi: -3.6,
    w: -15,
    l: -10.1,
    kit: 't9',
    sc: 46,
    sw: 38,
    bass: ['gumi'],
    bp: 3,
    x: [
      ['9', '7', '9', '7'],
      ['7', '9', '6', '7'],
    ],
    mel: [
      [4, 1],
      [4, 7],
      [8, 26],
    ],
    acc: [
      [4, 7],
      [4, 5],
      [8, 28],
    ],
    arp: [
      [3, 11],
      [4, 5],
    ],
    ap: ['01001010', '01010010'],
    lay: [8, 16, 8, 4, 16, 16, 8, 4, 16, 8],
    mix: { acc: 64, mel: 74 },
  },
  deep: {
    n: 'Sötét deep tech',
    h: 'Kevés elem, óriási szub, csípős cinek, hosszú üres kiállás.',
    g: 'minim',
    st: ['minim', 'mind'],
    bpm: 120,
    t: [8.3, -4.9, -8.4],
    lo: 9,
    hi: -6.4,
    w: -11.8,
    l: -11.9,
    kit: 'mini',
    sc: 58,
    sw: 14,
    bass: ['roll'],
    bp: -1,
    x: [
      ['7', '7', '7', '7'],
      ['', '9', '', '7'],
    ],
    mel: [
      [8, 6],
      [8, 9],
      [3, 8],
    ],
    acc: [
      [8, 31],
      [8, 30],
    ],
    arp: [
      [8, 3],
      [3, 6],
    ],
    ap: ['00100000', '01000000'],
    lay: [16, 24, 16, 8, 24, 16, 8, 4, 24, 12],
    mix: { acc: 50, mel: 64 },
  },
  gord: {
    n: 'Végig gördülő deep',
    h: 'Egyenletes energia, alig van kiállás, meleg analóg hangok.',
    g: 'prog',
    st: ['progd'],
    bpm: 120,
    t: [3.7, -5.2, -13],
    lo: 7,
    hi: -10.1,
    w: -10.8,
    l: -9.5,
    kit: 'deep',
    sc: 55,
    bass: ['reese', 'roll'],
    bp: -1,
    x: [
      ['7', '9', '7', '7'],
      ['9', '', '7', ''],
    ],
    mel: [
      [8, 3],
      [8, 8],
      [8, 12],
    ],
    acc: [
      [8, 24],
      [8, 17],
      [8, 29],
    ],
    arp: [
      [8, 2],
      [8, 8],
    ],
    ap: ['40004000', '80000000'],
    lay: [8, 24, 4, 4, 32, 24, 4, 4, 24, 8],
    mix: { acc: 64, mel: 66 },
  },
  berlin: {
    n: 'Berlini techno',
    h: 'Lassan épülő, basszusra kihegyezett, tompa és hipnotikus.',
    g: 'techno',
    st: ['techno', 'hypno'],
    bpm: 126,
    t: [7.1, -7.5, -17],
    lo: 12,
    hi: -10.8,
    w: -15.5,
    l: -9.8,
    kit: 'ind',
    sc: 62,
    bass: ['roll', 'fm'],
    bp: -1,
    x: [
      ['', '', '', '7'],
      ['5', '5', '', '5'],
    ],
    mel: [
      [8, 2],
      [8, 8],
      [8, 15],
    ],
    acc: [
      [8, 20],
      [8, 31],
    ],
    arp: [
      [8, 8],
      [8, 0],
    ],
    ap: ['80000000', '00100000'],
    lay: [24, 16, 8, 8, 16, 16, 8, 8, 24, 16],
    mix: { bass: 78, mel: 70, acc: 52 },
  },
  napos: {
    n: 'Dallamos szabadtéri',
    h: 'A dallam visz mindent: pengetett, zongorás hangok, széles refrén, könnyebb mély.',
    g: 'prog',
    st: ['prog', 'progh'],
    bpm: 125,
    t: [3.9, -1, -7.1],
    lo: 0.2,
    hi: -9.1,
    w: -6.4,
    l: -7.2,
    kit: 't9',
    sc: 56,
    bass: ['reese', 'gumi'],
    x: [
      ['', 's2', '', ''],
      ['', '', '6', ''],
    ],
    bp: 0,
    mel: [
      [3, 3],
      [3, 13],
      [4, 0],
      [3, 2],
    ],
    acc: [
      [4, 7],
      [8, 21],
      [5, 5],
    ],
    arp: [
      [3, 3],
      [3, 1],
    ],
    ap: ['80000000', '40004000'],
    lay: [8, 16, 8, 8, 16, 16, 8, 8, 16, 8],
    mix: { mel: 90, acc: 66, bass: 62 },
  },
};

/* a hanggyár hangjai is bekerülnek a generálás választékába */
for (let j = 0; j < 25; j += 3) {
  GS.mel.push([HG0, j], [HG0 + 3, j]);
  GS.acc.push([HG0 + 1, j], [HG0 + 4, j]);
  GS.arp.push([HG0, j + 1 > 24 ? 0 : j + 1]);
  GS.ctr.push([HG0 + 4, j + 2 > 24 ? 1 : j + 2]);
}
