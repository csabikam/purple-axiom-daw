/* szinti */
const WT = {
    ana: ['Analóg', 4],
    pwm: ['Impulzus', 6],
    vow: ['Magánhangzók', 5],
    fm: ['FM digitális', 8],
    har: ['Harmonikusok', 9],
    met: ['Fémes', 6],
  },
  H = 64;

/** amp1: Hullámtábla: egy hangszín f. képkockájának n. felhangja. */
const amp1 = (t, f, n) => {
  // f. képkocka n. felhangja: [cos, sin]
  const o = n % 2;
  if (t == 'ana') return [0, [n == 1 ? 1 : 0, o ? ((n % 4 == 1 ? 1 : -1) * 0.81) / (n * n) : 0, 0.64 / n, o ? 0.95 / n : 0][f]];
  if (t == 'pwm') {
    const d = [0.5, 0.38, 0.27, 0.18, 0.1, 0.05][f];
    return [(Math.sin(Math.PI * n * d) * 0.9) / n, 0];
  }
  if (t == 'vow') {
    const F = [
      [6, 10, 22],
      [3, 14, 22],
      [2, 18, 25],
      [4, 7, 21],
      [2.5, 5, 20],
    ][f];
    return [
      0,
      F.reduce((a, c, i) => a + Math.exp(-((n - c) ** 2) / (2 * (1 + i * 0.6) ** 2)) * [1, 0.6, 0.3][i], n == 1 ? 0.5 : 0) *
        (n % 2 ? 1 : -1) *
        0.5,
    ];
  }
  if (t == 'fm') {
    const I = f * 0.75 + 0.01,
      k = n - 1;
    if (k % 2) return [0, 0];
    let b = 1;
    for (let i = 1; i <= k / 2; i++) b *= I / i;
    return [0, b * Math.exp(-I * 0.9) * Math.cos(k * I * 0.4)];
  }
  if (t == 'har') return [0, n == 1 ? 0.6 : n == f + 1 ? 0.7 : n == 2 * (f + 1) ? 0.25 : 0];
  return [0, n == 1 ? 0.7 : (Math.abs(Math.sin(n * 12.9898 * (f + 1) + f)) ** 6 * 0.8) / Math.sqrt(n)];
};

/** spec: A hullámtábla felhangjai a megadott állásnál (0-100), két képkocka között átmenettel. */
const spec = (t, p) => {
  const F = WT[t][1] - 1,
    x = Math.max(0, Math.min(1, p / 100)) * F,
    a = Math.floor(x),
    b = Math.min(F, a + 1),
    k = x - a,
    R = new Float32Array(H + 1),
    I = new Float32Array(H + 1);
  for (let n = 1; n <= H; n++) {
    const u = amp1(t, a, n),
      v = amp1(t, b, n);
    R[n] = u[0] * (1 - k) + v[0] * k;
    I[n] = u[1] * (1 - k) + v[1] * k;
  }
  return [R, I];
};
const PW = new WeakMap(),
  /** wave: A hullámtáblából kész WebAudio hullámformát ad, gyorsítótárral. */
  wave = (c, t, p) => {
    let m = PW.get(c);
    if (!m) PW.set(c, (m = new Map()));
    const k = t + Math.round(p);
    if (!m.has(k)) {
      if (m.size > 300) m.clear();
      m.set(k, c.createPeriodicWave(...spec(t, Math.round(p))));
    }
    return m.get(k);
  };
const NZ = new WeakMap(),
  /** noise: Fehérzaj-hangminta a zajhoz, cinekhez és effektekhez. */
  noise = (c) => {
    if (!NZ.has(c)) {
      const b = c.createBuffer(1, c.sampleRate, c.sampleRate),
        a = b.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      NZ.set(c, b);
    }
    return NZ.get(c);
  };
const SY0 = {
  t1: 'ana',
  p1: 67,
  u1: 3,
  d1: 25,
  o1: 0,
  l1: 80,
  t2: 'pwm',
  p2: 0,
  u2: 1,
  d2: 15,
  o2: 0,
  l2: 0,
  sub: 0,
  noi: 0,
  drv: 0,
  ft: 'lowpass',
  fc: 75,
  fr: 15,
  fe: 0,
  fd: 40,
  a: 0,
  d: 40,
  s: 70,
  r: 20,
  ls: 'sine',
  lr: '1/4',
  lt: 'fc',
  ld: 0,
};
const SP = {
  alap: ['Széles fűrész', {}],
  super: ['Szuper lead', { u1: 5, d1: 45, l2: 55, t2: 'ana', p2: 67, u2: 5, d2: 30, o2: 1, fc: 88, r: 30 }],
  pluck: ['Pengetés', { s: 0, d: 35, fc: 35, fe: 70, fd: 30, fr: 30, u1: 3 }],
  wob: ['Wobble basszus', { t1: 'ana', p1: 75, o1: -1, sub: 60, fc: 35, fr: 50, lr: '1/8', lt: 'fc', ld: 75, drv: 45, u1: 3, s: 100 }],
  growl: [
    'Morgó basszus',
    { t1: 'vow', p1: 20, o1: -1, t2: 'fm', p2: 60, o2: -1, l2: 60, sub: 40, drv: 65, lt: 'wt', ld: 90, lr: '1/8', fc: 70, s: 100 },
  ],
  acid: ['Acid', { u1: 1, p1: 67, fc: 30, fr: 80, fe: 65, fd: 30, s: 50, d: 30, drv: 35, o1: -1 }],
  vox: ['Éneklő', { t1: 'vow', p1: 10, u1: 3, d1: 20, lt: 'wt', ld: 60, lr: '1/1', a: 20, r: 35, fc: 80 }],
  pad: ['Lágy szőnyeg', { p1: 50, u1: 5, d1: 35, t2: 'har', p2: 40, l2: 45, a: 50, r: 70, s: 85, fc: 52, lt: 'fc', ld: 15, lr: '1/1' }],
  bell: ['Üvegcsengő', { t1: 'met', p1: 30, u1: 1, t2: 'har', p2: 60, l2: 40, o2: 1, s: 0, d: 75, r: 60, fc: 90 }],
  keys: ['FM billentyű', { t1: 'fm', p1: 35, u1: 1, t2: 'har', p2: 12, l2: 30, s: 25, d: 60, r: 30, fc: 80 }],
  reese: [
    'Reese basszus',
    {
      u1: 2,
      d1: 60,
      o1: -1,
      t2: 'ana',
      p2: 67,
      l2: 60,
      u2: 2,
      d2: 80,
      o2: -1,
      sub: 40,
      fc: 42,
      fr: 20,
      s: 100,
      lt: 'fc',
      ld: 15,
      lr: '1/2',
    },
  ],
  sub: ['Mély szub', { t1: 'ana', p1: 0, u1: 1, o1: -1, sub: 70, fc: 50, s: 100, drv: 20 }],
};
/* 128 gyári hang: kategória, közös alap, [név, eltérések] */
const BK = [
  [
    'Basszus',
    { u1: 1, p1: 67, o1: -1, sub: 40, fc: 48, s: 90, d: 35, r: 12 },
    [
      ['Betontömb', { drv: 35, sub: 60, fc: 42 }],
      ['Gumiláb', { fe: 45, fd: 25, fr: 35, fc: 36, s: 60 }],
      ['Fekete Volga', { u1: 2, d1: 55, t2: 'ana', p2: 67, l2: 60, u2: 2, d2: 75, o2: -1, fc: 40 }],
      ['Szögletes', { p1: 100, fc: 46, fr: 20 }],
      ['Mélygarázs', { p1: 0, sub: 80, drv: 25, fc: 60 }],
      ['Pengés basszus', { s: 10, d: 30, fe: 70, fd: 22, fc: 34, fr: 25 }],
      ['Acél húr', { t1: 'met', p1: 15, t2: 'ana', p2: 67, o2: -1, l2: 50, s: 45, d: 50, fc: 55 }],
      ['Savmaró', { fr: 85, fe: 65, fd: 28, fc: 28, drv: 40, s: 55, sub: 0 }],
      ['Tompított bőgő', { p1: 33, sub: 30, fc: 38, fe: 25, fd: 20, s: 35, d: 45 }],
      ['Impulzusmotor', { t1: 'pwm', p1: 55, u1: 2, d1: 20, fc: 50 }],
      ['FM ököl', { t1: 'fm', p1: 45, s: 30, d: 40, fc: 65, drv: 20 }],
      ['Nyolcvanas évek', { t2: 'pwm', p2: 20, o2: -1, l2: 60, u1: 2, d1: 18, fe: 35, fd: 35, fc: 42 }],
      ['Zümmögő', { t1: 'pwm', p1: 90, fc: 62, drv: 30, sub: 55 }],
      ['Süllyedő liftakna', { p1: 20, sub: 75, lt: 'pit', ld: 25, lr: '1/2', drv: 20 }],
      ['Orgonapedál', { t1: 'har', p1: 15, t2: 'har', p2: 35, o2: -1, l2: 50, fc: 60, s: 100 }],
      ['Zajos pince', { noi: 30, drv: 50, fc: 44, fr: 30, p1: 85 }],
    ],
  ],
  [
    'Wobble és growl',
    { o1: -1, s: 100, sub: 45, drv: 45, ld: 80, lr: '1/8', lt: 'fc', fc: 35, fr: 45, p1: 75, r: 12 },
    [
      ['Láncfűrész', { u1: 3, d1: 35 }],
      ['Félütem hinta', { lr: '1/2', fr: 55 }],
      ['Triolás szörny', { lr: '1/8T', drv: 60, u1: 3 }],
      ['Géppuska', { lr: '1/16', ls: 'square', lt: 'vol', ld: 95, fc: 65 }],
      ['Beszélő robot', { t1: 'vow', p1: 50, lt: 'wt', ld: 100, fc: 72 }],
      ['Morgó medve', { t1: 'vow', p1: 15, lt: 'wt', ld: 70, lr: '1/4', drv: 75, fc: 60 }],
      ['Fémszáj', { t1: 'met', p1: 40, lt: 'wt', ld: 90, fc: 68, drv: 60 }],
      ['Digitális sárkány', { t1: 'fm', p1: 60, t2: 'vow', p2: 40, l2: 70, o2: -1, lt: 'wt', ld: 95, fc: 74 }],
      ['Lépcsőház', { ls: 'square', lr: '1/8', ld: 60, fr: 60 }],
      ['Fűrészfogú kapu', { ls: 'sawtooth', lr: '1/8', ld: 85 }],
      ['Lassú hullámverés', { lr: '1/1', ld: 90, u1: 5, d1: 45 }],
      ['Gumikacsa pokla', { t1: 'pwm', p1: 70, ls: 'triangle', lr: '1/8T', fr: 75, drv: 35 }],
      ['Szirénafej', { lt: 'pit', ld: 70, lr: '1/4', fc: 60, sub: 20 }],
      ['Rovarraj', { t1: 'met', p1: 80, lr: '1/16', lt: 'wt', ld: 100, fc: 80, sub: 30, drv: 30 }],
      ['Kásás torok', { t1: 'vow', p1: 80, t2: 'pwm', p2: 60, l2: 60, o2: -1, lr: '1/4', ld: 65, fc: 45, noi: 15 }],
      ['Négynegyedes pumpa', { lt: 'vol', ls: 'sawtooth', lr: '1/4', ld: 90, u1: 3, d1: 40, fc: 58 }],
    ],
  ],
  [
    'Lead',
    { u1: 3, d1: 22, s: 85, r: 22, fc: 82, l1: 80 },
    [
      ['Neonfény', { u1: 5, d1: 45, t2: 'ana', p2: 67, l2: 50, u2: 3, d2: 30, o2: 1 }],
      ['Fesztivál', { u1: 5, d1: 60, t2: 'ana', p2: 67, l2: 70, u2: 5, d2: 50, fc: 92, noi: 8 }],
      ['Magányos fűrész', { u1: 1, fc: 74, fr: 20 }],
      ['Szögletes hős', { p1: 100, u1: 1, lt: 'pit', ld: 8, lr: '1/8T' }],
      ['Lézerkard', { t1: 'pwm', p1: 80, fr: 45, drv: 30 }],
      ['Síró gitár', { drv: 80, u1: 2, d1: 12, fc: 68, lt: 'pit', ld: 10, lr: '1/8T', a: 10 }],
      ['Pixelbajnok', { t1: 'pwm', p1: 20, u1: 1, s: 70, fc: 95 }],
      ['Kvintkirály', { t2: 'har', p2: 25, l2: 60, u1: 3 }],
      ['Üvegvágó', { t1: 'met', p1: 20, t2: 'ana', p2: 67, l2: 50, fc: 90 }],
      ['Lusta csúszka', { p1: 33, u1: 2, a: 22, lt: 'pit', ld: 12, lr: '1/8' }],
      ['Turbina', { lt: 'wt', ld: 70, lr: '1/4', t1: 'pwm', p1: 50, u1: 4, d1: 40 }],
      ['Szintifuvola', { p1: 15, u1: 1, noi: 14, a: 18, fc: 70, lt: 'vol', ld: 20, lr: '1/8' }],
      ['Robotének', { t1: 'vow', p1: 40, u1: 2, fc: 85, drv: 20 }],
      ['Éles sarok', { ft: 'highpass', fc: 45, fr: 30, u1: 3, d1: 30 }],
      ['Trance kapu', { u1: 5, d1: 50, lt: 'vol', ls: 'square', lr: '1/16', ld: 85 }],
      ['Oktávugró', { t2: 'pwm', p2: 0, o2: 1, l2: 75, u1: 2, fe: 30, fd: 30, fc: 70 }],
    ],
  ],
  [
    'Pengetős',
    { s: 0, d: 35, r: 22, fc: 38, fe: 70, fd: 30, u1: 2, d1: 15, fr: 25 },
    [
      ['Esőcsepp', { p1: 33, u1: 1, d: 25, o1: 1 }],
      ['Trópusi pengetés', { t1: 'har', p1: 20, fc: 55, fe: 45, d: 30 }],
      ['Szuperhúr', { u1: 5, d1: 45, d: 40 }],
      ['Hárfa', { p1: 40, t2: 'har', p2: 12, l2: 40, d: 60, r: 55, fc: 50, fe: 35 }],
      ['Gumiszalag', { fr: 75, fd: 20, fe: 80, fc: 30 }],
      ['Koto', { t1: 'pwm', p1: 75, d: 45, fc: 52, fe: 50, fd: 22 }],
      ['Kis kocka', { p1: 100, u1: 1, d: 22, fc: 60, fe: 30 }],
      ['Fémszál', { t1: 'met', p1: 35, d: 42, fc: 62, fe: 30 }],
      ['Mély pizzicato', { o1: -1, p1: 50, d: 28, noi: 8 }],
      ['Digitális csepp', { t1: 'fm', p1: 50, o1: 1, d: 28, fc: 70, fe: 20 }],
      ['Szájharmónia', { t1: 'vow', p1: 60, ft: 'bandpass', fr: 35, fc: 50, fe: 45, d: 50 }],
      ['House pengetés', { u1: 4, d1: 35, t2: 'pwm', p2: 0, l2: 50, o2: -1, d: 30, fc: 42 }],
      ['Papírvágó', { noi: 35, d: 18, fd: 14, fc: 55 }],
      ['Banjo a holdon', { t1: 'pwm', p1: 95, d: 34, r: 45, fc: 60, fe: 40, u1: 1 }],
      ['Buborék', { p1: 0, u1: 1, lt: 'pit', ld: 60, lr: '1/8', ls: 'sawtooth', d: 26, fc: 80, fe: 0 }],
      ['Torzított csipesz', { drv: 65, d: 26, fc: 35, fe: 75, fr: 40 }],
    ],
  ],
  [
    'Billentyűs',
    { u1: 1, s: 30, d: 62, r: 30, fc: 74 },
    [
      ['Bársonyzongora', { p1: 33, t2: 'har', p2: 10, l2: 30, fc: 62 }],
      ['FM elektromos', { t1: 'fm', p1: 35, t2: 'har', p2: 60, l2: 15 }],
      ['Lo-fi zongora', { p1: 36, noi: 7, fc: 52, lt: 'pit', ld: 6, lr: '1/2' }],
      ['Kocsmai orgona', { t1: 'har', p1: 12, t2: 'har', p2: 37, l2: 60, s: 100, lt: 'vol', ld: 25, lr: '1/8T', drv: 20 }],
      ['Templomi orgona', { t1: 'har', p1: 0, t2: 'har', p2: 50, l2: 60, o2: 1, sub: 50, s: 100, r: 50, fc: 85 }],
      ['Clavinet', { t1: 'pwm', p1: 65, d: 38, s: 15, fe: 35, fd: 20, fc: 60, fr: 30 }],
      ['Csembaló', { t1: 'pwm', p1: 90, t2: 'pwm', p2: 70, l2: 50, o2: 1, d: 50, s: 0, fc: 88 }],
      ['House akkordgép', { p1: 67, u1: 3, d1: 20, t2: 'har', p2: 25, l2: 50, s: 40, fc: 60, fe: 25 }],
      ['Éjféli Rhodes', { t1: 'fm', p1: 18, lt: 'vol', ld: 45, lr: '1/4', d: 72, r: 40 }],
      ['Játékzongora', { t1: 'met', p1: 10, o1: 1, d: 42, s: 0 }],
      ['Üvegbillentyű', { t1: 'har', p1: 62, t2: 'ana', p2: 0, l2: 70, d: 66, s: 10 }],
      ['Koszos wurli', { t1: 'fm', p1: 42, drv: 45, d: 55, fc: 62 }],
      ['Kristályorgona', { t1: 'har', p1: 75, t2: 'har', p2: 25, l2: 60, s: 85, fc: 90 }],
      ['Retró húrgép', { p1: 67, u1: 4, d1: 28, s: 85, a: 22, r: 42, fc: 66 }],
      ['Rezes billentyű', { p1: 67, u1: 2, d1: 14, a: 14, s: 75, fc: 52, fe: 40, fd: 50 }],
      ['Holdfény', { p1: 12, t2: 'met', p2: 15, l2: 15, o2: 1, d: 75, r: 65, s: 20 }],
    ],
  ],
  [
    'Szőnyeg',
    { u1: 4, d1: 32, a: 48, d: 60, s: 88, r: 68, fc: 56, ld: 20, lr: '1/1', lt: 'fc' },
    [
      ['Hajnali köd', { p1: 33, t2: 'ana', p2: 0, l2: 60, fc: 48 }],
      ['Végtelen égbolt', { t2: 'ana', p2: 67, l2: 45, o2: 1, u2: 3, d2: 40, fc: 64 }],
      ['Mélytenger', { o1: -1, sub: 35, fc: 38, fr: 30, ld: 35 }],
      ['Angyalkórus', { t1: 'vow', p1: 5, t2: 'vow', p2: 35, l2: 60, o2: 1, fc: 76 }],
      ['Űrállomás', { t1: 'met', p1: 25, lt: 'wt', ld: 60, fc: 62 }],
      ['Vonósok', { p1: 67, t2: 'ana', p2: 67, l2: 60, u2: 3, d2: 22, a: 38, fc: 68, ld: 6, lt: 'pit', lr: '1/8T' }],
      ['Jégbarlang', { t1: 'har', p1: 85, t2: 'met', p2: 50, l2: 35, fc: 84, r: 80 }],
      ['Meleg takaró', { t1: 'pwm', p1: 15, fc: 46 }],
      ['Északi fény', { t1: 'pwm', p1: 40, lt: 'wt', ld: 85, fc: 70 }],
      ['Lélegző gép', { lt: 'vol', ld: 70, lr: '1/2', p1: 80, fc: 60 }],
      ['Szellős', { noi: 35, p1: 25, ft: 'bandpass', fr: 10, fc: 62 }],
      ['Sötét felhő', { o1: -1, p1: 85, drv: 30, fc: 42, fr: 20 }],
      ['Naplemente', { t2: 'har', p2: 25, l2: 55, p1: 55, fc: 60 }],
      ['Üvegház', { t1: 'har', p1: 50, t2: 'har', p2: 12, l2: 60, o2: 1, fc: 80 }],
      ['Oldallánc', { lt: 'vol', ls: 'sawtooth', ld: 80, lr: '1/4', u1: 5, d1: 45, fc: 70, a: 15 }],
      ['Álomszínház', { t1: 'fm', p1: 25, lt: 'wt', ld: 45, t2: 'ana', p2: 33, l2: 50, fc: 66 }],
    ],
  ],
  [
    'Csengő és üveg',
    { u1: 1, s: 0, d: 78, r: 65, fc: 92 },
    [
      ['Templomtorony', { t1: 'met', p1: 55, o1: -1, sub: 25, d: 92, r: 82 }],
      ['Zenedoboz', { t1: 'har', p1: 37, o1: 1, d: 48, r: 45 }],
      ['Üvegpohár', { t1: 'har', p1: 62, t2: 'ana', p2: 0, l2: 60 }],
      ['Tibeti tál', { t1: 'met', p1: 20, a: 22, d: 95, r: 88, o1: -1, lt: 'vol', ld: 25, lr: '1/2' }],
      ['Hógömb', { t1: 'met', p1: 10, o1: 1, t2: 'har', p2: 62, l2: 40, o2: 1, d: 58 }],
      ['Vibrafon', { t1: 'har', p1: 37, lt: 'vol', ld: 45, lr: '1/8', d: 80 }],
      ['Marimba', { p1: 0, t2: 'har', p2: 37, l2: 35, d: 34, r: 22, fc: 66 }],
      ['Szélcsengő', { t1: 'met', p1: 90, o1: 1, d: 66, ft: 'highpass', fc: 38 }],
      ['Trap harang', { t1: 'fm', p1: 55, t2: 'ana', p2: 0, l2: 70, d: 60 }],
      ['Kristálygömb', { t1: 'fm', p1: 80, o1: 1, d: 70, fc: 80 }],
      ['Kalimba', { p1: 10, t2: 'met', p2: 35, l2: 25, o2: 1, d: 40, noi: 5, r: 30 }],
      ['Jégcsap', { t1: 'har', p1: 100, o1: 1, d: 44, t2: 'har', p2: 50, l2: 40, o2: 1 }],
      ['Gong a ködben', { t1: 'met', p1: 75, o1: -2, a: 12, d: 98, r: 90, fc: 62, l1: 100 }],
      ['Tündérpor', { t1: 'har', p1: 75, o1: 1, u1: 3, d1: 30, lt: 'vol', ld: 60, lr: '1/16' }],
      ['Digitális harang', { t1: 'fm', p1: 95, t2: 'fm', p2: 30, l2: 60, d: 74 }],
      ['Acéldob', { t1: 'har', p1: 12, t2: 'met', p2: 40, l2: 30, d: 46, drv: 20 }],
    ],
  ],
  [
    'Vokál és különleges',
    { s: 85, r: 35, fc: 80, u1: 2, d1: 18 },
    [
      ['Ááá kórus', { t1: 'vow', p1: 0, u1: 5, d1: 35, a: 28 }],
      ['Íí-óó', { t1: 'vow', p1: 50, lt: 'wt', ld: 80, lr: '1/2' }],
      ['Marslakó', { t1: 'vow', p1: 70, lt: 'pit', ld: 45, lr: '1/16', drv: 20 }],
      ['Vocoder', { t1: 'vow', p1: 30, t2: 'ana', p2: 67, l2: 40, u1: 4, d1: 25, ft: 'bandpass', fr: 8, fc: 66 }],
      ['Régi telefon', { ft: 'bandpass', fr: 45, fc: 64, drv: 55, p1: 100 }],
      ['Törött rádió', { noi: 60, ft: 'bandpass', fr: 30, fc: 60, lt: 'vol', ls: 'square', lr: '1/16', ld: 70, drv: 35 }],
      ['UFO', { p1: 0, u1: 1, lt: 'pit', ld: 100, lr: '1/8', t2: 'har', p2: 25, l2: 30 }],
      ['Riasztó', { p1: 100, u1: 1, lt: 'pit', ls: 'square', ld: 100, lr: '1/4' }],
      ['Szélvihar', { noi: 100, l1: 25, ft: 'bandpass', fr: 40, fc: 52, lt: 'fc', ld: 60, lr: '1/1', a: 35 }],
      ['Gépszív', { o1: -1, lt: 'vol', ls: 'sawtooth', lr: '1/8', ld: 100, drv: 55, sub: 50, fc: 45 }],
      ['Digitális eső', { t1: 'met', p1: 100, o1: 1, lt: 'vol', ls: 'square', lr: '1/16', ld: 100, s: 40, d: 50 }],
      ['Fordított világ', { a: 85, s: 100, r: 8, u1: 4, d1: 40, fc: 72, fe: -60, fd: 80 }],
      ['Didgeridoo', { t1: 'vow', p1: 85, o1: -2, l1: 100, lt: 'wt', ld: 75, lr: '1/4', fc: 60, drv: 30 }],
      ['Hibakód', { t1: 'fm', p1: 100, lt: 'wt', ls: 'square', lr: '1/16', ld: 100, u1: 1 }],
      ['Kazettás emlék', { p1: 40, noi: 12, lt: 'pit', ld: 14, lr: '1/1', fc: 54, drv: 15 }],
      [
        'Fekete lyuk',
        { o1: -2, l1: 100, t2: 'met', p2: 60, l2: 50, o2: -1, u1: 5, d1: 80, a: 40, r: 80, fc: 50, ld: 50, lr: '1/1', drv: 40 },
      ],
    ],
  ],
  [
    'Melodikus techno',
    { q24: 1, dr: 1, u1: 3, d1: 14, p1: 67, fc: 44, fr: 18, fe: 38, fd: 42, s: 45, d: 48, r: 34 },
    [
      ['Éjféli pengetés', { s: 0, d: 44 }],
      ['Üveghíd', { t1: 'har', p1: 32, t2: 'ana', p2: 33, l2: 45, s: 0, d: 55, fc: 58, fe: 25 }],
      ['Sivatagi pluck', { t1: 'pwm', p1: 30, s: 0, d: 38, fc: 40, fe: 48, fr: 32 }],
      ['Bársonyhúr', { p1: 42, s: 8, d: 52, fc: 46 }],
      ['Holdkráter', { t1: 'fm', p1: 30, s: 0, d: 58, fc: 60, u1: 2 }],
      ['Fafúvó pluck', { p1: 33, t2: 'har', p2: 12, l2: 35, s: 15, d: 46, noi: 4 }],
      ['Lebegő kalapács', { t2: 'met', p2: 12, l2: 22, s: 0, d: 50, fc: 50 }],
      ['Szénszál', { p1: 67, t2: 'pwm', p2: 0, l2: 50, s: 0, d: 36, fr: 38, fc: 36, fe: 55 }],
      ['Mély pengetés', { o1: -1, p1: 60, s: 0, d: 46, fc: 38, fe: 46 }],
      ['Parázs', { t1: 'pwm', p1: 55, s: 10, d: 42, drv: 18, fc: 42 }],
      ['Sirató lead', { u1: 4, d1: 20, s: 82, a: 8, r: 42, fc: 56, fe: 18, lt: 'pit', ld: 4, lr: '1/8T' }],
      ['Fénycsóva', { u1: 5, d1: 28, t2: 'ana', p2: 67, l2: 45, o2: -1, s: 80, a: 6, r: 40, fc: 60, fe: 14 }],
      ['Magányos kürt', { p1: 58, s: 78, a: 16, fc: 48, fe: 28, fd: 60, r: 38 }],
      ['Horizont lead', { t2: 'pwm', p2: 0, l2: 55, u1: 4, s: 80, a: 10, fc: 57, lt: 'fc', ld: 10, lr: '2/1', r: 44 }],
      ['Örvény', { t1: 'pwm', p1: 45, lt: 'wt', ld: 45, lr: '1/1', s: 78, a: 10, fc: 58, u1: 3, r: 42 }],
      ['Torzított vágy', { drv: 38, u1: 3, s: 75, a: 5, fc: 52, fr: 30, r: 32 }],
      ['Szélhárfa', { t1: 'har', p1: 25, t2: 'ana', p2: 67, l2: 35, s: 70, a: 22, fc: 60, r: 55 }],
      [
        'Katedrális',
        {
          u1: 5,
          d1: 30,
          t2: 'ana',
          p2: 67,
          l2: 55,
          o2: -1,
          u2: 3,
          d2: 24,
          a: 55,
          s: 90,
          r: 78,
          fc: 46,
          fe: 10,
          lt: 'fc',
          ld: 10,
          lr: '4/1',
        },
      ],
      ['Hajnalhasadás', { u1: 5, d1: 34, t2: 'har', p2: 12, l2: 50, a: 50, s: 88, r: 74, fc: 52, fe: 12, lt: 'fc', ld: 16, lr: '4/1' }],
      ['Ködfátyol', { p1: 33, u1: 4, d1: 26, noi: 5, a: 60, s: 90, r: 80, fc: 42, fe: 8 }],
      ['Sötét anyag', { o1: -1, p1: 70, u1: 5, d1: 38, a: 48, s: 90, r: 70, fc: 38, fr: 26, fe: 14, lt: 'fc', ld: 14, lr: '4/1' }],
      ['Analóg vonós', { u1: 5, d1: 26, a: 38, s: 90, r: 60, fc: 54, fe: 8, lt: 'pit', ld: 3, lr: '1/8T' }],
      ['Csillagköd', { t1: 'pwm', p1: 30, u1: 4, d1: 30, lt: 'wt', ld: 50, lr: '4/1', a: 52, s: 88, r: 76, fc: 50 }],
      ['Kórus a mélyben', { t1: 'vow', p1: 8, t2: 'ana', p2: 67, l2: 45, o2: -1, u1: 4, d1: 24, a: 45, s: 88, r: 70, fc: 54 }],
      ['Meleg tér', { p1: 50, t2: 'ana', p2: 33, l2: 70, o2: -1, u1: 4, d1: 22, a: 42, s: 92, r: 68, fc: 44, fe: 6 }],
      ['Ezüstcsengő', { t1: 'met', p1: 14, u1: 1, t2: 'ana', p2: 0, l2: 60, s: 0, d: 72, r: 66, fc: 66, fe: 10 }],
      ['Távoli zongora', { p1: 36, u1: 2, d1: 8, t2: 'har', p2: 10, l2: 30, s: 12, d: 66, r: 46, fc: 48, fe: 26, fd: 36 }],
      ['Üvegharang', { t1: 'har', p1: 50, u1: 2, t2: 'ana', p2: 0, l2: 70, s: 0, d: 70, r: 64, fc: 68, fe: 8 }],
      ['FM köd', { t1: 'fm', p1: 22, u1: 2, s: 20, d: 64, r: 52, fc: 56, lt: 'vol', ld: 18, lr: '1/4' }],
      ['Kvintes akkord', { t2: 'ana', p2: 67, l2: 60, u1: 3, s: 30, d: 50, fc: 42, fe: 40, r: 36 }],
      ['Stab a ködben', { u1: 5, d1: 26, s: 0, d: 46, fc: 38, fe: 52, fr: 24, r: 44 }],
      ['Dub akkord', { u1: 4, d1: 18, p1: 60, s: 0, d: 52, fc: 34, fe: 42, fr: 34, r: 50 }],
    ],
  ],
];
const BG = [
  [0.59, 1.48, 0.87, 1.32, 0.76, 0.92, 2.16, 0.89, 2.85, 1.05, 0.77, 1.5, 0.91, 0.58, 1.22, 0.64],
  [0.71, 0.62, 0.69, 0.81, 0.59, 0.52, 0.49, 0.65, 0.64, 0.72, 0.6, 0.64, 0.67, 0.69, 0.67, 0.87],
  [0.94, 0.85, 0.84, 0.98, 0.43, 0.73, 0.82, 0.81, 1.76, 1.74, 1.17, 1.76, 0.84, 0.94, 1.76, 0.59],
  [2.32, 1.36, 1.85, 1.23, 1.39, 2.52, 1.2, 2.23, 1.6, 0.74, 5, 1.63, 1.31, 2.83, 1.89, 1.01],
  [1.82, 1.18, 1.8, 0.62, 0.64, 1.99, 1.19, 1.31, 1.76, 1.82, 1.08, 0.4, 0.94, 1.48, 1.63, 1.47],
  [1.33, 1.17, 1.07, 1.16, 2.68, 1.16, 0.89, 1.01, 1.78, 1.79, 4.58, 0.59, 0.87, 1.02, 1.95, 0.8],
  [0.74, 0.87, 0.98, 1.23, 1.1, 1.83, 1.57, 1.59, 0.9, 0.66, 1.75, 0.88, 2.08, 0.89, 0.63, 0.9],
  [0.93, 1.52, 0.54, 3.69, 0.66, 1.45, 1.38, 0.7, 2.31, 0.76, 2.71, 1.02, 0.61, 0.85, 0.99, 0.61],
  [
    2.32, 1.28, 1.53, 1.33, 1.29, 1.52, 2.13, 1.73, 1.72, 1.46, 1.67, 1.52, 1.21, 0.85, 2.34, 0.6, 1.35, 1.57, 1.18, 0.91, 2.02, 1.39,
    1.62, 2.67, 0.83, 1.84, 1.13, 1.01, 1.41, 1.47, 2.3, 2.42,
  ],
]; // kimért hangerő-kiegyenlítés
