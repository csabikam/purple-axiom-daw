/* keverés-ellenőrző: a dal legerősebb négy ütemét sávonként kiszámolja, megméri, és összeveti a jól szóló arányokkal */

/** mxBands: Egy sáv ereje hangtartományonként. */
const mxBands = (L, R, sr) => {
  const n = L.length,
    m = new Float32Array(n),
    d = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    m[i] = (L[i] + R[i]) / 2;
    d[i] = (L[i] - R[i]) / 2;
  }
  const E = (x) => {
      let s = 0;
      for (const v of x) s += v * v;
      return 10 * Math.log10(s / n + 1e-12);
    },
    F = (...f) => {
      const x = m.slice();
      for (const [t, h] of f) bq(x, t, h, 0, sr);
      return E(x);
    },
    dl = d.slice();
  bq(dl, 'lp', 130, 0, sr);
  bq(dl, 'lp', 130, 0, sr);
  return {
    lo: F(['lp', 120], ['lp', 120]),
    lm: F(['hp', 120], ['lp', 400]),
    mi: F(['hp', 400], ['lp', 2000]),
    pr: F(['hp', 1200], ['lp', 4500]),
    hi: F(['hp', 5000], ['lp', 14000]),
    mid: E(m),
    side: E(d),
    slo: E(dl),
  };
};

/** mxRender: Néhány ütem kiszámolása a kért sávokkal. */
async function mxRender(CL, a, len, stem) {
  const sr = 44100,
    O = window.OfflineAudioContext || window.webkitOfflineAudioContext,
    c = new O(2, Math.ceil((len * st() + 0.4) * sr), sr);
  c.useL = 1;
  c.clean = 1;
  c.stem = stem;
  const b = mkbus(c),
    song = S.mode == 'song' && clipsNow().length;
  for (let G = a; G < a + len; G++) {
    const t = (G - a) * st() + 0.02;
    menv(b, G, t, song);
    for (const k of CL) clipStep(c, b, k, G, t);
  }
  const d = await c.startRendering();
  return [d.getChannelData(0), d.getChannelData(1), sr];
}

/** mxRun: A keverés mérése sávonként. */
async function mxRun(say) {
  const song = S.mode == 'song' && clipsNow().length,
    all = clone(plOf(S.mode)),
    n = lenOf(S.mode);
  let a = 0,
    nm = 'a loopban';
  if (song && S.sec) {
    const P = S.sec.filter((x) => /^(Drop|Refrén|Téma)/.test(x.n)),
      x = (
        P.length
          ? P
          : [...S.sec].sort(
              (p, q) => all.filter((k) => k.s <= q.s && k.s + k.l > q.s).length - all.filter((k) => k.s <= p.s && k.s + k.l > p.s).length,
            )
      ).slice(-1)[0];
    a = x.s * 8 + (x.l >= 16 ? Math.min(64, (x.l - 8) * 8) : 0);
    nm = 'itt: ' + x.n;
  }
  const len = Math.min(32, n - a),
    CL = all.filter((k) => k.s * 8 < a + len && k.s * 8 + k.l * 8 > a),
    T = TR.map((t) => t[0]).filter((t) => hear(t) && CL.some((k) => k.t == t));
  const W = wantL(S.mode, a).filter((k) => T.includes(k.t) && CL.some((c) => c.t == k.t && c.p == k.p));
  for (const k of W) {
    while (busy) await new Promise((z) => setTimeout(z, 60));
    await makeLoop(k);
  }
  const o = { nm, T: {}, n: T.length };
  let i = 0,
    nx = 0;
  const one = async (t) => {
      const [L, R, sr] = await mxRender(
          CL.filter((k) => k.t == t),
          a,
          len,
          1,
        ),
        l = lufs(L, R, sr);
      await wait();
      if (isFinite(l) && l > -69) o.T[t] = { l, ...mxBands(L, R, sr) };
      else o.T[t] = { l: -70, lo: -99, lm: -99, mi: -99, pr: -99, hi: -99, mid: -99, side: -99, slo: -99 };
      await wait();
      say(`Mérem: ${++i} / ${T.length + 1}`);
    },
    go1 = async () => {
      while (nx < T.length) await one(T[nx++]);
    };
  say('Mérem…');
  await Promise.all([go1(), go1(), go1()]);
  o.T = Object.fromEntries(T.map((t) => [t, o.T[t]]));
  o.n = T.filter((t) => o.T[t].l > -69).length;
  const [L, R, sr] = await mxRender(CL, a, len, 0);
  let pk = 0;
  for (const x of [L, R]) for (const v of x) pk = Math.max(pk, Math.abs(v));
  o.mix = { l: lufs(L, R, sr), pk: 20 * Math.log10(pk + 1e-9), ...mxBands(L, R, sr) };
  await wait();
  return o;
}
/* sávonként: legalább, legfeljebb és célérték a teljes keveréshez képest, decibelben */
const MXR = {
  mel: [-16, -2.5, -8.5],
  arp: [-31, -9.5, -16],
  ctr: [-24, -6, -14],
  par: [-24, -6, -14],
  riff: [-20, -4, -11],
  own: [-24, -3, -11],
  perc: [-21, -7, -13],
  acc: [-20, -6, -12],
  bass: [-14.5, -2.5, -7],
  drum: [-8, 1, -3],
};

/** mxVol: Sáv hangerejének állítása decibelben. */
const mxVol = (t, db) => {
    S.mix[t] = Math.round(Math.max(4, Math.min(100, S.mix[t] * 10 ** (db / 32))));
  },
  /** mxOn: Effekt állítása egy sávon, ha nincs, felteszi. */
  mxOn = (t, ty, fn) => {
    S.fxc = clone(S.fxc);
    fxP(t, ty, fn, {});
  };
/* a mérésből teendők: [cím, magyarázat, javítás] */

/** mxTips: A mérésből teendők és javításuk. */
function mxTips(o) {
  const B = [],
    G = [],
    M = o.mix,
    nmT = (t) => plain(trn(t)),
    role = (t) => (S.xt.find((x) => x.id == t) || { role: t }).role,
    ds = (v) => String(Math.abs(Math.round(v))),
    D = o.T.drum,
    Bs = o.T.bass,
    ref = 10 * Math.log10(Object.values(o.T).reduce((a, x) => a + 10 ** (x.l / 10), 1e-12));
  let lv = 0;
  if (o.n < 2) return { B, G, few: 1 };
  for (const t in o.T) {
    const x = o.T[t],
      r = MXR[role(t)] || MXR.own,
      d = x.l - ref;
    if (x.l <= -69) continue;
    if (d < r[0]) {
      lv++;
      const up = Math.min(16, r[2] - d),
        full = S.mix[t] >= 97;
      B.push([
        nmT(t) + ': túl halk',
        full ? 'Alig hallatszik, pedig a csúszkája már fent van. A többi sávot kell lejjebb venni.' : 'Alig hallatszik a többi mellett.',
        () => {
          if (full)
            for (const q in o.T) {
              if (q != t) mxVol(q, -3);
            }
          else mxVol(t, up);
        },
        3 + (r[0] - d) / 3,
      ]);
    } else if (d > r[1]) {
      lv++;
      B.push([
        nmT(t) + ': túl hangos',
        'Elnyomja a többi hangszert.',
        () => mxVol(t, Math.max(-10, (r[2] - d) * 0.75)),
        3 + (d - r[1]) / 3,
      ]);
    }
  }
  if (!lv) G.push('A sávok hangereje arányos');
  if (D && Bs && Bs.l > -69 && D.lo > -60 && Bs.lo - D.lo > 1.5 && S.style != 'jazz')
    B.push([
      'A basszus elnyomja a lábdobot',
      'A mélyben a basszus az erősebb, ettől nincs ütése a dalnak.',
      () => {
        mxVol('bass', -Math.min(6, Bs.lo - D.lo + 2));
        S.sc = Math.max(S.sc, 45);
      },
      4,
    ]);
  else if (D && Bs) G.push('A lábdob és a basszus megfér egymással');
  const low = Math.max(D ? D.lo : -99, Bs ? Bs.lo : -99);
  for (const t in o.T)
    if (t != 'drum' && t != 'bass' && role(t) != 'perc' && low > -60 && o.T[t].lo - low > -9)
      B.push([
        nmT(t) + ': fölösleges mély',
        'A basszus helyén is szól, ettől zavaros a mély.',
        () => mxOn(t, 'eq', (p) => (p.lc = Math.max(p.lc || 0, 44))),
        2.5,
      ]);
  if (o.T.mel && o.T.mel.l > -69) {
    const O = Object.keys(o.T).filter((t) => !/^(mel|drum|bass)$/.test(t) && role(t) != 'perc'),
      s = 10 * Math.log10(O.reduce((a, t) => a + 10 ** (o.T[t].pr / 10), 1e-12)),
      d = o.T.mel.pr - s;
    if (O.length && s > -80 && d < -7.5) {
      const w = O.sort((a, b) => o.T[b].pr - o.T[a].pr)[0];
      B.push([
        'A dallam elvész',
        `Ugyanott szól erősen: ${nmT(w)}.`,
        () => {
          mxOn(w, 'eq', (p) => {
            p.mf = 66;
            p.mid = Math.max(-9, (p.mid || 0) - 3);
          });
          mxVol(w, -1.5);
          mxVol('mel', 2);
        },
        3.5,
      ]);
    } else if (O.length) G.push('A dallam jól kiemelkedik');
  }
  const lo = M.lo - M.lm,
    mi = M.mi - M.lm,
    hi = M.hi - M.lm,
    w = M.side - M.mid,
    meq = (k, v) => mxOn('master', 'eq', (p) => (p[k] = Math.max(-8, Math.min(8, Math.round(((p[k] || 0) + v) * 2) / 2))));
  let tn = 0;
  const add = (...x) => {
    tn++;
    B.push(x);
  };
  const lh = lo - mi,
    tun = Object.keys(o.T).some((t) => t != 'drum' && t != 'bass' && role(t) != 'perc' && o.T[t].l > -69),
    hv = lo > 11.5 || (tun && lh > 18);
  if (hv)
    add(
      'Túl sok a mély',
      'Kis hangszórón búgni fog, és a többi hang eltűnik mögötte.',
      () => meq('lo', -Math.min(6, Math.max(1, (lo - 8.5) * 0.8, (lh - 13) * 0.8))),
      3,
    );
  if (lo < 0.5 && low > -60)
    add('Kevés a mély', 'Vékonynak hat, klubban nem fog szólni.', () => meq('lo', Math.min(5, (3.5 - lo) * 0.7)), 3);
  if (hi > -5) add('Túl éles', 'Sok a magas, hosszan hallgatva fárasztó.', () => meq('hi', -Math.min(6, (hi + 8.5) * 0.8)), 2.8);
  if (!hv && hi < -19.5) add('Tompa', 'Hiányoznak a magasak, a cinek és a levegő.', () => meq('hi', Math.min(6, (-15 - hi) * 0.8)), 2.4);
  if (!hv && tun && mi < -9)
    add('Üres a közepe', 'Telefonon halk lesz, mert ott főleg a közép szól.', () => meq('mid', Math.min(4, (-6 - mi) * 0.7)), 2.6);
  if (mi > 4) add('Tolakodó a közepe', 'Dobozos, orrhangú hatást kelt.', () => meq('mid', -Math.min(4, (mi - 1) * 0.7)), 2.3);
  if (!tn) G.push('A mély, a közép és a magas egyensúlyban van');
  if (w > -3.5)
    B.push([
      'Túl széles',
      'Egyetlen hangszóróból, például telefonról sok minden eltűnne belőle.',
      () => {
        const W = Object.keys(o.T).sort((a, b) => o.T[b].side - o.T[a].side)[0];
        mxOn(W, 'wid', (p) => (p.w = Math.min(p.w == null ? 100 : p.w, 80)));
        mxVol(W, -1);
      },
      2.7,
    ]);
  else if (w < -23 && o.n > 2)
    B.push([
      'Keskeny',
      'Minden középről szól, fülhallgatóban szűknek hat.',
      () => {
        const W = o.T.acc && o.T.acc.l > -69 ? 'acc' : Object.keys(o.T).find((t) => /^x/.test(t) && role(t) != 'perc') || 'mel';
        mxOn(W, 'wid', (p) => (p.w = 165));
      },
      1.8,
    ]);
  else G.push('Jó a tere, egy hangszóróból is megmarad');
  if (M.slo - M.lo > -13)
    B.push([
      'Szétfolyik a mély',
      'A mély hangok legyenek középen, ott a legerősebbek.',
      () => {
        const W = Object.keys(o.T).sort((a, b) => o.T[b].slo - o.T[a].slo)[0];
        mxOn(W, W == 'bass' ? 'wid' : 'eq', (p) => {
          if (W == 'bass') p.w = 0;
          else p.lc = Math.max(p.lc || 0, 44);
        });
      },
      2.9,
    ]);
  if (M.pk > 5.5)
    B.push([
      'Túlvezérelt',
      'A mesterfokozat túl erős jelet kap, ettől torzulhat.',
      () => (S.master = Math.round(Math.max(30, S.master * 10 ** (-(M.pk - 1) / 32)))),
      3.2,
    ]);
  B.sort((a, b) => b[3] - a[3]);
  return { B, G };
}
