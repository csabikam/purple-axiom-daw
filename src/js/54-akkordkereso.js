/* akkord- és dallamkereső: 4 vagy 8 akkordot próbálgat a választott skálában; ami tetszik, rögzíthető, és az ötlet menthető */
const AKK = 'axiom-otletek';
let ak = { key: 0, scale: 'minor', n: 4, C: [], X: [], L: [], M: null, ML: false, col: false, auto: false, dr: true },
  akI = [],
  akP = null,
  akS0 = false;
try {
  akI = JSON.parse(localStorage.getItem(AKK)) || [];
} catch (e) {}
/* ugyanaz a kód a kereső hangnemével és akkordjaival fut, a dal nem változik */

/** inAK: Kód futtatása a kereső hangnemével és akkordjaival. */
const inAK = (fn) => {
  const o = S;
  S = {
    ...S,
    key: ak.key,
    scale: ak.scale,
    strict: true,
    bars: ak.n,
    chords: ak.C,
    cx: ak.X,
    notes: ak.M || [],
    nt: 'mel',
    oct: ak.ot || 0,
    rg: ak.rg || 2,
    lock: {},
    mood: 1,
  };
  try {
    return fn();
  } finally {
    S = o;
  }
};
/* új akkordok a nem rögzített helyekre: a jól folytatódó menetek közül választ, és nem ismétli a nemrég hallottakat */
let akSeen = [];

/** akGen: Új akkordok a nem rögzített helyekre. */
function akGen() {
  const n = ak.n,
    old = ak.C.join();
  inAK(() => {
    const N = NX(),
      D = [0, 1, 2, 3, 4, 5, 6].filter(okD),
      P = D.length > 2 ? D : [0, 1, 2, 3, 4, 5, 6],
      fr = Array.from({ length: n }, (_, i) => !ak.L[i]),
      A = [];
    for (let q = 0; q < 260; q++) {
      const C = Array.from({ length: n }, (_, i) => (fr[i] ? null : ak.C[i]));
      for (let i = 0; i < n; i++)
        if (C[i] == null) {
          if (n == 8 && i > 3 && i < 6 && q % 2 && C[i - 4] != null) C[i] = C[i - 4];
          else {
            const p = i ? C[i - 1] : null,
              c = p == null ? [0, 0, 0, 5, 3].filter((d) => P.includes(d)) : (N[p] || []).filter((d) => P.includes(d));
            C[i] = Math.random() < 0.15 || !c.length ? pick(P) : c[Math.min(c.length - 1, Math.floor(Math.random() ** 1.5 * c.length))];
          }
        }
      let v = Math.random() * 1.6 + Math.min(n == 4 ? 4 : 5, new Set(C).size) * 0.55;
      C.forEach((c, i) => {
        const z = C[(i + 1) % n];
        v += c == z ? -0.8 : (N[c] || []).includes(z) ? 0.5 : -0.35;
      });
      if (C[0] == 0) v += 0.3;
      if (C.join() == old) v -= 9;
      A.push([v, C]);
    }
    const U = new Map();
    for (const [v, C] of A.sort((a, b) => b[0] - a[0])) {
      const k = C.join();
      if (!U.has(k)) U.set(k, C);
    }
    let L = [...U].filter(([k]) => k != old && !akSeen.includes(k));
    if (L.length < 2) {
      akSeen = akSeen.slice(-1);
      L = [...U].filter(([k]) => k != old);
    }
    if (!L.length) L = [...U];
    const z = L[Math.floor(Math.random() ** 1.6 * Math.min(24, L.length))];
    ak.C = z[1];
    akSeen.push(z[0]);
    if (akSeen.length > 40) akSeen.shift();
    ak.X = ak.C.map((c, i) => (fr[i] ? (ak.col ? ok9(c, pick(['', '7', '7', '9', 'a2'])) : '') : ak.X[i] || ''));
  });
  akFit();
}
/* egyetlen akkord cseréje */

/** akOne: Egyetlen akkord cseréje. */
function akOne(i) {
  inAK(() => {
    const D = [0, 1, 2, 3, 4, 5, 6].filter(okD),
      P = D.length > 2 ? D : [0, 1, 2, 3, 4, 5, 6],
      N = NX(),
      p = ak.C[(i + ak.n - 1) % ak.n],
      c = (N[p] || []).filter((d) => P.includes(d) && d != ak.C[i]),
      z = c.length && Math.random() < 0.7 ? c : P.filter((d) => d != ak.C[i]);
    ak.C = ak.C.map((x, j) => (j == i ? pick(z) : x));
    ak.X = ak.C.map((x, j) => (j == i ? (ak.col ? ok9(x, pick(['', '7', '9', 'a2'])) : '') : ak.X[j] || ''));
  });
  akFit();
}
/* a meglévő dallam hangsúlyos hangjai az új akkordokhoz igazodnak; a rögzítetthez nem nyúl */

/** akFit: A dallam igazítása az új akkordokhoz. */
function akFit() {
  if (!ak.M || ak.ML) return;
  inAK(() => {
    ak.M = ak.M.filter((x) => x.s < (ak.lo || ak.n * 8)).map((x) =>
      x.s % 4 == 0 || x.l >= 3 ? { ...x, r: snap(x.r, (x.s >> 3) % ak.n) } : x,
    );
  });
}
/* hosszabb vagy tágabb dallam után vissza az alaphosszra */

/** akBase: Vissza az alaphosszra és két oktávra. */
const akBase = () => {
  ak.lo = 0;
  ak.rg = 2;
  ak.ot = 0;
};

/** akMel: Új dallam az akkordokra. */
function akMel() {
  akBase();
  inAK(() => {
    let b = null,
      bs = -1e9;
    for (let i = 0; i < 5; i++) {
      const N = clone(genFor('mel')).filter((x) => x.s < ak.n * 8);
      if (!N.length) continue;
      const v = mScore(N, ak.n * 8) + Math.random() * 0.8;
      if (v > bs) {
        bs = v;
        b = N;
      }
    }
    ak.M = b;
  });
  ak.ML = false;
}

/** akName: Egy ötlet akkordjainak neve. */
const akName = (x) => {
  const o = ak;
  ak = { ...ak, ...x };
  try {
    return inAK(() => ak.C.map((c, i) => cnameX(c, ak.X[i] || '')).join('  '));
  } finally {
    ak = o;
  }
};
/* saját lejátszó: akkord, basszushang, dallam és a dal dobja körben */

/** akStop: Az Akkordkereső leállítása. */
function akStop() {
  if (akP) {
    clearInterval(akP.t);
    try {
      akP.g.disconnect();
      akP.w.disconnect();
    } catch (e) {}
    akP = null;
  }
  if (fmRe) {
    ak = fmRe;
    fmRe = null;
  }
  document.querySelectorAll('#akg .now').forEach((x) => x.classList.remove('now'));
  akBtn();
}

/** akBtn: A PLAY gomb állapota. */
const akBtn = () => {
  const b = $('akp');
  if (b) {
    b.textContent = akP ? 'STOP' : 'PLAY';
    b.style.background = akP ? '#ff4a5a' : '#2bdc5c';
    b.style.color = '#000';
  }
  fmBtn();
};

/** akPlay: Az Akkordkereső lejátszója. */
function akPlay() {
  if (akP) return akStop();
  if (on) stop();
  audio();
  const g = ac.createGain();
  const cp = ac.createDynamicsCompressor(),
    pg = ac.createGain(),
    w = ac.createWaveShaper();
  cp.threshold.value = -9;
  cp.ratio.value = 12;
  cp.attack.value = 0.003;
  cp.release.value = 0.15;
  pg.gain.value = 0.25;
  w.curve = CEIL;
  g.gain.value = 0.6;
  g.connect(cp);
  cp.connect(pg);
  pg.connect(w);
  w.connect(ac.destination);
  akP = { g, w, i: 0, r: 0, nx: ac.currentTime + 0.08 };
  akP.t = setInterval(akTick, 25);
  akTick();
  akBtn();
}

/** akTick: Az Akkordkereső ütemezője. */
function akTick() {
  const p = akP;
  if (!p) return;
  if (p.nx < ac.currentTime - 0.3) p.nx = ac.currentTime + 0.05;
  while (akP && p.nx < ac.currentTime + 0.16) {
    const E = ak.lo || ak.n * 8;
    if (p.i >= E) {
      p.i = 0;
      p.r++;
      if (ak.auto && p.r % 2 == 0) {
        if (ak.L.slice(0, ak.n).filter(Boolean).length >= ak.n) {
          ak.auto = false;
          toast('Minden akkord rögzítve, nem váltok tovább.');
        } else akGen();
        setTimeout(akView, 0);
      }
    }
    const i = p.i,
      t = p.nx + (i % 2 ? (S.swing / 300) * st() : 0),
      b = (i >> 3) % ak.n,
      d = st();
    if (ak.dr && S.beat.some((z) => /[1-4]/.test(z)))
      for (let q = 0; q < 2; q++)
        S.beat.forEach((z, j) => {
          const v = z[(i % 8) * 2 + q];
          if (v > '0') hit(ac, p.g, t + (q * d) / 2, j, v == '2' ? 0.28 : 0.6);
        });
    inAK(() => {
      const A = S.uacc ? 'my:acc' : S.ainst,
        V = S.uacc || S.ainst == 'pad' ? 0.19 : 0.23;
      if (i % 8 == 0) {
        const v = voicL(b);
        v.slice(1).forEach((m) => tone(ac, p.g, m, t, d * 7.6, A, V, 1));
        tone(ac, p.g, v[0] > 47 ? v[0] - 12 : v[0], t, d * 7, 'bass', 0.42, 1);
        setTimeout(
          () => {
            if (akP == p) document.querySelectorAll('#akg .akc').forEach((x, j) => x.classList.toggle('now', j == b));
          },
          Math.max(0, (t - ac.currentTime) * 1e3),
        );
      }
      if (ak.M)
        for (const x of ak.M)
          if (x.s == i) {
            const q = ak.ins || instOf('mel');
            if (ak.sd) sdTone(p.g, midi(x.r), t, Math.min(x.l, E - i) * d * 0.95, ak.sd);
            else tone(ac, p.g, midi(x.r), t, Math.min(x.l, E - i) * d * 0.95, q == 'my' ? 'my:mel' : q, ak.ins ? 0.6 : 0.45, false);
          }
    });
    p.i++;
    p.nx += d;
  }
}
/* egy akkord meghallgatása */

/** akHear: Egy akkord meghallgatása. */
function akHear(i) {
  if (akP) return;
  audio();
  pv = pv || mkbus(ac, true);
  pv.set();
  inAK(() => {
    const v = voicL(i);
    v.slice(1).forEach((m) => tone(ac, pv.T.acc, m, ac.currentTime + 0.02, 1.1, S.uacc ? 'my:acc' : S.ainst, 0.2, 1));
  });
}

/** akView: Az Akkordkereső kirajzolása. */
function akView() {
  if ($('ak').hidden) return;
  $('akk1').value = ak.key;
  $('akk2').value = ak.scale;
  for (const b of document.querySelectorAll('[data-an]')) {
    const z = +b.dataset.an == ak.n;
    b.classList.toggle('on', z);
    b.setAttribute('aria-pressed', z);
  }
  const T = (id, z, a, b) => {
    const e = $(id);
    e.classList.toggle('on', !!z);
    e.setAttribute('aria-pressed', !!z);
    e.textContent = z ? a : b;
  };
  T('aka', ak.auto, 'Magától váltogat: be', 'Magától váltogat: ki');
  T('akx', ak.col, 'Színes akkordok: be', 'Színes akkordok: ki');
  T('akd', ak.dr, 'Dob alatta: be', 'Dob alatta: ki');
  T('akl', ak.ML, 'Dallam rögzítve', 'Dallam rögzítése');
  $('akl').disabled = !ak.M;
  $('akz').hidden = !ak.M;
  const nw = akP ? akP.i >> 3 : -1;
  $('akg').innerHTML = inAK(() =>
    ak.C.map(
      (c, i) =>
        `<div class="akc${ak.L[i] ? ' fx' : ''}${i == nw ? ' now' : ''}"><button data-ah="${i}" class="akn" aria-label="${cnameX(c, ak.X[i] || '')}, meghallgatás">${cnameX(c, ak.X[i] || '')}</button><button data-al="${i}" class="${ak.L[i] ? 'on' : ''}" aria-pressed="${!!ak.L[i]}">${ak.L[i] ? 'Rögzítve' : 'Rögzít'}</button><button data-ao="${i}"${ak.L[i] ? ' disabled' : ''}>Másik</button></div>`,
    ).join(''),
  );
  {
    const M = ak.M || [],
      E = ak.lo || ak.n * 8,
      R = inAK(() => rows() - 1);
    $('akm').innerHTML = M.length
      ? `<svg viewBox="0 0 ${E} 20" preserveAspectRatio="none" role="img" aria-label="A dallam">${Array.from({ length: E / 8 - 1 }, (_, i) => `<rect x="${(i + 1) * 8 - 0.03}" y="0" width=".06" height="20" opacity=".35"/>`).join('')}${M.map((x) => `<rect x="${x.s + 0.05}" y="${(18 - (x.r / R) * 16).toFixed(1)}" width="${Math.max(0.4, x.l - 0.1)}" height="1.8"/>`).join('')}</svg><i class="fmh"></i>`
      : '<p class="hlp" style="margin:0">Még nincs dallam az akkordok fölött.</p>';
  }
  $('aki').innerHTML = akI.length
    ? akI
        .map(
          (x) =>
            `<div class="lbi"><span>${x.st ? '★ ' : ''}${esc(x.nm || akName(x))}<small>${LBNN[x.key]} ${esc((SC[x.scale] || SC.minor)[0].toLowerCase())}, ${x.n} akkord${x.M ? ', dallammal' : ''}${x.ln > x.n ? `, ${x.ln} ütem` : ''}${x.st ? ', megragadt' : ''}</small></span><div class="lbb"><button data-ai="${x.id}">Elővesz</button><button data-im="${x.id}">MIDI</button><button data-ad="${x.id}" aria-label="Törlés">Törlés</button></div></div>`,
        )
        .join('')
    : '<p class="hlp" style="margin:0">Amit elmentesz, itt gyűlik, és a fiókodhoz is hozzákerül, ha a Claude-ban használod.</p>';
  akBtn();
}

/** akOpen: Az Akkordkereső megnyitása. */
function akOpen() {
  if (on) stop();
  if (!akS0) {
    akS0 = true;
    Object.assign(ak, { key: S.key, scale: SC[S.scale] ? S.scale : 'minor' });
    akGen();
  }
  $('ak').hidden = false;
  $('ak').scrollTop = 0;
  document.body.style.overflow = 'hidden';
  akView();
  $('akq').focus();
}

/** akClose: Az Akkordkereső bezárása. */
function akClose() {
  akStop();
  ak.auto = false;
  $('ak').hidden = true;
  document.body.style.overflow = '';
}
/* ötletek mentése és elővétele */

/** akKeep: Az ötletek megőrzése. */
function akKeep() {
  try {
    localStorage.setItem(AKK, JSON.stringify(akI));
  } catch (e) {}
  cldPut('otlet', akI).catch(() => {});
}

/** akAdd: Ötlet hozzáadása. */
function akAdd(x) {
  const h = (y) => JSON.stringify([y.key, y.scale, y.C, y.X, (y.M || []).map((z) => [z.s, z.r, z.l])]);
  if (akI.some((y) => h(y) == h(x))) {
    toast('Ez már megvan az ötleteid között.');
    return false;
  }
  akI = [{ ...x, id: nid() }, ...akI].slice(0, 300);
  akKeep();
  return true;
}

/** akNow: A mostani ötlet adatai. */
const akNow = () => ({
  key: ak.key,
  scale: ak.scale,
  n: ak.n,
  C: [...ak.C],
  X: [...ak.X],
  M: ak.M ? clone(ak.M) : null,
  ...(ak.lo ? { ln: ak.lo / 8 } : {}),
  ...(ak.sd ? { sd: ak.sd } : {}),
  ...(ak.rg > 2 ? { rg: ak.rg, ot: ak.ot } : {}),
});
/* a Dallam fülről: a mostani dallam az akkordjaival együtt ötletként */

/** akMelSave: A mostani dallam mentése ötletként. */
function akMelSave() {
  const N = S.notes && S.nt == 'mel' ? notesOf('mel') : notesOf('mel');
  if (!N.length) {
    toast('Még nincs mit elmenteni, a dallam üres.');
    return;
  }
  const n = S.bars > 4 ? 8 : 4,
    o = S.oct || 0,
    M = clone(N)
      .filter((x) => x.s < n * 8)
      .map((x) => ({ s: x.s, r: x.r, l: Math.min(x.l, n * 8 - x.s) }));
  if (
    akAdd({
      key: S.key,
      scale: S.scale,
      n,
      C: Array.from({ length: n }, (_, i) => S.chords[i % S.chords.length] || 0),
      X: Array.from({ length: n }, (_, i) => cxo(i % S.chords.length)),
      M,
    })
  )
    toast('Dallam elmentve. Az Akkordkereső Ötleteim listájában találod.');
}
/* 16 és 32 ütemes dallam a dalban: nyolcütemes szakaszok követik egymást, mindegyik a minta egy változatában */

/** akLong: 16 és 32 ütemes dallam elosztása a dalban. */
function akLong(M, ln) {
  const n = ln / 8,
    P = Array.from({ length: n }, (_, i) => M.filter((x) => x.s >= i * 64 && x.s < i * 64 + 64).map((x) => ({ ...x, s: x.s - i * 64 }))),
    V = {},
    o = [],
    H = /Drop|Refrén|Téma/,
    hi = S.parts.some((p) => H.test(p.name));
  let c = 0;
  const C = (S.clips || []).filter((k) => k.t == 'mel').sort((a, b) => a.s - b.s);
  for (const k of C) {
    const p = S.parts.find((x) => x.id == k.p);
    if (!p || p.slow || k.au || (hi && !H.test(p.name))) {
      o.push(k);
      continue;
    }
    for (let a = 0; a < k.l; a += 8) {
      const i = k.l - a < 4 ? 0 : c++ % n;
      let id = k.p;
      if (i) {
        const q = k.p + i;
        if (!V[q]) {
          const d = clone(PD(k.p));
          V[q] = 'p' + nid();
          S.parts.push({ id: V[q], name: p.name + ', ' + (i + 1) + '. rész', d });
          setN(V[q], 'mel', P[i]);
        }
        id = V[q];
      }
      o.push({ ...k, p: id, s: k.s + a, l: Math.min(8, k.l - a), o: 0 });
    }
  }
  if (S.clips) S.clips = [...S.clips.filter((k) => k.t != 'mel'), ...o];
}
/* az ötlet beírása a dalba: hangnem, akkordok, dallam */

/** akPut: Ötlet beírása a dalba. */
function akPut() {
  const n = ak.n,
    k = S.key;
  if (S.scale != ak.scale) chScale(ak.scale);
  S.key = ak.key;
  S.strict = true;
  const z = !!S.zero || !S.fo;
  const nb = Math.max(n, ak.M ? (ak.lo || 0) / 8 : 0);
  if (z && S.bars < nb) {
    const o = S.notes;
    S.chords = Array.from({ length: nb }, (_, i) => S.chords[i % S.chords.length]);
    S.notes = tile(o, S.bars, nb);
    S.bars = nb;
  }
  S.acc = true;
  delete S.gone.acc;
  for (const id of cGrp().map((q) => q[0].id)) {
    cPart = id;
    setChords((C, E) =>
      C.forEach((_, i) => {
        C[i] = ak.C[i % n];
        E[i] = ak.X[i % n] || '';
      }),
    );
  }
  if (ak.M && ak.M.length) {
    if (S.nt != 'mel') setNT('mel');
    S.rg = ak.rg || 2;
    S.oct = ak.ot || 0;
    S.mel = true;
    delete S.gone.mel;
    if (ak.sd) sdPut(ak.sd);
    const ln = Math.max(n, (ak.lo || 0) / 8),
      N = tile(clone(ak.M), ln, 8);
    if (!z && S.sec) {
      setMel(mGrp().map(() => clone(N)));
      if (ln > 8) akLong(ak.M, ln);
    } else
      for (const p of S.parts)
        if (p.id == S.pid || inPart(p.id, () => notesOf('mel').length)) {
          setN(p.id, 'mel', clone(N));
          const d = PD(p.id);
          if (ln > 8 && d.bars > 8 && S.nt == 'mel') d.notes = clone(ak.M).filter((x) => x.s < d.bars * 8);
        }
  }
  keyM = {};
}

/** akUse: Az ötlet a mostani dalba. */
function akUse() {
  push();
  if (S.zero) nuLoop();
  akPut();
  akClose();
  draw();
  const a = !S.zero && S.sec ? melAt() : null;
  play(a != null ? a : S.mode == 'song' ? curS() : 0);
  toast('Bekerült a dalodba. A Vissza gomb visszahozza az előzőt.');
}

/** akSong: Új dal az ötletből. */
function akSong() {
  ghKeep();
  const s0 = S.strict;
  genBest();
  pkGen();
  akPut();
  S.strict = s0;
  ghAdd();
  kmSet('gen');
  if (ak.M) mIdeas(true);
  ghKeep();
  ghSave();
  akClose();
  draw();
  ghView();
  const a = melAt();
  play(a != null ? a : 0);
  toast('Kész a dalod az akkordjaidból' + (ak.M ? ' és a dallamodból' : '') + '.');
}
$('akk1').innerHTML = LBNN.map((n, i) => `<option value="${i}">${n}</option>`).join('');
$('akk2').innerHTML = $('scale').innerHTML;
$('akk1').onchange = (e) => {
  ak.key = +e.target.value;
  akView();
};
$('akk2').onchange = (e) => {
  const R = inAK(() => rows());
  ak.scale = e.target.value;
  const z = inAK(() => rows());
  if (ak.M) ak.M.forEach((x) => (x.r = Math.min(z - 1, Math.round((x.r * (z - 1)) / (R - 1)))));
  inAK(() => {
    ak.C = ak.C.map((c) => (okD(c) ? c : 0));
  });
  akFit();
  akView();
};
$('ak').addEventListener('click', (e) => {
  const d = e.target.dataset;
  if (d.an) {
    const n = +d.an;
    if (n != ak.n) {
      if (ak.lo) {
        ak.M = ak.M && ak.M.filter((x) => x.s < 32).map((x) => ({ ...x, l: Math.min(x.l, 32 - x.s) }));
        ak.lo = 0;
      }
      const o = ak.n;
      ak.n = n;
      if (n == 8) {
        ak.C = [...ak.C, ...ak.C].slice(0, 8);
        ak.X = [...ak.X, ...ak.X].slice(0, 8);
        if (ak.M) ak.M = tile(ak.M, o, 8);
        const L = ak.L;
        ak.L = [...Array(4).fill(true), ...Array(4).fill(false)];
        akGen();
        ak.L = [...L.slice(0, 4), ...Array(4).fill(false)];
      } else {
        ak.C = ak.C.slice(0, 4);
        ak.X = ak.X.slice(0, 4);
        ak.L = ak.L.slice(0, 4);
        if (ak.M) ak.M = ak.M.filter((x) => x.s < 32).map((x) => ({ ...x, l: Math.min(x.l, 32 - x.s) }));
        if (akP && akP.i >= 32) akP.i = 0;
      }
      akView();
    }
  }
  if (d.ah) akHear(+d.ah);
  if (d.al) {
    ak.L[+d.al] = !ak.L[+d.al];
    akView();
  }
  if (d.ao) {
    akOne(+d.ao);
    akView();
    akHear(+d.ao);
  }
  if (d.ai) {
    const x = akI.find((y) => y.id == d.ai);
    if (x) {
      Object.assign(ak, {
        key: x.key,
        scale: SC[x.scale] ? x.scale : 'minor',
        n: x.n == 8 ? 8 : 4,
        C: [...x.C],
        X: [...x.X],
        M: x.M ? clone(x.M) : null,
        ML: !!x.M,
        L: x.C.map(() => true),
        auto: false,
        lo: x.ln > x.n ? x.ln * 8 : 0,
        rg: x.rg || 2,
        ot: x.ot || 0,
        ins: '',
        sd: x.sd || '',
      });
      if (akP) akP.i = 0;
      akView();
      if (!akP) akPlay();
      $('ak').scrollTop = 0;
    }
  }
  if (d.ad && sure(e.target)) {
    akI = akI.filter((y) => y.id != d.ad);
    akKeep();
    akView();
  }
});
$('akp').onclick = akPlay;
$('akq').onclick = akClose;
$('akn').onclick = () => {
  if (ak.L.slice(0, ak.n).filter(Boolean).length >= ak.n) {
    toast('Minden akkord rögzítve. Oldj fel egyet, hogy legyen mit cserélni.');
    return;
  }
  akGen();
  if (akP) akP.i = 0;
  akView();
  if (!akP) akPlay();
};
$('aka').onclick = () => {
  ak.auto = !ak.auto;
  akView();
  if (ak.auto && !akP) akPlay();
};
$('akx').onclick = () => {
  ak.col = !ak.col;
  inAK(() => {
    ak.X = ak.C.map((c, i) => (ak.L[i] ? ak.X[i] || '' : ak.col ? ok9(c, pick(['7', '7', '9', 'a2'])) : ''));
  });
  akView();
};
$('akd').onclick = () => {
  ak.dr = !ak.dr;
  akView();
};
$('akh').onclick = () => {
  if (ak.ML) {
    toast('A dallam rögzítve van. Oldd fel, ha újat kérsz.');
    return;
  }
  akMel();
  akView();
  if (!akP) akPlay();
};
$('akl').onclick = () => {
  ak.ML = !ak.ML;
  akView();
};
$('akz').onclick = () => {
  ak.M = null;
  ak.ML = false;
  akBase();
  akView();
};
$('aks').onclick = () => {
  if (akAdd(akNow())) {
    akView();
    toast(ak.M ? 'Elmentve: akkordok és dallam.' : 'Elmentve: akkordok.');
  }
};
$('aku').onclick = akUse;
$('akv').onclick = akSong;
$('ak').addEventListener('keydown', (e) => {
  if (e.key == 'Escape') akClose();
  e.stopPropagation();
});
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-ak]')) akOpen();
  if (e.target.closest('[data-ams]')) akMelSave();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && akP) akStop();
});
