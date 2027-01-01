const DEF = JSON.stringify(S);
let loaded = false,
  synReady = false,
  past = [],
  fut = [],
  cw = 30,
  cur = { s: 0, r: 7 };

/** sc: Az aktuális skála hangközei félhangban. */
const sc = () => SC[S.scale][1],
  /** par: A skálához tartozó hétfokú skála, ebből épülnek az akkordok. */
  par = () => SC[SC[S.scale][3] || S.scale][1],
  /** rows: A dallamrács sorainak száma. */
  rows = () => sc().length * (S.rg || 2) + 1;

/** base: A dallamrács legalsó hangja MIDI-számban. */
const base = () => 60 + S.key - (S.key > 6 ? 12 : 0) + 12 * S.oct,
  /** midi: Rácssorból MIDI-hangmagasság. */
  midi = (r) => base() + sc()[r % sc().length] + 12 * Math.floor(r / sc().length);

/** nm: Hangnév (C, C#, D...) a hangnemhez illő írással. */
const nm = (p) => {
  const rel = (S.key + SC[S.scale][2]) % 12;
  return ([7, 2, 9, 4, 11, 6].includes(rel) ? SH : FL)[((p % 12) + 12) % 12];
};

/** inS: Benne van-e a hang az aktuális skálában. */
const inS = (p) => sc().includes((((p - S.key) % 12) + 12) % 12),
  /** snp: Skálán kívüli hangot a legközelebbi skálahangra húz, ha be van kapcsolva a „Csak ez a skála”. */
  snp = (p) => {
    if (!S.strict) return p;
    for (let d = 0; d < 7; d++) {
      if (inS(p - d)) return (p - d + 12) % 12;
      if (inS(p + d)) return (p + d) % 12;
    }
    return p;
  };

/** raw: Egy fok hármashangzatának három hangja. */
const raw = (d) => [0, 2, 4].map((k) => (S.key + par()[(d + k) % 7]) % 12),
  /** pcs: Ugyanez a skálára igazítva. */
  pcs = (d) => raw(d).map(snp);

/** cname: Az akkord neve, például Am vagy Fdim. */
const cname = (d) => {
  const p = raw(d),
    a = (p[1] - p[0] + 12) % 12,
    b = (p[2] - p[0] + 12) % 12;
  return nm(p[0]) + (a == 3 ? (b == 6 ? 'dim' : 'm') : b == 8 ? 'aug' : '');
};
/* akkordszínek: 7, 9, 6, sus2, sus4, kvint. A hangok mindig a hangnemből jönnek */
const XT = [
    ['', 'Hármas'],
    ['7', '7-es'],
    ['9', '9-es'],
    ['6', '6-os'],
    ['a2', 'Add2'],
    ['s2', 'Sus2'],
    ['s4', 'Sus4'],
    ['5', 'Kvint'],
  ],
  XD = { '': [0, 2, 4], 7: [0, 2, 4, 6], 9: [0, 2, 4, 6, 1], 6: [0, 2, 4, 5], a2: [0, 2, 4, 1], s2: [0, 1, 4], s4: [0, 3, 4], 5: [0, 4] };

/** cxo: Egy ütem akkordszíne (7, 9, sus2...). */
const cxo = (b) => (S.cx || [])[b] || '',
  /** cpc: Az akkord hangjai a színével együtt. */
  cpc = (d, x) => (XD[x || ''] || XD['']).map((k) => snp((S.key + par()[(d + k) % 7]) % 12));

/** cnameX: Az akkord neve a színével, például Am9. */
const cnameX = (d, x) => {
  if (!x) return cname(d);
  const r = (S.key + par()[d % 7]) % 12,
    m = (((S.key + par()[(d + 6) % 7] - r) % 12) + 12) % 12 == 11 ? 'maj' : '';
  return x[0] == 's' ? nm(r) + 'sus' + x[1] : x == '5' ? nm(r) + '5' : cname(d) + (x == '6' ? '6' : x == 'a2' ? 'add2' : m + x);
};

/** fits: Illik-e a rács egy sora az adott ütem akkordjához. */
const fits = (r, b) => cpc(S.chords[b], cxo(b)).includes(midi(r) % 12);

/** clone: Mély másolat egy adatról. */
const clone = (o) => JSON.parse(JSON.stringify(o));
const CK = [
    'pb',
    'cx',
    'fxc',
    'clips',
    'fx',
    'parts',
    'pid',
    'seq',
    'tr',
    'xt',
    'xn',
    'xi',
    'xo',
    'nt',
    'ap',
    'bp',
    'bq',
    'strict',
    'bs',
    'oct',
    'kit',
    'dv',
    'di',
    'key',
    'scale',
    'bars',
    'chords',
    'notes',
    'beat',
  ],
  SK = [
    ...CK,
    'style',
    'bpm',
    'inst',
    'swing',
    'mood',
    'sc',
    'sy',
    'sn',
    'sys',
    'sns',
    'et',
    'uacc',
    'ainst',
    'ubass',
    'bg',
    'l2',
    'cln',
    'chr',
    'tk',
  ],
  /** grab: Az állapot megadott mezőinek másolata. */
  grab = (k) => clone(Object.fromEntries(k.map((x) => [x, S[x]])));

/** push: Régi maradvány: a visszavonást már a keep() intézi. */
const push = () => {}; /* a lépéseket a keep() jegyzi fel magától */

/** fix: Rendbe teszi a hangokat: sorrend, átfedés, a rácson kívüliek törlése. */
const fix = () => {
  const n = S.bars * 8;
  S.notes = S.notes.filter((x) => x.s < n && x.r < rows()).sort((a, b) => a.s - b.s);
  S.notes.forEach((x, i) => {
    const e = S.notes[i + 1] ? S.notes[i + 1].s : n;
    x.l = Math.min(x.l, e - x.s);
  });
};

/** snap: A legközelebbi olyan sor, amelyik illik az ütem akkordjához. */
const snap = (r, b) => {
  let best = r,
    d = 99;
  for (let i = 0; i < rows(); i++)
    if (fits(i, b) && Math.abs(i - r) < d) {
      d = Math.abs(i - r);
      best = i;
    }
  return best;
};

/** cl: A rácson belül tartja a sorszámot. */
const cl = (r) => Math.max(0, Math.min(rows() - 1, r));

const MOT = {
  mel: [
    [
      [0, 6],
      [6, 2],
      [8, 3],
      [11, 5],
    ],
    [
      [0, 3],
      [3, 3],
      [6, 2],
      [8, 6],
    ],
    [
      [2, 2],
      [4, 2],
      [6, 4],
      [10, 2],
      [12, 4],
    ],
    [
      [0, 3],
      [3, 3],
      [6, 3],
      [9, 3],
      [12, 4],
    ],
    [
      [0, 3],
      [3, 1],
      [4, 4],
      [8, 3],
      [11, 1],
      [12, 4],
    ],
    [
      [0, 2],
      [3, 1],
      [4, 2],
      [6, 2],
      [8, 4],
      [14, 2],
    ],
    [
      [0, 2],
      [2, 1],
      [3, 3],
      [6, 2],
      [8, 2],
      [10, 1],
      [11, 3],
      [14, 2],
    ],
    [
      [0, 1],
      [2, 1],
      [3, 2],
      [6, 2],
      [8, 1],
      [10, 1],
      [11, 2],
      [14, 2],
    ],
  ],
  min: [
    [
      [3, 1],
      [11, 2],
    ],
    [
      [0, 1],
      [3, 1],
      [10, 2],
    ],
    [
      [2, 1],
      [5, 1],
      [13, 1],
    ],
    [
      [0, 1],
      [6, 1],
      [8, 1],
      [11, 1],
    ],
    [
      [0, 1],
      [3, 1],
      [6, 1],
      [11, 1],
      [14, 1],
    ],
    [
      [2, 1],
      [3, 1],
      [7, 1],
      [10, 1],
      [13, 1],
    ],
  ],
};
/* kétütemes motívum, amely az akkordokhoz simul; tizenhat jelölt közül a legdallamosabbat tartja meg */

/** genMel: Kétütemes motívumra épülő dallam klubzenéhez; több jelöltből a legdallamosabbat adja. */
function genMel(form) {
  const P = MOT[form],
    h = Math.ceil(P.length / 2),
    pool = S.mood == 0 ? P.slice(0, h) : S.mood == 2 ? P.slice(-h) : P,
    top = rows() - 1,
    L = sc().length,
    mn = form == 'min',
    n = S.bars * 8;
  let best = null,
    bs = -1e9;
  for (let q = 0; q < 16; q++) {
    const m = pick(pool),
      c0 = Math.round(top * (0.38 + Math.random() * 0.2)),
      w = [];
    let c = 0,
      d = pick([1, -1]);
    m.forEach((_, i) => {
      if (i) {
        if (Math.random() < 0.35) d = -d;
        c += d * pick(mn ? [0, 0, 1, 2] : [1, 1, 1, 2, 2, 3]);
        if (c > 4 || c < -3) {
          d = -d;
          c += d * 2;
        }
      }
      w.push(c);
    });
    const N = [];
    for (let b = 0; b < n; b += 16) {
      const j = (b >> 4) % 4,
        end = b + 16 >= n,
        lift = j == 2 && !mn ? pick([1, 2]) : 0;
      m.forEach(([s, l], i) => {
        const at = b + s;
        if (at >= n) return;
        let r = cl(c0 + w[i] + lift);
        if (j % 2 && !mn && i >= m.length - 2) r = cl(r + (i % 2 ? 1 : -1) * pick([1, 2]));
        if (s % 8 == 0 || l >= 3) r = snap(r, at >> 3);
        if (end && i == m.length - 1 && n > 8) r = [0, L, 2 * L].reduce((a, x) => (Math.abs(x - r) < Math.abs(a - r) ? x : a));
        N.push({ s: at, r, l: Math.min(l, n - at) });
      });
    }
    if (!N.length) continue;
    let v = 0;
    const R = N.map((x) => x.r),
      rg = Math.max(...R) - Math.min(...R);
    N.forEach((x, i) => {
      if (x.s % 4 == 0) v += fits(x.r, x.s >> 3) ? 1 : -1;
      if (i) {
        const g = Math.abs(x.r - N[i - 1].r);
        v += g == 0 ? (mn ? 0.3 : -0.5) : g <= 2 ? 0.6 : g <= 4 ? 0 : -1.6;
      }
    });
    v = (v / N.length) * 4 - (mn ? 0 : Math.abs(rg - 6) * 0.35) + Math.min(5, new Set(R).size) * (mn ? 0.1 : 0.4);
    if (v > bs) {
      bs = v;
      best = N;
    }
  }
  return best || [{ s: 0, r: snap(Math.floor(top / 2), 0), l: 4 }];
}
