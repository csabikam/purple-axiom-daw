const PKC = [
  ['', 'Mind'],
  ['fav', 'Csillagos'],
  ['ritmus', 'Kész ritmus'],
  ['kick', 'Lábdob'],
  ['pergo', 'Pergő'],
  ['cin', 'Cin'],
  ['taps', 'Taps és ütős'],
  ['bass', 'Basszus'],
  ['mel', 'Dallam'],
  ['acc', 'Akkordok'],
];

/** pdb: A csomagok helyi tárolójának megnyitása. */
const pdb = () =>
    new Promise((ok, no) => {
      const q = indexedDB.open('axiom-csomag', 1);
      q.onupgradeneeded = () => q.result.createObjectStore('c');
      q.onsuccess = () => ok(q.result);
      q.onerror = () => no(q.error);
    }),
  /** pkDo: Egy művelet a csomagok helyi tárolójában. */
  pkDo = async (m, fn) => {
    const d = await pdb();
    return new Promise((ok, no) => {
      const t = d.transaction('c', m),
        q = fn(t.objectStore('c'));
      t.oncomplete = () => {
        d.close();
        ok(q.result);
      };
      t.onerror = t.onabort = () => {
        d.close();
        no(t.error);
      };
    });
  };

/** pkSave: A csomag megőrzése itt és a fióknál. */
const pkSave = async (cl) => {
  await pkDo('readwrite', (s) => s.put({ PKL, PKW, pkN, pkOn }, 'csomag'));
  if (cl)
    try {
      return await cldPut('csomag', { L2: lbEnc(PKL), n: pkN });
    } catch (e) {}
  return false;
};
/* MIDI-könyvtár: a fájlnévből és a hangokból kiolvassa a hangnemet, a tempót, a műfajt és a típust */
const LBG = [
  ['jazz', 'Jazz', /jazz|bebop|swing/i],
  ['neo', 'Neo-soul és R&B', /neo.?soul|soul|r ?& ?b|\brnb|drake/i],
  ['regg', 'Reggaeton és latin', /regg?a?eton|dembow|latin|salsa|bachata/i],
  ['drill', 'Drill', /drill/i],
  ['trap', 'Trap és hiphop', /trap|hip.?hop|boom.?bap|hustle|808/i],
  ['lofi', 'Lo-fi', /lo.?fi|chill/i],
  ['afro', 'Afro', /afro|amapiano/i],
  ['dnb', 'Drum and bass', /drum.?(n|and|&).?bass|\bdnb|jungle/i],
  ['trance', 'Trance', /trance/i],
  ['dub', 'Dub techno', /dub.?techno|\bdub\b/i],
  ['techno', 'Techno', /techno/i],
  ['house', 'House és klub', /house|\bedm\b|club|disco/i],
  ['menet', 'Akkordmenetek', /^(b|#)?(vii|iii|vi|iv|ii|v|i)[°o+m\d]*(\s*-\s*(b|#)?(vii|iii|vi|iv|ii|v|i)[°o+m\d]*){2,}/i],
  ['hit', 'Ismert dalok', /hits?\b|\btop\b|BPM\s*-\s*[A-G]|[A-G][#b]?m?\s*-\s*\d{2,3}\s*BPM/i],
  ['egyeb', 'Egyéb', /./],
];
const LBN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 },
  /** lbK: Hangnév számmá. */
  lbK = (a, b, c) => ({
    ky: (LBN[a.toUpperCase()] + (/[#♯]/.test(b) ? 1 : /[b♭]/.test(b) ? 11 : 0)) % 12,
    mi: /^(m|min|minor)$/.test(c || '') ? 1 : 0,
  });
/* hangnem, tempó, cím és rész a fájlnévből */

/** lbName: Hangnem, tempó, műfaj és cím a fájlnévből. */
function lbName(n, path) {
  const K = '([A-G])([#b♯♭]?)\\s?(minor|major|min|maj|m)?',
    R = [
      [RegExp(`(\\d{2,3})\\s*BPM\\s*[-,_ ]+\\s*${K}(?![A-Za-z#])`, 'i'), 1, 2],
      [RegExp(`(?:^|[\\s_(-])${K}\\s*[-,_ ]+\\s*(\\d{2,3})(?:\\s*BPM)?(?![\\d])`), 4, 1],
      [RegExp(`(?:^|[_ -])(\\d{2,3})[_ -]+${K}(?=[_ -]|$)`), 1, 2],
    ];
  let o = { ky: null, mi: 0, b: 0 },
    hit = '';
  for (const [r, b, k] of R) {
    const m = r.exec(n);
    if (m && +m[b] >= 50 && +m[b] <= 220) {
      o = { ...lbK(m[k], m[k + 1], m[k + 2] && (m[k + 2] == 'M' ? '' : m[k + 2].toLowerCase())), b: +m[b] };
      hit = m[0];
      break;
    }
  }
  if (!o.b) {
    const m = /(\d{2,3})\s*BPM/i.exec(n);
    if (m && +m[1] >= 50 && +m[1] <= 220) {
      o.b = +m[1];
      hit = m[0];
    }
  }
  const P = /[\s_-]+(chords?|chord progression|melo(?:dy|dies)?|bassline|bass|lead)[\s_]*(\d?)$/i.exec(n),
    part = P && P.index > 2 ? (/^ch/i.test(P[1]) ? 'acc' : /^ba/i.test(P[1]) ? 'bass' : 'mel') : null,
    st = part ? n.slice(0, P.index) : n;
  let t = st;
  if (hit && t.includes(hit)) {
    const i = t.indexOf(hit),
      a = t.slice(i + hit.length).replace(/^[\s_)\-]+/, ''),
      z = t.slice(0, i).replace(/[\s_(\-]+$/, '');
    t = /^[A-Za-z]/.test(a) && /_/.test(t) ? a : z || a;
  }
  t = t
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
  const q = path + '/' + n;
  o.ge = (LBG.find(([k, , r]) => (k == 'menet' ? r.test(n) : r.test(k == 'hit' || k == 'egyeb' ? q : q.replace(/\([^)]*\)/g, '')))) ||
    LBG[LBG.length - 1])[0];
  if ((/BPM\s*-\s*[A-G]|[A-G][#b]?m?\s*-\s*\d{2,3}\s*BPM/i.test(n) && / - /.test(n)) || (/top hits/i.test(path) && o.ge != 'menet'))
    o.ge = 'hit';
  return { ...o, t: t || n, part, st, no: P && part ? P[2] : '' };
}
/* hangnem a hangokból, ha a név nem árulja el */

/** lbKey: Hangnem becslése a hangokból. */
function lbKey(T) {
  const W = Array(12).fill(0),
    A = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88],
    B = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
  let lo = null;
  for (const t of T)
    for (const z of t.N) {
      if (z.c == 9) continue;
      W[z.m % 12] += Math.min(4, z.l) + 0.1;
      if (z.t < 0.3 && (lo == null || z.m < lo)) lo = z.m;
    }
  const s = W.reduce((a, x) => a + x, 0);
  if (!s) return null;
  const cr = (P, k) => {
    let a = 0,
      b = 0,
      c = 0;
    const mp = P.reduce((x, y) => x + y) / 12,
      mw = s / 12;
    for (let i = 0; i < 12; i++) {
      const u = P[i] - mp,
        v = W[(i + k) % 12] - mw;
      a += u * v;
      b += u * u;
      c += v * v;
    }
    return a / Math.sqrt(b * c || 1);
  };
  let r = null;
  for (let k = 0; k < 12; k++)
    for (const mi of [0, 1]) {
      const v = cr(mi ? B : A, k) + (lo != null && lo % 12 == k ? 0.12 : 0);
      if (!r || v > r.v) r = { v, ky: k, mi };
    }
  return { ky: r.ky, mi: r.mi };
}
/* mennyire illik a dal skálájába: hány hang közös a héthangú skálákból */
/* korábban betöltött csomag kiegészítése az új adatokkal */

/** lbOld: Régi csomag kiegészítése. */
const lbOld = (L, p) =>
  L.map((x) => {
    if (x.p) return x;
    const q = lbName(x.n, x.d || '');
    return { ...x, p: p || 'Korábbi csomag', ky: q.ky, mi: q.mi, ge: q.ge, b: x.b || q.b, ti: x.n.replace(/_/g, ' ') };
  });

/** lbFit: Mennyire illik a minta a dal skálájába. */
const lbFit = (x) => (x.ky == null ? 0 : (x.mi ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11]).filter((d) => inS(d + x.ky)).length),
  /** lbPk: A csomagok listája darabszámmal. */
  lbPk = () => {
    const o = {};
    PKL.forEach((x) => {
      const k = x.p || 'Korábbi csomag';
      o[k] = (o[k] || 0) + 1;
    });
    return o;
  };
/* tömör alak a mentéshez */

/** lbEnc: Tömör alak a mentéshez. */
const lbEnc = (L) =>
    L.map((x) => ({
      ...x,
      T: x.T.map((t) => ({
        name: t.name,
        z: t.N.map((z) => [Math.round(z.t * 96), z.m, z.v, Math.max(1, Math.round(z.l * 96)), z.c == 9 ? 9 : 0].join(',')).join(';'),
      })),
    })),
  /** lbDec: A tömör alak visszaolvasása. */
  lbDec = (L) =>
    L.map((x) => ({
      ...x,
      T: x.T.map((t) =>
        t.N
          ? t
          : {
              name: t.name,
              N: t.z.split(';').map((s) => {
                const [a, m, v, l, c] = s.split(',').map(Number);
                return { t: a / 96, m, v, c, l: l / 96 };
              }),
            },
      ),
    }));
/* fájlok beolvasása és hozzáadása a könyvtárhoz; az azonos tartalmúak kimaradnak, az összetartozó akkord és dallam egy tétel lesz */

/** pkLoad: MIDI-csomag betöltése ZIP-ből a böngészőbe. */
async function pkLoad(F, say) {
  const A = [],
    mid = (x) => /\.midi?$/i.test(x.n);
  let all = 0,
    bad = 0,
    W = [];
  const grp = (a, c, mx) => {
      const G = {},
        dir = (x) => x.n.replace(/[^/]*$/, '');
      a.forEach((x) => (G[dir(x)] = G[dir(x)] || []).push(x));
      const K = Object.values(G).sort((p, q) => p.length - q.length),
        o = [];
      for (let i = 0; i < c && o.length < mx && K.some((g) => i < g.length); i++)
        for (const g of K) if (i < g.length && o.length < mx) o.push(g[i]);
      return o;
    },
    zip = async (f, pn, dp) => {
      const L = (await zipList(f)).filter((x) => !/__MACOSX|\/\._/.test(x.n) && x.s > 0);
      for (const x of L.filter((x) => dp < 2 && /\.zip$/i.test(x.n) && x.s < 2e8))
        try {
          await zip(new Blob([await zipGet(f, x)]), pn, dp + 1);
        } catch (e) {
          bad++;
        }
      const M = L.filter((x) => mid(x) && x.s < 4e5),
        b = (x) =>
          x.n
            .split('/')
            .pop()
            .replace(/\.midi?$/i, ''),
        inf = (x) => {
          const q = lbName(b(x), x.n);
          return q.ky != null || q.part || q.ge == 'menet';
        };
      all += M.length;
      const I = M.filter(inf).slice(0, 5000);
      for (const x of [
        ...I,
        ...grp(
          M.filter((x) => !inf(x)),
          80,
          900,
        ),
      ])
        A.push({ n: b(x), d: x.n.replace(/[^/]*$/, ''), p: pn, get: () => zipGet(f, x) });
      W = W.concat(
        grp(
          L.filter((x) => /\.wav$/i.test(x.n) && x.s < 9e5),
          25,
          120,
        ).map((x) => ({ f, x })),
      );
    };
  for (const f of F) {
    if (/\.midi?$/i.test(f.name)) {
      all++;
      A.push({ n: f.name.replace(/\.midi?$/i, ''), d: '', p: 'Egyenként betöltött', get: () => f.arrayBuffer() });
    } else await zip(f, f.name.replace(/(-\d{8}T\d+Z(-\d+)*)?\.zip$/i, '').slice(0, 50) || 'Csomag', 0);
  }
  if (!A.length && !W.length) throw Error('none');
  const ha = (T) => {
      let h = 5381;
      for (const t of T) for (const z of t.N) h = ((h * 33) ^ (Math.round(z.t * 8) * 131 + z.m)) >>> 0;
      return h + '.' + T.reduce((a, t) => a + t.N.length, 0);
    },
    seen = new Set(),
    G = new Map(),
    o = [];
  PKL.forEach((x) => (x.h || [ha(x.T)]).forEach((h) => seen.add(h)));
  let i = 0;
  for (const a of A) {
    if (i++ % 40 == 0) {
      say(`Beolvasás: ${i} / ${A.length + W.length}`);
      await wait();
    }
    try {
      const T = midiRead(await a.get());
      if (!T.length) continue;
      const C = T.map((t) => ({ name: t.name || '', N: t.N.slice(0, 700).map((z) => ({ t: z.t, m: z.m, v: z.v, c: z.c, l: z.l })) })),
        h = ha(C);
      if (seen.has(h)) continue;
      seen.add(h);
      const q = lbName(a.n, a.d),
        x = {
          n: a.n.slice(0, 90),
          d: a.d.split('/')[0].slice(0, 40) || a.p,
          p: a.p,
          T: C,
          b: q.b,
          ky: q.ky,
          mi: q.mi,
          ge: q.ge,
          ti: q.t.slice(0, 60),
          h: [h],
          pt: q.part,
        };
      if (C.length == 1 && q.part) {
        x.g = [q.part];
        C[0].name = { acc: 'CHORDS', mel: 'MELODY', bass: 'BASS' }[q.part];
        const k = a.p + '|' + q.st.toLowerCase();
        if (!G.has(k)) G.set(k, []);
        G.get(k).push(x);
      } else {
        const par = a.d.split('/').slice(-2, -1)[0] || '';
        if (q.ge == 'menet' || (q.ge == 'hit' && C.length == 1)) {
          const k = midiKind('', C[0].N);
          x.g = [k == 'gm' ? 'ritmus' : typeof k == 'number' ? 'mel' : q.ge == 'menet' ? 'acc' : k];
        } else x.g = pkKind(C, a.n + (C.length == 1 && /^\D*\d+\D*$/.test(a.n) ? ' ' + par : ''));
        if (!x.b)
          x.b =
            (a.n.replace(/(pattern|beat|fragment|beats)_?\d+/gi, '').match(/\d+/g) || []).map(Number).find((z) => z >= 60 && z <= 180) ||
            0;
        o.push(x);
      }
    } catch (e) {
      bad++;
    }
  }
  for (const L of G.values()) {
    const ac = L.filter((x) => x.pt == 'acc'),
      ba = L.filter((x) => x.pt == 'bass'),
      me = L.filter((x) => x.pt == 'mel'),
      n = Math.max(ac.length, me.length, ba.length);
    for (let j = 0; j < n; j++) {
      const P = [ac[j] || (me[j] && ac[0]), me[j] || (ac[j] && me[0] && !ac[1] && me[0]), ba[j] || ba[0]].filter(Boolean),
        b = P[0];
      if (P.length < 2) {
        o.push(b);
        continue;
      }
      o.push({
        ...b,
        ti: b.ti + (j ? ' ' + (j + 1) : ''),
        n: b.n.replace(/[\s_-]*(chords?|melo(dy)?|bass)\d?$/i, '') + (j ? ' ' + (j + 1) : ''),
        g: P.map((x) => x.pt),
        T: P.map((x) => x.T[0]),
        h: P.flatMap((x) => x.h),
      });
    }
  }
  for (const x of o) {
    delete x.pt;
    if (!x.g.length) x.g = ['mel'];
    if (x.ky == null && x.g.some((g) => /mel|acc|bass/.test(g)) && x.g[0] != 'ritmus') {
      const k = lbKey(x.T);
      if (k) Object.assign(x, k, { q: 1 });
    }
  }
  const w = [];
  for (const { f, x } of W) {
    if (i++ % 10 == 0) {
      say(`Beolvasás: ${i} / ${A.length + W.length}`);
      await wait();
    }
    try {
      w.push({
        n: x.n
          .split('/')
          .pop()
          .replace(/\.wav$/i, '')
          .slice(0, 40),
        d: x.n.split('/').slice(-2, -1)[0] || '',
        a: new Blob([await zipGet(f, x)], { type: 'audio/wav' }),
      });
    } catch (e) {
      bad++;
    }
  }
  if (!o.length && !w.length && !seen.size) throw Error('zip');
  const nk = { ritmus: 0, kick: 1, pergo: 2, cin: 3, taps: 4, bass: 5, mel: 6, acc: 7 },
    cx = (x) => (/From\d+| K\d|_K\d|_x_|Kick\d+$|Snare\d+$|Hat\d+$|Perc\d+$|Shekere\d+$|Clap\d+$/.test(x.n) ? 1 : 0);
  o.sort((a, b) => cx(a) - cx(b) || nk[a.g[0]] - nk[b.g[0]] || a.n.localeCompare(b.n, 'hu', { numeric: true }));
  PKL = [...PKL, ...o];
  if (w.length) PKW = w;
  pkN = o.length ? o[0].p : pkN;
  let ok = true,
    cl = false;
  try {
    say('Mentem…');
    cl = await pkSave(true);
  } catch (e) {
    ok = false;
  }
  return {
    cl,
    all,
    bad,
    ok,
    n: o.length,
    w: w.length,
    pair: o.filter((x) => x.T.length > 1 && x.g.includes('acc') && x.g.includes('mel')).length,
  };
}
/* szűrők, eredeti vagy a dalhoz igazított mód, lapozás */
let lbO = false,
  lbT = '',
  lbH = '',
  lbN = 150;
const LBT = [
  ['', 'Mind'],
  ['s', 'A dalom tempója'],
  ['0-89', '90 alatt'],
  ['90-114', '90 és 114 között'],
  ['115-134', '115 és 134 között'],
  ['135-999', '135 felett'],
];
const LBNN = ['C', 'Cisz', 'D', 'Esz', 'E', 'F', 'Fisz', 'G', 'Asz', 'A', 'B', 'H'];

/** lbOk: Átmegy-e a tétel a szűrőkön. */
const lbOk = (x) => {
  if (lbH && (x.ky == null || lbFit(x) < (lbH == '2' ? 7 : 6))) return false;
  if (lbT) {
    if (!x.b) return false;
    if (lbT == 's') return [1, 2, 0.5].some((k) => Math.abs(x.b * k - S.bpm) <= S.bpm * 0.07);
    const [a, z] = lbT.split('-').map(Number);
    return x.b >= a && x.b <= z;
  }
  return true;
};
/* a tétel eredeti hangnemének és tempójának átvétele */

/** lbOrig: A minta saját hangnemének és tempójának átvétele. */
function lbOrig(x) {
  if (x.gy) return;
  if (x.ky != null && x.g.some((g) => /mel|acc|bass/.test(g))) {
    S.key = x.ky;
    const M = sc().includes(4) && !sc().includes(3);
    if (x.mi == (M ? 1 : 0) || lbFit(x) < 7) chScale(x.mi ? 'minor' : 'major');
  }
  if (x.b) S.bpm = Math.max(60, Math.min(200, x.b));
}
/* saját gyári csomag: kézzel írt ritmusok, basszusok, dallamok és akkordmenetek. x erős, o halk, r két gyors, t három gyors ütés */
const GYM = {
  house: ['House', 124, 't9', 'gumi', [4, 7], [4, 1]],
  techno: ['Techno', 132, 'ind', 'roll', [8, 2], [8, 20]],
  minim: ['Minimal', 125, 'mini', 'roll', [8, 6], [8, 31]],
  dub: ['Dub techno', 120, 'deep', 'gumi', [3, 8], [8, 31]],
  melt: ['Melodikus techno', 124, 'mel', 'roll', [8, 3], [8, 21]],
  prog: ['Progresszív house', 123, 'deep', 'reese', [8, 8], [8, 17]],
  trance: ['Trance', 138, 't9', 'gumi', [2, 0], [5, 1]],
  trapn: ['Trap', 142, 't8', 'b808', [6, 1], [5, 3]],
  drill: ['Drill', 142, 't8', 'b808', [4, 0], [5, 2]],
  boom: ['Boom bap', 90, 'lf', 'gumi', [4, 1], [4, 2]],
  lofih: ['Lo-fi', 76, 'lf', 'gumi', [4, 0], [4, 8]],
  afrob: ['Afrobeat', 104, 'ak', 'gumi', [3, 3], [4, 1]],
  brk: ['Breakbeat', 134, 'br', 'reese', [8, 10], [8, 23]],
  jazz: ['Jazz', 118, 'br', 'gumi', [4, 0], [4, 8]],
  neo: ['Neo-soul', 80, 'lf', 'gumi', [4, 8], [4, 1]],
  regg: ['Reggaeton', 96, 't8', 'b808', [3, 1], [5, 7]],
};
