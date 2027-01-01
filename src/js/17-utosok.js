/* dobátvezetők az utolsó ütemre: lábdob, pergő, cin, taps, nyitott cin; a kötőjel az eredeti ütést hagyja */
const FIL = [
    ['------------0000', '------------1011'],
    ['------------1000', '', '', '----------1-1-11'],
    ['--------00000000', '', '', '', '--------------1-'],
    ['------------1011', '--------------11'],
    ['', '------------0101', '--------11111111'],
    ['--------10010000', '--------00001011'],
  ],
  FILB = [
    ['1000100000000000', '0000100010101111'],
    ['1000000000000000', '', '0000000000000000', '0000100000100101'],
    ['--------10000000', '--------10110111'],
    ['100010001000----', '', '', '------------1111', '0000000000000000'],
  ];
/* halk ütések (a rácson 2-es) erőssége dobonként, és a cin eltolása a lábdobhoz képest: laza = később, hajtós = előbb */
const GHO = [0.35, 0.2, 0.42, 0.26, 0.4],
  /** lzOf: Egy dobütés eltolása: a cin és a halk ütések lazább vagy hajtósabb időzítése. */
  lzOf = (j, soft) =>
    j == 3 && S.ca ? -0.009 : j == 2 || j == 4 || soft ? ((S.lz || 0) / 100) * Math.min(0.016, st() * 0.07) * (j == 4 ? 0.7 : 1) : 0;
/* ütősök: shaker, csörgő, konga, mély konga, kolomp, tam; 0 semmi, 1 erős, 2 halk */
const PN = ['Shaker', 'Csörgő', 'Konga', 'Mély konga', 'Kolomp', 'Tam'],
  PKN = ['Meleg', 'Mély', 'Fényes', 'Száraz'],
  PGN = [0.17, 0.17, 0.42, 0.5, 0.13, 0.5],
  PPN = [0.42, -0.42, -0.22, 0.2, 0.32, -0.08],
  PBUF = new Map();

/** percBuf: Egy ütős hang kiszámítása. */
function percBuf(ty, v) {
  const id = ty + '.' + v;
  if (PBUF.has(id)) return PBUF.get(id);
  const sr = 44100,
    tu = [1, 0.84, 1.16, 1][v] || 1,
    sh = v == 3 ? 0.62 : v == 1 ? 1.2 : 1,
    L = [0.16, 0.26, 0.34, 0.5, 0.34, 0.7][ty] * Math.max(0.8, sh),
    n = Math.ceil(L * sr),
    o = new Float32Array(n),
    w = 6.283185 / sr;
  let seed = 91 + ty * 37 + v * 11;
  const rn = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 1073741823.5 - 1;
  };
  let a = 0,
    b = 0,
    l1 = 0,
    l2 = 0;
  const hp = (x, f) => {
    const k = Math.exp(-w * f);
    a = k * (a + x - b);
    b = x;
    return a;
  };
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let y = 0;
    if (ty == 0) {
      const e = (t < 0.018 ? t / 0.018 : Math.exp(-(t - 0.018) / (0.032 * sh))) * (1 - 0.25 * Math.sin(w * 38 * i));
      y = hp(rn(), 6200 * tu) * e;
    } else if (ty == 1) {
      let e = 0;
      for (const [s, g] of [
        [0, 1],
        [0.021, 0.55],
        [0.043, 0.75],
      ])
        if (t >= s) e = Math.max(e, g * Math.exp(-(t - s) / (0.045 * sh)));
      let m = 0;
      for (const f of [4123, 5377, 6917, 8209]) m += Math.sin(w * f * tu * i + 2 * Math.sin(w * f * 1.41 * i));
      y = (hp(rn(), 7000) * 0.75 + m * 0.12) * e;
    } else if (ty == 2 || ty == 3) {
      const f = (ty == 2 ? 330 : 220) * tu,
        p = f * (t + 0.0045 * (1 - Math.exp(-t / 0.012)) * 1.6),
        d = (ty == 2 ? 0.075 : 0.13) * sh;
      y =
        Math.sin(6.283185 * p) * Math.exp(-t / d) +
        0.28 * Math.sin(6.283185 * p * 2.24) * Math.exp(-t / (d * 0.3)) +
        hp(rn(), 900) * 0.42 * Math.exp(-t / 0.0045);
    } else if (ty == 4) {
      const q = (f) => ((f * tu * t) % 1 < 0.5 ? 1 : -1),
        s = q(554) + q(830);
      l1 += (s - l1) * 0.32;
      l2 += (l1 - l2) * 0.09;
      y = (l1 - l2) * (0.55 * Math.exp(-t / 0.018) + 0.45 * Math.exp(-t / (0.085 * sh)));
    } else {
      const f = 98 * tu,
        p = f * t + f * 0.9 * 0.03 * (1 - Math.exp(-t / 0.03));
      y = Math.sin(6.283185 * p) * Math.exp(-t / (0.17 * sh)) + rn() * 0.12 * Math.exp(-t / 0.03);
    }
    o[i] = y;
  }
  let p = 0;
  for (const x of o) p = Math.max(p, Math.abs(x));
  for (let i = 0; i < n; i++) o[i] = (o[i] / p) * Math.min(1, (n - i) / 600);
  const B = new AudioBuffer({ length: n, numberOfChannels: 1, sampleRate: sr });
  B.copyToChannel(o, 0);
  PBUF.set(id, B);
  return B;
}
/* a hangolt ütősök a dal alaphangjához vagy kvintjéhez igazodnak */

/** pTune: A hangolt ütősök igazítása a dal hangneméhez. */
const pTune = (ty) => {
  if (ty < 2 || ty == 4) return 1;
  const f = [0, 0, 330, 220, 0, 98][ty] * ([1, 0.84, 1.16, 1][S.pk] || 1);
  let best = 1,
    d = 9;
  for (const k of [0, 7])
    for (let o = -4; o < 5; o++) {
      const z = (440 * 2 ** (((S.key % 12) + k - 9) / 12 + o)) / f,
        e = Math.abs(Math.log2(z));
      if (e < d) {
        d = e;
        best = z;
      }
    }
  return best;
};

/** phit: Egy ütős megszólaltatása. */
function phit(c, out, t, ty, g) {
  const s = c.createBufferSource(),
    a = c.createGain();
  s.buffer = percBuf(ty, S.pk || 0);
  s.playbackRate.value = pTune(ty);
  a.gain.value = PGN[ty] * g;
  s.connect(a);
  if (c.createStereoPanner) {
    const p = c.createStereoPanner();
    p.pan.value = PPN[ty];
    a.connect(p);
    p.connect(out);
  } else a.connect(out);
  s.start(t);
  s.onended = () => a.disconnect();
}
/* ütősminta: a hangok az ütések köré esnek, nem rájuk; n: hány ütős szóljon */

/** percGen: Ütősminta készítése a műfajhoz. */
function percGen(G, n) {
  const Z = '0'.repeat(16),
    R = [
      () => pick(['2012201220122012', '0212021202120212', '2212221222122212', '0010001000100010']),
      () => pick(['0020002000200020', '0010001000100010', '0000002000000020']),
      () => pick(['0001001000010010', '0010010000100102', '0001000200010020', '0200010002000100', '0021000000210000']),
      () => pick(['0000001000000011', '0000000100000010', '0000000001000010', '0001000000010000']),
      () => pick(['0000000000010000', '0001000000200000', '0000020000010000']),
      () => pick(['0000000000000110', '0000001000000001', '0000000000000111', '0000000100000100']),
    ];
  const O = { techno: [0, 5, 3, 2, 4, 1], house: [2, 1, 3, 0, 4, 5], minim: [2, 4, 0, 3, 1, 5], trance: [1, 0, 2, 3, 5, 4] }[G] || [
      0, 2, 3, 1, 5, 4,
    ],
    P = [O[0], O[1]];
  if (rnd(3) == 0) P[1] = O[2];
  const rest = O.filter((x) => !P.includes(x));
  while (P.length < n) P.push(rest.shift());
  return Array.from({ length: 6 }, (_, i) => (P.slice(0, n).includes(i) ? R[i]() : Z));
}
/* minden részhez ütősminta: a csúcspontban több, a kiállásban kevés */

/** percAll: Ütősminta a dal minden részéhez. */
function percAll() {
  const G = genreOf(S.style),
    B = percGen(G, 4),
    on1 = B.map((x, i) => (/[12]/.test(x) ? i : -1)).filter((i) => i >= 0),
    sub = (n) => {
      const k = on1
        .slice()
        .sort((a, b) => (a > 1) - (b > 1))
        .slice(0, n);
      return B.map((x, i) => (k.includes(i) ? x : '0'.repeat(16)));
    };
  for (const p of S.parts)
    PD(p.id).pb = /Drop|Refrén/.test(p.name) ? [...B] : /Kiállás|Intró|Lábdob|Felép/.test(p.name) ? sub(1) : sub(G == 'minim' ? 2 : 3);
}

/** voiceStep: Egy sáv egy lépésének élő megszólaltatása. */
function voiceStep(c, B, T, i, t0, left, fil) {
  const t = t0 + sw(i);
  if (layOf(T)) return layVoice(c, B, T, i, t0, left);
  if (isPc(T)) {
    for (let q = 0; q < 2; q++)
      (S.pb || []).forEach((b, j) => {
        const v = b[(i % 8) * 2 + q];
        if (v > '0') {
          let y = (q ? t0 + st() / 2 + sw(i) / 2 : t) + (j < 2 ? lzOf(2) : 0) + (j > 1 ? (hsh(i * 7 + j + q) - 0.4) * 0.007 : 0);
          if (y < 0) y += B.wrap || 0;
          phit(c, B.T[T], Math.max(0, y), j, (v == '2' ? 0.42 : 1) * (0.86 + 0.14 * hsh(i * 3 + j * 5 + q)));
        }
      });
    return;
  }
  if (T == 'acc') {
    const al = +S.ap[i % 8];
    if (al)
      voicL(i >> 3)
        .slice(1)
        .forEach((m, q) =>
          tone2(
            'acc',
            c,
            B.T.acc,
            m,
            t + (al < 4 ? q * 0.006 : 0),
            Math.min(al, left) * st(),
            S.uacc ? 'my:acc' : S.ainst,
            (S.uacc || S.ainst == 'pad' ? 0.16 : 0.2) * (al < 4 && i % 8 ? 0.84 + 0.14 * hsh(i) : 1),
            1,
          ),
        );
  } else if (T == 'bass') {
    if (S.bg.on)
      for (let q = 0; q < 2; q++) {
        const y = bstep(i * 2 + q);
        if (y) {
          y.e = Math.min(y.e, left * 2 - q);
          bvoice(c, B.T.bass, y, q ? t0 + st() / 2 + sw(i) / 2 : t);
        }
      }
    else {
      const bl = +S.bp[i % 8];
      if (bl) tone(c, B.T.bass, bn(i), t, Math.min(bl, left) * st() * 0.9, S.ubass ? 'my:bass' : 'bass', S.ubass ? 0.5 : 0.4);
    }
  } else if (T == 'drum') {
    for (let q = 0; q < 2; q++)
      for (let j = 0; j < 5; j++) {
        const z = (i % 8) * 2 + q,
          o = fil && fil[j] ? fil[j][z] : '-',
          bv = o == '-' ? (S.beat[j] || '')[z] : o,
          soft = bv == '2';
        if (!(bv > '0')) continue;
        let y = (q ? t0 + st() / 2 + sw(i) / 2 : t) + lzOf(j, soft);
        if (y < 0) y += B.wrap || 0;
        y = Math.max(0, y);
        const g = o != '-' && (j == 1 || j == 3) ? 0.5 + (0.5 * z) / 15 : j == 2 ? (z % 4 == 2 ? 1 : z % 2 ? 0.68 : 0.84) : 1;
        if (bv > '2') {
          const n = +bv - 1;
          for (let u = 0; u < n; u++) hit(c, B.T.drum, y + (u * st()) / 2 / n, j, g * (0.62 + (0.3 * u) / (n - 1)));
        } else hit(c, B.T.drum, y, j, soft ? g * GHO[j] : g);
        if (!j && !soft && hear('drum')) B.duck(y);
      }
  } else {
    const x = notesOf(T).find((n) => n.s == i),
      q = instOf(T);
    if (x && x.sk) {
      delete x.sk;
      return;
    }
    if (x) {
      const V = x.v || vel(T, i);
      velB = 0.62 + 0.38 * V;
      tone2(
        T,
        c,
        B.T[T],
        midT(x.r, T),
        t + (i % 4 ? hsh(i * 3 + 1) * 0.006 : 0),
        Math.min(x.l, S.bars * 8 - i, left) * st(),
        q == 'my' ? 'my:' + T : q,
        0.58 * V,
        T != 'mel',
      );
      velB = 1;
    }
  }
}
