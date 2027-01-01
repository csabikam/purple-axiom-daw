/* egyszerű vagy teljes nézet */

/** simp: Egyszerű vagy teljes nézet. */
const simp = (z) => {
  document.body.classList.toggle('simple', z);
  document.querySelectorAll('[data-vw]').forEach((b) => {
    const o = (b.dataset.vw == '1') == z;
    b.classList.toggle('on', o);
    b.setAttribute('aria-pressed', o);
  });
  if (z && /dallam|dobok|basszus|szinti/.test(location.hash)) go('kezdes');
};
{
  let z = false;
  try {
    const L = localStorage;
    if (L.getItem('axiom-nezet') == null && !L.getItem('dallam1') && !L.getItem('axiom-dalok')) {
      L.setItem('axiom-nezet', '1');
      if (L.getItem('axiom-zongora') == null) pnSet(false);
    }
    z = L.getItem('axiom-nezet') == '1';
  } catch (e) {}
  simp(z);
}
$('vwm').onclick = (e) => {
  const v = e.target.dataset.vw;
  if (v == null) return;
  simp(v == '1');
  try {
    localStorage.setItem('axiom-nezet', v);
  } catch (x) {}
};
/* ízlés: a jó és rossz dalok jegyeiből tanul. Értékelés után több dalt készít a háttérben, és az ízléshez legközelebbit tartja meg */
let TS = {};
try {
  TS = JSON.parse(localStorage.getItem('axiom-izles')) || {};
} catch (e) {}

/** sndK: Egy sáv hangjának kulcsa az ízlésmodellhez. */
const sndK = (t) => (t == S.et ? S.sn : S.sns[t]),
  /** feats: A dal jegyei, amelyekből az ízlésmodell tanul. */
  feats = () => {
    const A = (S.xt.find((x) => x.role == 'arp') || {}).id,
      m = curMel()[0] || [],
      d = m.length / 8;
    return [
      's:' + S.style,
      'c:' + (S.chr || '-'),
      'm:' + sndK('mel'),
      'a:' + sndK('acc'),
      'b:' + S.bg.ch,
      'k:' + S.kit,
      'r:' + (A ? sndK(A) : '-'),
      'h:' + S.chords.slice(0, 4).join(''),
      'x:' + ((S.cx || []).some(Boolean) ? 1 : 0),
      'g:' + SC[S.scale][0],
      'd:' + (d < 2.5 ? 'l' : d < 4.5 ? 'm' : 'h'),
      'p:' + (S.swing > 10 ? 1 : 0),
    ];
  };

/** taste: Mennyire illik a dal az eddigi értékelésekhez. */
const taste = () => {
  const R = Object.values(TS);
  if (!R.length) return 0;
  let v = 0;
  for (const f of feats()) {
    let u = 0,
      d = 0;
    for (const r of R) if (r.f.includes(f)) r.v > 0 ? u++ : d++;
    v += Math.max(-1.2, Math.min(1.2, Math.log((u + 0.7) / (d + 0.7))));
  }
  return v;
};

/** genBest: Értékelések után több dalt készít, és a legjobban illőt tartja meg. */
function genBest() {
  const n = Object.keys(TS).length ? 6 : 1;
  if (n == 1) return genKeep();
  const o = S;
  let b = null,
    bs = -1e9;
  for (let i = 0; i < n; i++) {
    S = clone(o);
    genKeep();
    const v = taste() + Math.random() * 1.2;
    if (v > bs) {
      bs = v;
      b = S;
    }
  }
  S = b;
  brush = S.pid;
  keyM = {};
}

/** tsPut: Az ízlésadatok mentése. */
const tsPut = async () => {
  try {
    localStorage.setItem('axiom-izles', JSON.stringify(TS));
  } catch (e) {}
  if (db && col)
    try {
      await put('izles', { k: 'rate', name: 'Ízlés', t: Date.now(), json: JSON.stringify(TS) });
    } catch (e) {}
};

/** rate: A dal értékelése: jó vagy nem jó. */
function rate(v) {
  const id = S.gid;
  if (!id) return;
  if (TS[id] && TS[id].v == v) delete TS[id];
  else TS[id] = { v, f: feats(), n: S.bpm, t: Date.now() };
  const K = Object.keys(TS);
  if (K.length > 150) delete TS[K.sort((a, b) => TS[a].t - TS[b].t)[0]];
  const c = GH.find((x) => x.id == id);
  if (c && v > 0 && TS[id] && !c.st) {
    c.st = 1;
    ghKeep();
    ghSave();
    ghView();
  }
  tsPut();
  tstView();
}
$('rup').onclick = () => rate(1);
$('rdn').onclick = () => rate(-1);
/* négy dallamötlet */

/** miK: A mostani dallam kulcsa az összehasonlításhoz. */
const miK = () => JSON.stringify(curMel().map((N) => N.map((x) => [x.s, x.r, x.l])));

/** mIdeas: Négy különböző dallamötlet készítése. */
function mIdeas(keep) {
  const L = keep ? [curMel()] : [],
    ids = mGrp().map((g) => (g.find((x) => !mTwin(x)) || g[0]).id),
    sg = (I) => I[0].map((x) => x.s).join(),
    seen = new Set(L.map(sg));
  for (let q = 0; L.length < 4 && q < 24; q++) {
    const I = ids.map((i) => newMel(i, 4));
    if (q < 16 && seen.has(sg(I))) continue;
    seen.add(sg(I));
    L.push(I);
  }
  S.mi = { g: S.gid, L };
}

/** miSvg: Kis rajz egy dallamötletről. */
const miSvg = (N) => {
  const R = N.map((x) => x.r),
    a = Math.min(...R),
    h = Math.max(6, Math.max(...R) - a);
  return `<svg viewBox="0 0 64 20" preserveAspectRatio="none" aria-hidden="true">${N.map((x) => `<rect x="${x.s}" y="${(17 - ((x.r - a) / h) * 16).toFixed(1)}" width="${Math.max(0.8, x.l - 0.3)}" height="2.2" fill="currentColor"/>`).join('')}</svg>`;
};

/** tstView: Az értékelés és a dallamötletek megjelenítése. */
function tstView() {
  const ok = !!(S.sec && S.gid && S.fo);
  $('tst').hidden = $('mid2').hidden = !ok;
  if (!ok) return;
  const r = TS[S.gid],
    V = Object.values(TS),
    u = V.filter((x) => x.v > 0).length;
  for (const [i, v] of [
    ['rup', 1],
    ['rdn', -1],
  ]) {
    const z = !!(r && r.v == v);
    $(i).classList.toggle('on', z);
    $(i).setAttribute('aria-pressed', z);
  }
  $('rmsg').textContent = V.length
    ? `Eddig ${u} jó és ${V.length - u} rossz. ${V.length < 6 ? 'Hat értékelés után kezd igazán hasznos lenni.' : 'Az új dalok ehhez igazodnak.'}`
    : 'Jelöld meg a dalokat, és az újak az ízlésedhez igazodnak.';
  const L = S.mi && S.mi.g == S.gid ? S.mi.L : null,
    k = L && miK();
  $('mids').innerHTML = L
    ? L.map((I, i) => {
        const z = JSON.stringify(I.map((N) => N.map((x) => [x.s, x.r, x.l]))) == k;
        return `<button data-mi="${i}" class="${z ? 'on' : ''}" aria-pressed="${z}">${'ABCD'[i]}${z ? ', ez szól' : ''}${miSvg(I[0])}</button>`;
      }).join('')
    : '';
  $('mnew').textContent = L ? 'Négy új ötlet' : 'Mutass négy ötletet';
}

/** melAt: Honnan induljon a dal, hogy hallani lehessen a dallamot. */
const melAt = () => {
  const G = on ? pos / 8 : cur0,
    h = S.clips.some((k) => k.t == 'mel' && G >= k.s && G < k.s + k.l - 1);
  return h && on ? null : (S.sec.find((x) => /^(Drop|Refrén|Téma)$/.test(x.n)) || S.sec[0]).s;
};

/** miPlay: A választott dallamötlet lejátszása. */
function miPlay() {
  keyM = {};
  if (bus && bus.cov) bus.cut();
  S.mel = true;
  draw();
  const a = melAt();
  if (a != null) play(a);
}
$('mids').onclick = (e) => {
  const b = e.target.closest('[data-mi]');
  if (!b) return;
  push(Object.keys(S));
  setMel(S.mi.L[+b.dataset.mi]);
  miPlay();
};
$('mnew').onclick = () => {
  push(Object.keys(S));
  const f = S.mi && S.mi.g == S.gid;
  mIdeas(!f);
  if (f) setMel(S.mi.L[0]);
  miPlay();
};
$('GEN').onclick = () => {
  const b = $('GEN');
  ghKeep();
  genBest();
  pkGen();
  ghAdd();
  kmSet('gen');
  mIdeas(true);
  ghKeep();
  ghSave();
  draw();
  ghView();
  vG = 0;
  b.textContent = 'ÚJ DAL GENERÁLÁSA';
  play();
};
const TNK = 'axiom-tanult';
let TNL = [];
try {
  TNL = JSON.parse(localStorage.getItem(TNK)) || [];
} catch (e) {}
TNL.forEach((c) => (CHR[c.id] = c));

/** chList: A Karakter lista feltöltése, a tanultakkal együtt. */
function chList(v) {
  const o = (L) =>
      L.map(([k, c]) => `<option value="${k}">${String(c.n).replace(/[&<>"]/g, (z) => '&#' + z.charCodeAt(0) + ';')}</option>`).join(''),
    E = Object.entries(CHR),
    M = E.filter(([k]) => k.slice(0, 3) == 'my_');
  $('gch').innerHTML =
    '<option value="">Nincs, a műfaj dönt</option>' +
    (M.length ? '<optgroup label="Saját dalokból tanult">' + o(M) + '</optgroup>' : '') +
    '<optgroup label="Kész karakterek">' +
    o(E.filter(([k]) => k.slice(0, 3) != 'my_')) +
    '</optgroup>';
  $('gch').value = v || '';
}
chList();
/** chV: A kiválasztott karakter leírása. */
const chV = () => {
  const C = CHR[$('gch').value];
  $('gchh').textContent = C ? `${C.h} ${C.bpm} BPM, ${String(C.l).replace('-', '−').replace('.', ',')} LUFS.` : '';
  $('ggn').disabled = !!C;
};
$('gch').onchange = chV;
chV();
$('ggn').innerHTML =
  '<optgroup label="Saját stílusom">' +
  [['sajat', 'Vegyesen'], ...GN.sajat[1].map((k) => ['sajat.' + k, ST[k][0]])]
    .map(([v, n]) => `<option value="${v}">${v == 'sajat' ? 'Saját stílusom' : n}</option>`)
    .join('') +
  '</optgroup><optgroup label="Műfajok">' +
  Object.entries(GN)
    .filter(([k]) => k != 'mas' && k != 'sajat' && k != 'hip')
    .map(([k, v]) => `<option value="${k}">${v[0]}</option>`)
    .join('') +
  '</optgroup><optgroup label="Trap, hiphop, jazz, latin">' +
  [['hip', 'Vegyesen ezekből'], ...GN.hip[1].map((k) => ['hip.' + k, ST[k][0]])]
    .map(([v, n]) => `<option value="${v}">${n}</option>`)
    .join('') +
  '</optgroup>';
$('ggn').value = 'sajat.sj5';
$('qzs').onchange = (e) => {
  S.qz = e.target.value;
  keep();
};
$('glen').onchange = (e) => {
  S.glen = e.target.value;
  keep();
};
/* sávlista: minden gomb az egész dalra hat */

/** setAll: Ugyanazok a hangok minden részbe. */
const setAll = (t, N) => S.parts.forEach((p) => setN(p.id, t, N)),
  /** eachP: Művelet minden részen. */
  eachP = (fn) => S.parts.forEach((p) => fn(PD(p.id)));

/** redo1: Egyetlen sáv újraírása az egész dalban. */
function redo1(t) {
  if (vocOf(t)) return vocEd(t);
  if (layOf(t)) {
    toast('Ezt te játszottad fel. Újat a Jam ablakban vehetsz fel.');
    return;
  }
  if (isPc(t)) {
    percAll();
    S[t] = true;
    delete S.gone[t];
    return;
  }
  if (t == 'drum') {
    const D = drums5();
    S.kit = D[0].kit;
    D.forEach((x) => (x.kit = S.kit));
    eachP((d) => {
      const old = (d.beat || []).map((x) => /1/.test(x)),
        v = D[d.di >= 0 ? d.di : 0].b;
      d.dv = clone(D);
      d.kit = S.kit;
      d.beat = v.map((x, i) => (old[i] || old.filter(Boolean).length >= 4 ? x : '0'.repeat(16)));
    });
    const z = S.lz,
      ca = S.ca;
    ghostAll();
    S.lz = z;
    S.ca = ca;
  } else if (t == 'bass') {
    if (!S.bg.on && !S.ubass) {
      const c = pick(Object.keys(BC));
      S.bg = { on: true, ch: c, rate: '1/8', p: { ...BC[c][1] } };
    }
    const b = kickFit(bpat(pick([0, 1, 1, 2, 3, 5])), S.dv && S.dv[0] ? S.dv[0].b : S.beat);
    eachP((d) => (d.bs = clone(b)));
    if (!S.bg.on) S.bg.on = true;
  } else if (t == 'acc') {
    const P = (ST[S.style] || ST.techno)[2],
      now = PD(S.pid).chords.slice(0, 4).join(),
      c = P.filter((x) => x.join() != now),
      n = pick(c.length ? c : P),
      ap = pick(['80000000', '40004000', '01001001', '00100000', '20202020']);
    eachP((d) => {
      d.chords = Array.from({ length: d.bars }, (_, i) => n[i % 4]);
      d.ap = ap;
    });
    slowCh();
    eachP((d) => {
      const o = S;
      S = { ...S, ...d };
      const fixN = (a) =>
        a.forEach((x) => {
          if (x.s % 8 == 0 && x.s < S.bars * 8) x.r = snap(x.r, x.s >> 3);
        });
      fixN(d.notes);
      Object.values(d.xn || {}).forEach(fixN);
      S = o;
    });
  } else {
    setAll(t, phrase(t));
    slowSet(t);
  }
  S[t] = true;
  delete S.gone[t];
}

/** snd1: Másik hangszín egy sávra. */
function snd1(t) {
  if (vocOf(t)) return vocEd(t);
  if ((layOf(t) || {}).k == 'drum') {
    toast('Ez a réteg a dobkészlettel szól. Cseréld a Dob sáv hangját.');
    return;
  }
  if (isPc(t)) {
    S.pk = ((S.pk || 0) + 1) % PKN.length;
    return;
  }
  if (t == 'drum') {
    const K = Object.keys(KN).filter((x) => x != S.kit),
      k = pick(K);
    eachP((d) => {
      d.kit = k;
      (d.dv || []).forEach((x) => (x.kit = k));
    });
    return;
  }
  if (t == 'bass') {
    const c = pick(Object.keys(BC).filter((x) => x != S.bg.ch || !S.bg.on));
    S.bg = { on: true, ch: c, rate: pick(['1/4', '1/8', '1/8T']), p: { ...BC[c][1] } };
    return;
  }
  const role = (S.xt.find((x) => x.id == t) || {}).role;
  if (rnd(2)) {
    putS(t, [8, t == 'acc' || role == 'ctr' ? 17 + rnd(8) : rnd(17)]);
    if (t == 'mel') S.inst = 'my';
    else if (t == 'acc') S.uacc = true;
    else S.xi[t] = 'my';
    return;
  }
  const c = pick(t == 'acc' ? [4, 5, 5] : role == 'arp' ? [3, 3, 6] : role == 'ctr' ? [2, 5, 7] : [2, 3, 3, 4, 6]);
  putS(t, [c, rnd(16)]);
  if (t == 'mel') S.inst = 'my';
  else if (t == 'acc') S.uacc = true;
  else S.xi[t] = 'my';
}
