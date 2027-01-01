/** bank: Egy beépített hangszín beállításai: c a kategória, i a sorszám. */
const bank = (c, i) => ({ ...SY0, ...BK[c][1], ...BK[c][2][i][1], vol: (BG[c] || [])[i] || 1 });
/* basszusgép */
const BC = {
  acid: ['Savas', { cut: 30, res: 75, env: 65, dec: 30, drv: 35, sub: 15, mov: 0, fold: 0, gl: 35, len: 70, oct: 0 }],
  b808: ['Mély 808', { cut: 60, res: 5, env: 0, dec: 75, drv: 35, sub: 0, mov: 0, fold: 0, gl: 60, len: 100, oct: 0 }],
  reese: ['Reese', { cut: 42, res: 20, env: 10, dec: 50, drv: 35, sub: 45, mov: 25, fold: 0, gl: 40, len: 100, oct: 0 }],
  growl: ['Beszélő', { cut: 70, res: 20, env: 0, dec: 50, drv: 60, sub: 40, mov: 80, fold: 10, gl: 30, len: 95, oct: 0 }],
  fm: ['Fémes FM', { cut: 75, res: 10, env: 15, dec: 35, drv: 20, sub: 30, mov: 35, fold: 0, gl: 20, len: 80, oct: 0 }],
  gumi: ['Gumi', { cut: 28, res: 40, env: 60, dec: 25, drv: 10, sub: 35, mov: 0, fold: 0, gl: 25, len: 60, oct: 0 }],
  roll: ['Gördülő club', { cut: 34, res: 22, env: 42, dec: 24, drv: 30, sub: 75, mov: 10, fold: 0, gl: 20, len: 72, oct: 0 }],
  fold: ['Összehajtott', { cut: 62, res: 25, env: 25, dec: 40, drv: 15, sub: 40, mov: 45, fold: 65, gl: 30, len: 85, oct: 0 }],
};
const BKN = [
  ['cut', 'Vágás', 0, 100],
  ['res', 'Rezonancia', 0, 100],
  ['env', 'Burkoló', 0, 100],
  ['dec', 'Lecsengés', 0, 100],
  ['drv', 'Torzítás', 0, 100],
  ['fold', 'Hajtogatás', 0, 100],
  ['mov', 'Mozgás', 0, 100],
  ['sub', 'Szub', 0, 100],
  ['gl', 'Csúszás', 0, 100],
  ['len', 'Hossz', 10, 100],
  ['oct', 'Oktáv', -1, 1],
];
const BP = ['Pumpáló', 'Gördülő', 'Acid', 'Funky', 'Szellős', 'Törött'],
  BVOL = { acid: 0.65, b808: 0.85, reese: 0.7, growl: 0.6, fm: 1, gumi: 0.95, fold: 0.65, roll: 0.64 };

/** bpat: Új basszusminta készítése a kért jelleg szerint. */
function bpat(k) {
  const ch = (p) => Math.random() < p,
    N = Array(16).fill('.'),
    A = Array(16).fill('0'),
    G = Array(16).fill('0'),
    v = () => pick(['0', '0', '0', '4', '2', '3']);
  const fill = (s) => [...s].forEach((x, i) => (N[i] = x));
  if (k == 0) {
    fill(pick(['..0...0...0...0.', '..00..00..00..00', '0.4.0.4.0.4.0.4.']));
    for (const i of [7, 14, 15]) if (ch(0.35)) N[i] = v();
  }
  if (k == 1) {
    fill(pick(['.000.000.000.000', '00.000.000.000.0', '0000000000000000']));
    N.forEach((x, i) => {
      if (x != '.' && ch(0.18)) N[i] = v();
      if (i % 4 == 2 && ch(0.5)) A[i] = '1';
    });
  }
  if (k == 2) {
    N.forEach((_, i) => {
      if (i == 0 || ch(0.72)) N[i] = pick(['0', '0', '0', '4', '4', '2', '3', '1']);
      if (ch(0.28)) A[i] = '1';
      if (i && ch(0.3)) G[i] = '1';
    });
  }
  if (k == 3) {
    fill(pick(['0..0..4..0.2.0.3', '0.0..4.0..3.4..2', '0...4.02..0.3.4.']));
    for (let i = 1; i < 16; i++) if (ch(0.15)) N[i] = N[i] == '.' ? v() : '.';
    N.forEach((x, i) => {
      if (x == '4') A[i] = '1';
    });
  }
  if (k == 4) {
    fill(pick(['0.......0.2.....', '0.....0.....4...', '0.........0...3.']));
    if (ch(0.5)) G[10] = G[12] = '1';
  }
  if (k == 5) {
    let i = 0;
    while (i < 16) {
      N[i] = v();
      A[i] = ch(0.4) ? '1' : '0';
      G[i] = i && ch(0.45) ? '1' : '0';
      if (ch(0.35) && i < 14) {
        N[i + 1] = N[i];
      }
      i += pick([1, 2, 3, 3, 4]);
    }
  }
  A[0] = N[0] != '.' ? '1' : '0';
  return { n: N.join(''), a: A.join(''), g: G.join(''), k };
}
/* sáveffektek: név, beállítások [kulcs, felirat, min, max, alap] vagy [kulcs, felirat, választék, alap] */
const RT = ['4/1', '2/1', '1/1', '1/2', '1/4', '1/8', '1/16'],
  DT = ['1/16', '1/8T', '1/8', '1/8P', '1/4', '1/4P', '1/2'];
const FD = {
  eq: [
    'Equalizer',
    [
      ['lc', 'Mélyvágás', 0, 100, 0],
      ['lo', 'Mély (dB)', -18, 18, 0],
      ['mf', 'Közép helye', 0, 100, 50],
      ['mid', 'Közép (dB)', -18, 18, 0],
      ['hi', 'Magas (dB)', -18, 18, 0],
      ['hc', 'Magasvágás', 0, 100, 100],
    ],
  ],
  filt: [
    'Szűrő',
    [
      ['ty', 'Típus', ['Aluláteresztő', 'Felüláteresztő', 'Sáváteresztő'], 'Aluláteresztő'],
      ['cut', 'Vágás', 0, 100, 60],
      ['res', 'Rezonancia', 0, 100, 25],
      ['dep', 'Mozgás', 0, 100, 0],
      ['rt', 'Mozgás sebessége', RT, '1/1'],
    ],
  ],
  delay: [
    'Delay',
    [
      ['tm', 'Idő', DT, '1/8P'],
      ['fb', 'Visszacsatolás', 0, 90, 45],
      ['tone', 'Fényesség', 0, 100, 55],
      ['mix', 'Keverés', 0, 100, 30],
    ],
  ],
  rev: [
    'Reverb',
    [
      ['size', 'Méret', 0, 100, 45],
      ['pre', 'Késleltetés', 0, 100, 15],
      ['tone', 'Fényesség', 0, 100, 60],
      ['mix', 'Keverés', 0, 100, 30],
    ],
  ],
  dist: [
    'Torzító',
    [
      ['ty', 'Jelleg', ['Lágy', 'Kemény', 'Hajtogató'], 'Lágy'],
      ['drv', 'Meghajtás', 0, 100, 35],
      ['tone', 'Fényesség', 0, 100, 75],
      ['mix', 'Keverés', 0, 100, 100],
    ],
  ],
  comp: [
    'Kompresszor',
    [
      ['th', 'Küszöb (dB)', -50, 0, -22],
      ['ra', 'Arány', 1, 20, 4],
      ['at', 'Felfutás (ms)', 1, 100, 8],
      ['re', 'Elengedés (ms)', 20, 600, 140],
      ['mk', 'Erősítés (dB)', 0, 18, 4],
    ],
  ],
  cho: [
    'Chorus',
    [
      ['rt', 'Sebesség', RT, '1/1'],
      ['dep', 'Mélység', 0, 100, 45],
      ['mix', 'Keverés', 0, 100, 50],
    ],
  ],
  pha: [
    'Phaser',
    [
      ['rt', 'Sebesség', RT, '2/1'],
      ['dep', 'Mélység', 0, 100, 60],
      ['fb', 'Visszacsatolás', 0, 85, 35],
      ['mix', 'Keverés', 0, 100, 50],
    ],
  ],
  fla: [
    'Flanger',
    [
      ['rt', 'Sebesség', RT, '2/1'],
      ['dep', 'Mélység', 0, 100, 50],
      ['fb', 'Visszacsatolás', 0, 88, 55],
      ['mix', 'Keverés', 0, 100, 50],
    ],
  ],
  crush: [
    'Bitcrusher',
    [
      ['bit', 'Bitmélység', 2, 12, 6],
      ['mix', 'Keverés', 0, 100, 60],
    ],
  ],
  apan: [
    'Autopan',
    [
      ['rt', 'Sebesség', RT, '1/4'],
      ['dep', 'Mélység', 0, 100, 60],
    ],
  ],
  gate: [
    'Ritmuskapu',
    [
      ['rt', 'Sebesség', ['1/4', '1/8', '1/16'], '1/8'],
      ['dep', 'Mélység', 0, 100, 80],
    ],
  ],
  wid: ['Sztereó szélesség', [['w', 'Szélesség (%)', 0, 200, 130]]],
};
const FH = {
  eq: 'Hangszínszabályzó: kivágja a felesleges mélyet vagy magasat, kiemel vagy halkít egy tartományt.',
  filt: 'Tompábbra vagy vékonyabbra zárja a hangot, és a tempóra mozoghat is.',
  delay: 'Visszhang a tempóra. Visszacsatolás: hányszor ismétli.',
  rev: 'Teret ad, a szobától a katedrálisig.',
  dist: 'Karcosabb, erősebb hang.',
  comp: 'Kiegyenlíti a halk és hangos részeket, egységesebb és ütősebb lesz.',
  cho: 'Szélesebb, lágyan hullámzó hang.',
  pha: 'Lassan kavargó, űrös mozgás.',
  fla: 'Fémes, sepergő hatás, mint egy elhúzó repülő.',
  crush: 'Régi játékgépek recsegős hangja.',
  apan: 'A hang jobbra-balra vándorol.',
  gate: 'A tempóra szaggatja a hangot.',
  wid: 'Szélesebb vagy szűkebb sztereó kép. 0 esetén középen szól.',
};

/** FC0: Egy effekt alapbeállításai. */
const FC0 = (t) => Object.fromEntries(FD[t][1].map((x) => [x[0], x[x.length - 1]]));
const FCH = {
  lead: [
    'Tágas lead',
    [
      ['eq', { lc: 35, hi: 2 }],
      ['cho', { mix: 30 }],
      ['delay', { mix: 28 }],
      ['rev', { size: 55, mix: 28 }],
    ],
  ],
  pl: [
    'Melodikus pluck',
    [
      ['eq', { lc: 38 }],
      ['delay', { tm: '1/8P', fb: 58, mix: 38 }],
      ['rev', { size: 62, mix: 32 }],
      ['wid', { w: 140 }],
    ],
  ],
  dub: [
    'Dub akkord',
    [
      ['filt', { cut: 58, res: 35, dep: 25, rt: '4/1' }],
      ['delay', { tm: '1/4P', fb: 70, tone: 35, mix: 45 }],
      ['rev', { size: 70, mix: 35 }],
    ],
  ],
  pad: [
    'Széles szőnyeg',
    [
      ['eq', { lc: 42 }],
      ['pha', { rt: '4/1', mix: 35 }],
      ['rev', { size: 80, mix: 45 }],
      ['wid', { w: 170 }],
    ],
  ],
  bs: [
    'Technós basszus',
    [
      ['dist', { drv: 30, tone: 60, mix: 60 }],
      ['eq', { lc: 8, lo: 2, mid: -2 }],
      ['comp', { th: -24, ra: 5, mk: 4 }],
      ['wid', { w: 0 }],
    ],
  ],
  dr: [
    'Ütős dob',
    [
      ['comp', { th: -20, ra: 4, at: 18, re: 110, mk: 4 }],
      ['dist', { drv: 10, tone: 70, mix: 25 }],
      ['eq', { lo: 2, mid: -2, hi: -1 }],
    ],
  ],
  lofi: [
    'Lo-fi',
    [
      ['crush', { bit: 7, mix: 50 }],
      ['filt', { cut: 68, res: 10 }],
      ['cho', { rt: '1/2', dep: 30, mix: 35 }],
    ],
  ],
  mst: [
    'Hangos master',
    [
      ['eq', { lc: 6, lo: 1, hi: 0 }],
      ['comp', { th: -14, ra: 2, at: 25, re: 180, mk: 2 }],
      ['dist', { drv: 6, tone: 100, mix: 25 }],
    ],
  ],
};
let S = {
  zero: 0,
  kk: null,
  ca: 0,
  pk: 0,
  pb: null,
  lz: 0,
  dep: {},
  lock: {},
  gid: '',
  qz: '1/4',
  smp: {},
  env: {},
  vm: 5,
  vm2: 1,
  gone: {},
  sec: null,
  glen: 'm',
  fxc: {},
  clips: null,
  pz: 22,
  sc: 55,
  fx: '',
  more: false,
  parts: [{ id: 'p1', name: 'Verze', d: null }],
  pid: 'p1',
  seq: ['p1'],
  mode: 'part',
  tr: {},
  xt: [],
  xn: {},
  xi: {},
  xo: {},
  l2: {},
  cln: 1,
  nt: 'mel',
  strict: false,
  et: 'mel',
  sys: {},
  sns: {},
  uacc: false,
  ainst: 'pad',
  zoom: 1,
  bg: { on: false, ch: 'acid', rate: '1/8', p: { ...BC.acid[1] } },
  bs: { n: '0.40.0.30.0.2.04', a: '1000000100000010', g: '0001000000000001', k: 2 },
  cat: 0,
  sid: '',
  nm: '',
  oct: 0,
  kit: 'ak',
  dv: null,
  di: 0,
  sy: { ...SY0 },
  sn: 'alap',
  ubass: false,
  style: 'house',
  ap: '40004000',
  bp: '30002000',
  bq: '00000000',
  ch: JSON.parse(JSON.stringify(CH0)),
  solo: [],
  master: 85,
  sel: 'mel',
  mix: { mel: 85, acc: 60, bass: 65, drum: 60 },
  bass: true,
  mel: true,
  atk: 0,
  gate: 100,
  bri: 60,
  swing: 0,
  echo: 15,
  rev: 20,
  beat: [...DP.pop],
  key: 0,
  scale: 'major',
  inst: 'piano',
  bars: 4,
  chords: [0, 4, 5, 3],
  mood: 1,
  bpm: 123,
  bv: 1,
  acc: true,
  drum: true,
  loop: true,
  len: 2,
  notes: [
    { s: 0, r: 4, l: 2 },
    { s: 2, r: 2, l: 1 },
    { s: 3, r: 3, l: 1 },
    { s: 4, r: 4, l: 4 },
    { s: 8, r: 6, l: 2 },
    { s: 10, r: 4, l: 1 },
    { s: 11, r: 5, l: 1 },
    { s: 12, r: 6, l: 4 },
    { s: 16, r: 7, l: 2 },
    { s: 18, r: 5, l: 1 },
    { s: 19, r: 6, l: 1 },
    { s: 20, r: 7, l: 4 },
    { s: 24, r: 5, l: 2 },
    { s: 26, r: 3, l: 2 },
    { s: 28, r: 0, l: 4 },
  ],
};
