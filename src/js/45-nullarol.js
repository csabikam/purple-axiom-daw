/* dal a nulláról: üres loop, amelyet lépésenként tölt meg, a végén dal készül belőle */
/* a Kezdés lap három munkamódja; váltáskor a zene nem változik */
let kmM = 'gen',
  kmZ = false,
  nuD = null;
try {
  nuD = JSON.parse(localStorage.getItem('axiom-nullarol'));
} catch (e) {}

/** kmSet: Váltás a Kezdés lap három munkamódja között. */
function kmSet(m) {
  kmM = m;
  for (const b of document.querySelectorAll('[data-kezd]')) {
    const z = b.dataset.kezd == m;
    b.classList.toggle('on', z);
    b.setAttribute('aria-pressed', z);
    $('kp_' + b.dataset.kezd).hidden = !z;
  }
  $({ gen: 'GEN', zero: 'nub', jam: 'jpo' }[m]).after($('esz'));
  try {
    localStorage.setItem('axiom-kezdes', m);
  } catch (e) {}
}
$('kmd').onclick = (e) => {
  const b = e.target.closest('[data-kezd]');
  if (b) {
    kmSet(b.dataset.kezd);
    if (b.dataset.kezd == 'jam' && !document.body.classList.contains('pn')) {
      pnSet(true);
      (vt || vd) && draw();
    }
  }
};
$('jpe').onclick = () => $('jpo').click();
$('smore').onclick = () => {
  document.querySelector('#vwm [data-vw="0"]').click();
  pnSet(true);
  toast('Minden funkció látszik. Alul új fülek jelentek meg.');
};
/* a nulláról épített dal félretétele, mielőtt egy generált dal a helyére lép */

/** nuSave: A nulláról épített dal félretétele. */
function nuSave() {
  if (!S.zero || !NUS.some(([t]) => nuHas(t))) return;
  nuD = JSON.parse(JSON.stringify(S));
  try {
    localStorage.setItem('axiom-nullarol', JSON.stringify(nuD));
  } catch (e) {}
}
$('nuc').onclick = () => {
  if (!nuD || !valid(nuD)) return;
  ghKeep();
  const w = on;
  if (on) stop();
  S = { ...JSON.parse(DEF), ...clone(nuD), lock: {} };
  keyM = {};
  pv = null;
  selC = -1;
  cur0 = 0;
  draw();
  ghView();
  toast('Ott folytatod, ahol abbahagytad.');
  if (w) play(0);
};
addEventListener('pagehide', nuSave);
document.addEventListener(
  'toggle',
  (e) => {
    if (e.target.classList && e.target.classList.contains('ac') && e.target.open && synReady) draw();
  },
  true,
);
const NUS = [
  ['drum', '1. Dob', 'ritmus', 'dobok'],
  ['bass', '2. Basszus', 'bass', 'basszus'],
  ['acc', '3. Akkordok', 'acc', 'akk'],
  ['mel', '4. Dallam', 'mel', 'dallam'],
];
$('nug').innerHTML = Object.entries(GYM)
  .map(([k, v]) => `<option value="${k}">${v[0]}</option>`)
  .join('');

/** nuMain: Az alaploop. */
const nuMain = () => S.parts.find((p) => p.id == S.zp) || S.parts[0],
  /** nuHas: Van-e már az adott sávban valami. */
  nuHas = (t) =>
    inPart(nuMain().id, () =>
      t[0] == 'x'
        ? isPc(t)
          ? (S.pb || []).some((x) => /[1-4]/.test(x))
          : notesOf(t).length > 0
        : t == 'drum'
        ? S.beat.some((x) => /[1-4]/.test(x))
        : t == 'bass'
          ? S.ubass
            ? /[1-8]/.test(S.bp)
            : /[0-4]/.test(S.bs.n)
          : t == 'acc'
            ? S.acc && /[1-8]/.test(S.ap)
            : notesOf('mel').length > 0,
    );
/* új hangszerek a nulláról épített dalban */
const NUR = [
  ['arp', 'Futam (arpeggio)'],
  ['ctr', 'Ellenszólam'],
  ['riff', 'Riff'],
  ['par', 'Kettőzi a dallamot'],
  ['perc', 'Ütősök'],
  ['own', 'Üres, én írom'],
];
$('nuxr').innerHTML = NUR.map(([k, n]) => `<option value="${k}">${n}</option>`).join('');

/** nuXt: A hozzáadott hangszerek; a jamben felvett rétegek és az ének nem ide tartoznak. */
const nuXt = () => S.xt.filter((x) => ROLE[x.role]);

/** nuXrows: A hozzáadott hangszerek sorai a lépések alatt. */
const nuXrows = () =>
  nuXt()
    .map((x, i) => {
      const o = nuHas(x.id);
      return `<div class="nus${o ? ' ok' : ''}"><div><b>${i + 5}. ${esc(x.name)}</b><small>${o ? '✓ megvan' : 'még üres'}</small></div><select data-nxs="${x.id}" aria-label="${esc(x.name)} hangja">${sndOpts(x.id)}</select><div class="row">${x.role == 'own' ? '' : `<button data-nx="gen" data-t="${x.id}">Másikat</button>`}<button data-nx="own" data-t="${x.id}">Írom</button><button data-nx="del" data-t="${x.id}">Törlöm</button></div></div>`;
    })
    .join('');

/** nuAdd: Új hangszer a loophoz a választott szereppel és hanggal. */
function nuAdd() {
  const r = $('nuxr').value,
    v = $('nuxs').value;
  if (r == 'par' && !nuHas('mel')) return toast('Ehhez előbb dallam kell a 4. lépésben.');
  if (r == 'perc' && pcId()) return toast('Ütősök már vannak a dalban.');
  if (S.xt.length >= 8) return toast('Legfeljebb 12 hangszer lehet.');
  push();
  nuLoop();
  const id = addTrack(r);
  if (v && r != 'perc') {
    if (v.slice(0, 2) == 'i:') S.xi[id] = v.slice(2);
    else {
      const [, c, i] = v.split(':');
      putS(id, [+c, +i]);
      S.xi[id] = 'my';
    }
  }
  S.sel = id;
  keyM = {};
  draw();
  const nev = S.xt.find((x) => x.id == id).name;
  if (r == 'own') {
    setNT(id);
    draw();
    go('dallam');
    toast(nev + ' kész, írj bele hangokat.');
    return;
  }
  $('num').textContent = 'Betettem: ' + nev + '.' + (S.sec ? ' A dalba az összerakás gombbal kerül be.' : '');
  if (!on) play();
  else bus.set();
}
$('nuxa').onclick = nuAdd;
$('nuxr').onchange = (e) => {
  $('nuxl').hidden = e.target.value == 'perc';
};

/** nuXact: Egy hozzáadott hangszer gombjai: másik hangok, kézi írás, törlés. */
function nuXact(a, t) {
  push();
  nuLoop();
  if (a == 'del') delTrack(t);
  if (a == 'gen') {
    if (isPc(t)) percAll();
    else {
      const r = JSON.stringify(notesOf(t));
      for (let i = 0; i < 8; i++) {
        const N = genFor(t);
        if (S.nt == t) S.notes = N;
        else S.xn[t] = N;
        if (JSON.stringify(N) != r) break;
      }
    }
  }
  keyM = {};
  if (bus && bus.cov) bus.cut();
  if (a == 'own' && !isPc(t)) setNT(t);
  draw();
  if (a == 'own') go(isPc(t) ? 'dobok' : 'dallam');
  if (a == 'gen' && !on) play();
}
/* a választott irány hangjai; tempót csak üres dalnál állít */

/** nuSty: A nulláról kezdett dal hangjai a választott irányhoz. */
function nuSty(k, bpm) {
  const g = GYM[k];
  S.zg = k;
  eachP((d) => {
    d.kit = g[2];
    (d.dv || []).forEach((x) => (x.kit = g[2]));
  });
  S.kit = g[2];
  S.bg = { on: true, ch: g[3], rate: '1/4', p: { ...BC[g[3]][1] } };
  S.ubass = false;
  putS('mel', g[4]);
  putS('acc', g[5]);
  S.inst = 'my';
  S.uacc = true;
  if (bpm) S.bpm = g[1];
  keyM = {};
}

/** nuStart: Üres dal indítása. */
function nuStart() {
  ghKeep();
  stopSoft();
  if (on) stop();
  const v = $('ggn').value,
    c = $('gch').value;
  $('ggn').value = 'prog';
  $('gch').value = '';
  genSong();
  $('ggn').value = v;
  $('gch').value = c;
  const Z = '0'.repeat(16),
    id = S.pid;
  edit('mel');
  setNT('mel');
  S.xt = [];
  S.xn = {};
  S.xi = {};
  S.parts = [{ id, name: 'Alap', d: null }];
  S.seq = [id];
  S.clips = null;
  S.sec = null;
  S.env = {};
  S.ax = {};
  S.gone = {};
  S.solo = [];
  S.lock = {};
  S.smp = {};
  S.tr = {};
  S.fx = '';
  S.fo = 0;
  S.lz = 0;
  S.ca = 0;
  S.pb = null;
  S.swing = 0;
  S.dep = {};
  S.gid = '';
  S.sid = '';
  S.nm = '';
  S.bars = 4;
  S.chords = [0, 0, 0, 0];
  S.cx = [];
  S.notes = [];
  S.beat = Array(5).fill(Z);
  S.di = -1;
  S.bs = { n: '.'.repeat(16), a: Z, g: Z, k: -1 };
  S.bp = '00000000';
  S.ap = '00000000';
  if (!S.strict) chScale('minor');
  S.mode = 'part';
  S.loop = true;
  for (const [t] of TR) S[t] = true;
  Object.assign(S.mix, { mel: 80, acc: 62, bass: 68, drum: 80 });
  S.ch.mel = { ...CH0.mel };
  S.zero = 1;
  S.zp = id;
  S.zg = '';
  nuSty(genreOf(S.style) == 'prog' ? $('nug').value || 'house' : 'house', true);
  keyM = {};
  $('num').textContent = '';
  draw();
  ghView();
  kmSet('zero');
  $('kmd').scrollIntoView({ block: 'start' });
}

/** nuView: A nulláról készülő dal lépései. */
function nuView() {
  const z = !!S.zero;
  $('nup').hidden = !z;
  $('nu0').hidden = z;
  $('nub').textContent = z ? 'Újrakezdem üresen' : 'Üres dal indítása';
  $('nub').classList.toggle('main', !z);
  $('nuc').hidden = z || !nuD;
  if (z != !!kmZ) {
    kmZ = z;
    if (z) kmSet('zero');
  }
  if (!z) return;
  if (S.zg) $('nug').value = S.zg;
  let n = 0;
  $('nul').innerHTML = NUS.map(([t, N]) => {
    const o = nuHas(t);
    n += o;
    return `<div class="nus${o ? ' ok' : ''}"><div><b>${N}</b><small>${o ? '✓ megvan' : 'még üres'}</small></div><div class="row"><button data-nu="br" data-t="${t}" class="${o ? '' : 'main'}">Választok</button><button data-nu="gen" data-t="${t}">${o ? 'Másikat' : 'Kérek egyet'}</button><button data-nu="own" data-t="${t}">Írom</button>${t == 'mel' ? '<button data-hm>Dúdolom</button>' : ''}${o ? `<button data-nu="del" data-t="${t}">Törlöm</button>` : ''}</div></div>`;
  }).join('') + nuXrows();
  for (const q of document.querySelectorAll('[data-nxs]')) {
    q.value = sndNow(q.dataset.nxs);
    if (q.selectedIndex < 0) q.value = '';
  }
  if (!$('nuxs').options.length)
    $('nuxs').innerHTML =
      '<option value="">Magától választ</option>' +
      og(
        'Igazi hangszerek',
        RIG.map(([k, v]) => ['i:' + k, v]),
      ) +
      BK.map((c, i) => (i < 2 || i == HG0 + 6 ? '' : og(c[0], c[2].map((x, j) => [`c:${i}:${j}`, x[0]])))).join('');
  $('nuxt').textContent = nuXt().length ? '' : 'ha szeretnél';
  $('nuzn').textContent = nuXt().length + 5 + '. Dal összerakása';
  $('nuz').classList.toggle('ok', !!S.sec);
  $('nuzt').textContent = S.sec ? '✓ ' + mmss(((lenOf('song') / 8) * 240) / S.bpm) : n < 2 ? 'legalább két lépés után' : '';
  $('nuz').querySelector('[data-nz=song]').disabled = n < 2;
  $('nuz').querySelector('[data-nz=loop]').hidden = !S.sec;
}
/* a szerkesztés mindig az alaploopra hat; kész dal után vissza kell állni rá */

/** nuLoop: Visszaállás az alaploopra. */
const nuLoop = () => {
  const m = nuMain();
  if (S.pid != m.id) goPart(m.id);
  S.mode = 'part';
};
$('nub').onclick = () => {
  if (S.zero && NUS.some(([t]) => nuHas(t)) && !sure($('nub'))) return;
  nuStart();
  toast('Üres dal. A Vissza gomb visszahozza az előzőt.');
};
/* Ritmus átvétele a Purple Axiom Pulse játékból. A kód: PULSE1;tempó;swing;ütemek;lábdob;pergő;cin;tam,
   a soroknál ütemenként 16 jel, ugyanúgy, mint a dobrácson */
let puD = null;

/** puRead: A beillesztett kód beolvasása; hibás kódnál null. */
function puRead(t) {
  const m = /PULSE1;(\d{2,3});(\d{1,3});([124]);([0-4]+);([0-4]+);([0-4]+);([0-4]+)/.exec(t.replace(/\s/g, ''));
  if (!m) return null;
  const n = +m[3],
    R = m.slice(4, 8);
  if (R.some((x) => x.length != n * 16) || !R.some((x) => /[1-4]/.test(x))) return null;
  return { bpm: +m[1], swing: Math.min(100, +m[2]), n, R };
}

/** puBar: A ritmus egyik ütemének beírása a megnyitott mintába. */
function puBar(b) {
  const c = puD.R.map((x) => x.slice(b * 16, b * 16 + 16)),
    Z = '0'.repeat(16);
  S.beat = [c[0], c[1], c[2], Z, Z];
  S.di = -1;
  S.drum = true;
  if (S.tr && S.tr.drum === false) S.tr = { ...S.tr, drum: true };
  if (/[1-4]/.test(puD.R[3]) && !pcId()) {
    const had = S.pb;
    if (!had) S.pb = Array(6).fill(Z);
    /* új ütősök sáv: a többi mintában üresen indul, hogy ne szóljon bele a dalba */
    eachP((d) => d != S && !d.pb && (d.pb = Array(6).fill(Z)));
    addTrack('perc');
  }
  if (pcId()) {
    S.pb = [...(S.pb || Array(6).fill(Z))];
    S.pb[5] = c[3];
  }
  puD.b = b;
  keyM = {};
  draw();
  bus && bus.set();
  $('pur').innerHTML =
    puD.n < 2
      ? ''
      : Array.from({ length: puD.n }, (_, i) => `<button data-pb="${i}" class="${i == b ? 'on' : ''}" aria-pressed="${i == b}">${i + 1}. ütem</button>`).join('') +
        '<button data-pb="all">Többi ütem új mintába</button>';
}

/** puGo: A kód betöltése új dalba vagy a megnyitott mintába. */
function puGo(fresh) {
  const d = puRead($('puc').value);
  if (!d) return ($('pum').textContent = 'Ez nem teljes Pulse-kód. Másold ki újra a játékból a Copy for DAW gombbal.');
  puD = d;
  if (fresh) nuStart();
  setBpm(d.bpm);
  S.swing = d.swing;
  puBar(0);
  $('pum').textContent =
    (fresh ? 'Kész az új dal a ritmusoddal, ' : 'Bekerült a nyitott mintába, ') +
    d.bpm +
    ' BPM.' +
    (fresh ? '' : ' A Vissza gomb visszahozza az előzőt.') +
    (d.n > 1 ? ' Egy mintába egy ütem fér. Válaszd ki, melyik szóljon:' : '');
  if (fresh) $('pub').scrollIntoView({ block: 'nearest' });
  if (!on) play(0);
}
$('pun').onclick = () => puGo(true);
$('pup').onclick = () => puGo(false);
$('pur').onclick = (e) => {
  const v = e.target.dataset.pb;
  if (v == null || !puD) return;
  if (v != 'all') return puBar(+v);
  const p = S.parts.find((q) => q.id == S.pid),
    b0 = puD.b,
    add = [];
  for (let b = 0; b < puD.n; b++) {
    if (b == b0) continue;
    puBar(b);
    add.push({ id: 'p' + nid() + b, name: 'Pulse ' + (b + 1), d: grab(PK) });
  }
  puBar(b0);
  S.parts.splice(S.parts.indexOf(p) + 1, 0, ...add);
  draw();
  e.target.disabled = true;
  $('pum').textContent = 'Kész: ' + add.map((x) => x.name).join(', ') + '. A mintaválasztóban és a playlistben találod őket.';
};
$('nug').onchange = (e) => {
  nuSty(e.target.value, !NUS.some(([t]) => nuHas(t)));
  draw();
  if (on) bus.set();
};
$('nul').onchange = (e) => {
  const t = e.target.dataset.nxs;
  if (t && e.target.value) setSound(t, e.target.value);
};
$('nul').onclick = (e) => {
  const { nu: a, nx, t } = e.target.dataset;
  if (nx) return nuXact(nx, t);
  if (!a) return;
  const x = NUS.find((s) => s[0] == t),
    Z = '0'.repeat(16);
  nuLoop();
  if (a == 'br') {
    draw();
    brOpen('midi');
    brM = $('nug').value;
    brK = x[2];
    brS = '';
    $('brq').value = '';
    brShow();
    return;
  }
  if (a == 'gen') {
    const L = PKF.filter((q) => q.k == $('nug').value && q.g[0] == x[2] && q.n != S['zl' + t]),
      q = pick(L);
    S['zl' + t] = q.n;
    mBar = 0;
    pkPut(q, t == 'drum');
    S[t] = true;
    keyM = {};
    if (bus && bus.cov) bus.cut();
    draw();
    $('num').textContent = 'Betettem: ' + q.n + '.';
    if (!on) play();
    else if (S.mode == 'part') bus.set();
    return;
  }
  if (a == 'del') {
    if (t == 'drum') S.beat = Array(5).fill(Z);
    if (t == 'bass') {
      S.bs = { n: '.'.repeat(16), a: Z, g: Z, k: -1 };
      S.bp = '00000000';
    }
    if (t == 'acc') S.ap = '00000000';
    if (t == 'mel') {
      if (S.nt == 'mel') S.notes = [];
      else S.xn.mel = [];
    }
    keyM = {};
    draw();
    if (!NUS.some(([q]) => nuHas(q)) && on) stop();
    return;
  }
  if (document.body.classList.contains('simple')) {
    simp(false);
    try {
      localStorage.setItem('axiom-nezet', '0');
    } catch (z) {}
  }
  if (t == 'acc') {
    if (!/[1-8]/.test(S.ap)) S.ap = '80000000';
    S.acc = true;
    draw();
    $('akk').open = true;
    $('akk').scrollIntoView({ block: 'start' });
    toast('Koppints egy ütemre, és válassz hozzá akkordot.');
    return;
  }
  if (t == 'mel') setNT('mel');
  draw();
  go(x[3]);
};
/* teljes dal az alaploopból: a hiányzó sávok kimaradnak, a részek a loop egyszerűbb és dúsabb változatai */

/** nuSong: Teljes dal összerakása az alaploopból. */
function nuSong() {
  nuLoop();
  const m = nuMain(),
    M = m.id,
    X = nuXt().filter((x) => nuHas(x.id)),
    H = Object.fromEntries([...NUS.map(([t]) => t), ...X.map((x) => x.id)].map((t) => [t, nuHas(t)])),
    Z = '0'.repeat(16);
  S.parts = [m];
  S.tr = {};
  S.ax = {};
  const mk = (n, f) => {
      const id = 'p' + nid(),
        d = clone(grab(PK));
      f(d);
      S.parts.push({ id, name: n, d });
      return id;
    },
    hat = S.beat[2],
    top = /[1-4]/.test(hat) ? hat : /[1-4]/.test(S.beat[4]) ? S.beat[4] : '0010001000100010';
  m.name = 'Alap';
  const In = mk('Intró', (d) => (d.beat = [S.beat[0], Z, S.beat[2], Z, Z])),
    Bk = mk('Kiállás', (d) => (d.beat = [Z, Z, top.replace(/[34]/g, '1'), Z, Z])),
    Dr = mk('Drop', (d) => {
      if (H.drum && !/[1-4]/.test(d.beat[4]) && !/^(trapn|drill|boom|lofih|jazz|neo|regg)$/.test(S.zg))
        d.beat[4] = /^1000100010001000$/.test(d.beat[0]) ? '0010001000100010' : '0000000000000010';
      if (H.drum && !/[1-4]/.test(hat)) d.beat[2] = '1010101010101010';
    }),
    Fi = mk('Drop vége', (d) => {
      if (H.drum) {
        d.beat = [...d.beat];
        d.beat[1] = [...d.beat[1]].map((c, i) => (i > 11 && c == '0' ? (i == 14 ? '1' : i % 2 ? '2' : '0') : c)).join('');
      }
    });
  const Q = { s: [8, 16, 8, 4, 16, 8, 8, 16, 8], m: [8, 24, 8, 8, 24, 16, 8, 24, 8], l: [16, 32, 16, 8, 32, 24, 16, 32, 16] }[S.glen] || [
      8, 24, 8, 8, 24, 16, 8, 24, 8,
    ],
    NM = ['Intró', 'Alaprész', 'Kiállás', 'Felépítés', 'Drop', 'Alaprész 2', 'Kiállás 2', 'Drop 2', 'Outró'],
    V = [80, 84, 82, 84, 94, 86, 80, 100, 88],
    K = [],
    sec = [],
    me = [];
  let s = 0;
  const c = (t, p, a, l, x) => {
      if (l > 0 && (t == 'fx' || H[t])) K.push({ t, p, s: a, l, o: 0, ...x });
    },
    B = S.bars;
  Q.forEach((l, i) => {
    const h2 = l >> 1,
      e = s + l;
    sec.push({ n: NM[i], s, l });
    me.push([s, V[i]], [e - 0.1, V[i]]);
    if (i == 0) {
      if (H.drum) c('drum', In, s, l, { au: 'open' });
      else c('acc', M, s, l, { au: 'open' });
      if (!H.drum && !H.acc) c('mel', M, s, l, { au: 'in' });
      c('bass', M, s + h2, h2, { au: 'open' });
    }
    if (i == 1 || i == 5) {
      c('drum', M, s, l);
      c('bass', M, s, l);
      {
        const w = i == 1 && (H.drum || H.bass);
        c('acc', M, s + (w ? h2 : 0), w ? h2 : l, w ? { au: 'in' } : {});
      }
      if (i == 5 || !H.acc) c('mel', M, s + h2, h2, { au: 'open' });
    }
    if (i == 2 || i == 6) {
      c('acc', M, s, l, { au: 'open' });
      c('mel', M, s + (i == 2 && H.acc ? h2 : 0), i == 2 && H.acc ? h2 : l);
      if (!H.acc && !H.mel) c('bass', M, s, l, { au: 'close' });
      c('drum', Bk, s + h2, h2, { au: 'in' });
      if (i == 6) c('fx', 'rise', e - 4, 4);
    }
    if (i == 3) {
      c('acc', M, s, l, { au: 'open' });
      c('mel', M, s, l);
      if (!H.acc && !H.mel) c('bass', M, s, l, { au: 'open' });
      c('drum', In, s, l - 1, { au: 'open' });
      c('fx', 'rise', s, l);
    }
    if (i == 4 || i == 7) {
      const f = Math.min(B, 4);
      c('fx', 'boom', s, 1);
      c('drum', Dr, s, l - f);
      c('drum', Fi, e - f, f);
      for (const t of ['bass', 'acc', 'mel']) c(t, Dr, s, l);
    }
    if (i == 8) {
      c('fx', 'boom', s, 1);
      c('drum', M, s, h2);
      c('drum', In, s + h2, h2, { au: 'close' });
      c('bass', M, s, H.drum ? h2 : l);
      c('acc', M, s, l, { au: 'out' });
      if (!H.acc) c('mel', M, s, h2, { au: 'out' });
    }
    /* a hozzáadott hangszerek: a dropokban mind szólnak, a futam már előttük, az ellenszólam a kiállásban is */
    X.forEach(({ id, role }, q) => {
      if (i == 4 || i == 7) c(id, Dr, s, l);
      if (i == 5) c(id, M, s + (q % 2 ? 0 : h2), q % 2 ? l : h2, { au: 'open' });
      if (i == 1 && role == 'perc') c(id, M, s + h2, h2, { au: 'in' });
      if (i == 3 && (role == 'arp' || role == 'riff')) c(id, M, s, l, { au: 'open' });
      if (i == 6 && role != 'perc' && (role == 'ctr' || q == 0)) c(id, M, s, l, { au: 'in' });
      if (i == 8 && role == 'perc') c(id, M, s, h2);
    });
    s = e;
  });
  S.env = { master: me };
  S.fs = rnd(997);
  crashAll(K, sec);
  S.clips = K;
  S.sec = sec;
  S.mode = 'song';
  S.loop = true;
  S.pz = Math.max(7, Math.min(14, S.pz));
  brush = M;
  selC = -1;
  cur0 = 0;
  pv = null;
  keyM = {};
}
$('nuz').onclick = (e) => {
  const a = e.target.dataset.nz;
  if (a == 'song') {
    nuSong();
    draw();
    play(0);
    $('num').textContent = 'Kész a dal: ' + S.sec.map((x) => x.n).join(', ') + '. Ha a loopon változtatsz, nyomd meg újra.';
  }
  if (a == 'loop') {
    nuLoop();
    draw();
    play(0);
  }
};
