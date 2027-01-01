let mxT = null,
  mxBusy = false;
/** mxShow: Az ellenőrzés eredményének kiírása. */
function mxShow(o, again) {
  const R = mxTips(o);
  mxT = R.B;
  $('mxl').innerHTML = R.few
    ? '<p style="margin:0">Legalább két hangszer kell hozzá, ami egyszerre szól.</p>'
    : (R.B.length > 1 ? '<button data-mx="all" class="main" style="margin-bottom:6px">Mindet javítsd ki</button>' : '') +
      R.B.map(
        (x, i) => `<div class="mxi"><div><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div><button data-mx="${i}">Javítsd</button></div>`,
      ).join('') +
      R.G.map((x) => `<p class="mxg">✓ ${esc(x)}</p>`).join('');
  $('mxm').textContent = R.few
    ? ''
    : R.B.length
      ? `${again ? 'Újramérve. ' : ''}${R.B.length} dolgon lehet javítani. Mértem ${o.nm}.`
      : `${again ? 'Kijavítva, ' : ''}${again ? 'most minden' : 'Minden'} rendben. Mértem ${o.nm}.`;
}

/** mxGo: Az ellenőrzés indítása. */
async function mxGo(again) {
  if (mxBusy) return;
  if (S.solo.length) {
    $('mxm').textContent = 'Előbb kapcsold ki a szólót, hogy minden sávot halljak.';
    return;
  }
  mxBusy = true;
  $('mxb').disabled = true;
  $('mxl').innerHTML = '';
  if (on) stop();
  const m = (t) => ($('mxm').textContent = t);
  m('Előkészítem…');
  await wait();
  try {
    mxShow(await mxRun(m), again);
  } catch (e) {
    m('Most nem sikerült megmérni. Próbáld újra.');
  }
  mxBusy = false;
  $('mxb').disabled = false;
}
$('mxb').onclick = () => mxGo();
$('mxd').onclick = () => {
  go('mixer');
  setTimeout(() => {
    $('mxc').scrollIntoView({ block: 'start' });
    mxGo();
  }, 80);
};
$('mxl').onclick = async (e) => {
  const i = e.target.dataset.mx;
  if (i == null || mxBusy || !mxT) return;
  S.mix = { ...S.mix };
  (i == 'all' ? mxT : [mxT[+i]]).forEach((x) => x[2]());
  mxT = null;
  keyM = {};
  draw();
  [...TR.map((t) => t[0]), 'master'].forEach(rewire);
  await mxGo(true);
};
/* átalakítások a kész dalon: DJ-változat, csend a drop előtt, hosszabbítás */

/** insBars: Üres ütemek beszúrása a dalba. */
function insBars(at, n) {
  const K = [];
  for (const k of S.clips) {
    if (k.s >= at) K.push({ ...k, s: k.s + n });
    else K.push(k.s + k.l > at ? { ...k, l: at - k.s } : k);
  }
  S.clips = K;
  S.sec = S.sec.map((x) => (x.s >= at ? { ...x, s: x.s + n } : x));
  const E = {};
  for (const t in S.env) E[t] = (S.env[t] || []).map((p) => (p[0] >= at ? [p[0] + n, ...p.slice(1)] : p));
  S.env = E;
}

/** secEnd: A dal hossza ütemben. */
const secEnd = () => {
  const x = S.sec[S.sec.length - 1];
  return x.s + x.l;
};

/** djMix: Klubváltozat: hosszú dobos intró és outró. */
function djMix() {
  if (S.sec.some((x) => /^DJ/.test(x.n))) return 'Ez már DJ-változat.';
  const D = S.clips.filter((k) => k.t == 'drum' && /1/.test((PD(k.p) || { beat: [''] }).beat[0]));
  if (!D.length || !hear('drum')) return 'Ehhez lábdob kell a dalba.';
  const cnt = {};
  D.forEach((k) => (cnt[k.p] = (cnt[k.p] || 0) + k.l));
  const g = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0],
    d = PD(g),
    Z = '0'.repeat(16),
    mk = (n, b) => {
      const id = 'p' + nid(),
        q = clone(Object.fromEntries(PK.map((k) => [k, d[k]])));
      q.beat = b;
      q.tr = {};
      q.fx = '';
      S.parts.push({ id, name: n, d: q });
      return id;
    },
    H = /[1-4]/.test(d.beat[2]) ? d.beat[2] : '0010001000100010',
    A = mk('DJ lábdob', [d.beat[0], Z, Z, Z, Z]),
    B = mk('DJ dob', [d.beat[0], Z, H, Z, Z]),
    P = pcId();
  insBars(0, 32);
  const e = secEnd(),
    c = (t, p, s, l, x) => S.clips.push({ t, p, s, l, o: 0, ...x });
  c('drum', A, 0, 8);
  c('drum', B, 8, 8);
  c('drum', g, 16, 16, { f: 1 });
  if (P) c(P, g, 24, 8);
  c('fx', 'crash', 16, 1);
  c('fx', 'crash', 32, 1);
  c('drum', g, e, 16);
  if (P) c(P, g, e, 8);
  c('drum', B, e + 16, 8);
  c('drum', A, e + 24, 8);
  c('fx', 'crash', e, 1);
  S.sec = [{ n: 'DJ intró', s: 0, l: 32 }, ...S.sec, { n: 'DJ outró', s: e, l: 32 }];
  const m = S.env.master || [];
  S.env.master = [[0, 88], [31.9, 88], ...m.map((p, i) => (i == m.length - 1 && p[1] < 60 ? [p[0], 80] : p)), [e, 86], [e + 31.9, 86]];
  S.bpm = Math.round(S.bpm);
  return 'Klubváltozat kész: 32 ütem dob az elején és a végén.';
}

/** fakeDrop: Egy ütem csend a csúcspontok előtt. */
function fakeDrop() {
  const D = S.sec.filter((x, i) => i && /^(Drop|Refrén|Téma)/.test(x.n));
  if (!D.length) return 'Ebben a dalban nincs drop vagy refrén.';
  let n = 0;
  for (const x of D) {
    const a = x.s - 1;
    if (!S.clips.some((k) => k.t != 'fx' && k.s < x.s && k.s + k.l > a)) continue;
    n++;
    S.clips = S.clips.flatMap((k) => {
      const e = k.s + k.l;
      if (k.s >= x.s || e <= a) return [k];
      const o = [];
      if (k.s < a) o.push({ ...k, l: a - k.s });
      if (e > x.s) o.push({ ...k, s: x.s, l: e - x.s, o: (k.o || 0) + x.s - k.s });
      return o;
    });
  }
  return n ? 'Egy ütem csend került ' + (n > 1 ? 'mindegyik csúcspont' : 'a csúcspont') + ' elé.' : 'Ez már így van.';
}

/** longer: A dal meghosszabbítása kb. 7 percre. */
function longer() {
  const tar = Math.round((7 * S.bpm) / 4 / 4) * 4;
  let g = 0,
    L = secEnd();
  if (L > tar - 10) return 'Ez a dal már kb. 7 perces.';
  while (L < tar - 10 && g++ < 8) {
    const n = S.sec.length,
      last = /^(Outró|DJ)/.test(S.sec[n - 1].n) ? S.sec.findIndex((x, i) => i > 1 && /^(Outró|DJ outró)/.test(x.n)) : n;
    let b = null,
      bs = 1e9;
    for (let i = 1; i < last; i++)
      for (let j = i; j < last; j++) {
        if (/^DJ/.test(S.sec[i].n)) continue;
        const a = S.sec[i].s,
          l = S.sec[j].s + S.sec[j].l - a,
          v =
            Math.abs(tar - L - l) +
            (/^(Drop|Refrén)/.test(S.sec[j].n) ? 0 : 14) +
            (i == j ? 20 : 0) +
            (/^(Drop|Refrén)/.test(S.sec[i].n) ? 16 : 0) +
            (L + l > tar + 12 ? 60 : 0);
        if (v < bs) {
          bs = v;
          b = [i, j, a, l];
        }
      }
    if (!b) break;
    const [i, j, a, l] = b,
      at = last < n ? S.sec[last].s : L,
      src = S.clips
        .filter((k) => k.s < a + l && k.s + k.l > a)
        .map((k) => {
          const s = Math.max(k.s, a);
          return { ...k, s, l: Math.min(k.s + k.l, a + l) - s, o: (k.o || 0) + (k.t == 'fx' ? 0 : s - k.s) };
        })
        .filter((k) => k.l > 0 && !(k.t == 'fx' && k.s < a)),
      names = S.sec.slice(i, j + 1).map((x) => ({ ...x })),
      env = (S.env.master || []).filter((p) => p[0] >= a && p[0] < a + l);
    insBars(at, l);
    const ctr = (S.xt.find((x) => x.role == 'arp') || {}).id;
    S.clips.push(...src.filter((k) => !(k.t == ctr && k.s == a)).map((k) => ({ ...k, s: k.s - a + at })));
    const bn = (x) => x.replace(/ \d+$/, ''),
      mx = (x) => Math.max(1, ...S.sec.filter((q) => bn(q.n) == x).map((q) => +(/ (\d+)$/.exec(q.n) || [0, 1])[1]));
    const add = [];
    names.forEach((x) => {
      const q = bn(x.n),
        m = Math.max(mx(q), ...add.filter((y) => bn(y.n) == q).map((y) => +(/ (\d+)$/.exec(y.n) || [0, 1])[1]));
      add.push({ n: q + ' ' + (m + 1), s: x.s - a + at, l: x.l });
    });
    S.sec = [...S.sec, ...add].sort((p, q) => p.s - q.s);
    S.env.master = [...(S.env.master || []), ...env.map((p) => [p[0] - a + at, ...p.slice(1)])].sort((p, q) => p[0] - q[0]);
    L = secEnd();
  }
  return 'A dal hossza most ' + mmss((L * 240) / S.bpm) + '.';
}
$('atl').onclick = (e) => {
  const f = { dj: djMix, fd: fakeDrop, lg: longer }[e.target.dataset.at];
  if (!f) return;
  if (!S.sec || !S.clips) {
    toast('Ehhez előbb kész dal kell.');
    return;
  }
  S.parts = [...S.parts];
  const w = on,
    m = f();
  S.mode = 'song';
  S.ax = S.ax || {};
  selC = -1;
  keyM = {};
  draw();
  if (w) play(0);
  else {
    cur0 = 0;
    skView(0);
  }
  toast(m);
};
/* generálás leírásból: ismert szavakat keres, a többit figyelmen kívül hagyja */
const TXG = [
    [/\bdub\b|dub ?-?techno/, 'dub'],
    [/melodikus techno|melodic techno/, 'melt'],
    [/melodikus house/, 'melh'],
    [/progress?z?[ií]v/, 'prog'],
    [/minim[aá]l/, 'minim'],
    [/hipnotikus|klub/, 'sajat.sj5'],
    [/trap/, 'hip.trapn'],
    [/drill/, 'hip.drill'],
    [/boom ?bap|hip ?-?hop|rap\b/, 'hip.boom'],
    [/lo-?fi/, 'hip.lofih'],
    [/afro/, 'hip.afrob'],
    [/neo|soul/, 'hip.neo'],
    [/jazz|dzsessz/, 'hip.jazz'],
    [/regg|latin/, 'hip.regg'],
    [/tranc|transz/, 'trance'],
    [/funk/, 'sajat.sj3'],
    [/house/, 'house'],
    [/techno/, 'techno'],
    [/lazul|pihen|tanul[aá]s|es[oő]s/, 'hip.lofih'],
    [/bulis?|parti|t[aá]nc/, 'house'],
    [/tengerpart|ny[aá]r|napos/, 'melh'],
    [/[uű]r|csillag|[aá]lmod/, 'melt'],
    [/ipari|gy[aá]r/, 'techno'],
  ],
  TXM = [
    [/s[oö]t[eé]t|[eé]jszaka|[eé]jf[eé]l|komor|f[eé]lelmetes/, 'dark', 'sötét'],
    [/vil[aá]gos|napos|vid[aá]m|der[uű]s|ny[aá]r/, 'lite', 'világos'],
    [/kem[eé]ny|energikus|p[oö]rg[oő]s|er[oő]s|vad|agressz/, 'up', 'energikus'],
    [/nyugodt|l[aá]gy|csendes|puha|pihen|lazul/, 'down', 'nyugodt'],
    [/k[oö]d|leveg[oő]s|lebeg|t[aá]gas|[uű]r|[aá]lm/, 'air', 'levegős'],
    [/sz[aá]raz|k[oö]zeli|feszes/, 'dry', 'száraz'],
  ];

/** txGen: Generálás szöveges leírásból. */
function txGen() {
  const t = $('txi').value.toLowerCase().trim();
  if (!t) {
    $('txm').textContent = 'Írj be pár szót, például: lassú, ködös, éjszakai techno.';
    return;
  }
  const got = [],
    G = TXG.find(([r]) => r.test(t)),
    M = TXM.filter(([r]) => r.test(t)),
    b = /(\d{2,3})\s*bpm/.exec(t),
    slow = /lass[uú]/.test(t),
    fast = /gyors|p[oö]rg[oő]s/.test(t),
    len = /(^|[^\d])1 ?perc|egy ?perc/.test(t)
      ? '1'
      : /(^|[^\d])2 ?perc|k[eé]t ?perc/.test(t)
        ? '2'
        : /r[oö]vid/.test(t)
          ? 's'
          : /hossz[uú]/.test(t)
            ? 'l'
            : '';
  if (!G && !M.length && !b && !slow && !fast && !len) {
    $('txm').textContent = 'Ezekből nem ismertem fel semmit. Próbáld műfajjal és hangulattal, például: sötét, energikus techno 132 BPM.';
    return;
  }
  if (G) {
    $('gch').value = '';
    chV();
    $('ggn').value = G[1];
    got.push($('ggn').selectedOptions[0].textContent.split(',')[0]);
  }
  if (len) {
    S.glen = len;
    $('glen').value = len;
    got.push({ 1: '1 perces', 2: '2 perces', s: 'rövid', l: 'hosszú' }[len]);
  }
  const mol = /moll/.test(t),
    dur = /d[uú]r\b/.test(t),
    st0 = S.strict,
    k0 = S.key;
  if (mol || dur) {
    S.strict = true;
    chScale(mol ? 'minor' : 'major');
    got.push(mol ? 'moll' : 'dúr');
  }
  S.gb = '';
  $('GEN').click();
  S.strict = st0;
  let bpm = b ? Math.max(50, Math.min(200, +b[1])) : S.bpm;
  if (!b && slow) bpm = Math.round(bpm * 0.92);
  if (!b && fast) bpm = Math.round(bpm * 1.07);
  if (bpm != S.bpm) {
    S.bpm = bpm;
    got.push(bpm + ' BPM');
  }
  S.bg = { ...S.bg, p: { ...S.bg.p } };
  S.fxc = clone(S.fxc);
  S.mix = { ...S.mix };
  for (const [, k, n] of M) {
    MD[k][1]();
    MD[k][1]();
    got.push(n);
  }
  keyM = {};
  ghKeep();
  ghSave();
  draw();
  if (on) play(0);
  $('txm').textContent = 'Ezt értettem belőle: ' + got.join(', ') + '.';
}
$('txb').onclick = txGen;
$('txi').onkeydown = (e) => {
  if (e.key == 'Enter') txGen();
};
/* dal fájlba és vissza; idegen fájl szövegeiből kiszűri a veszélyes jeleket */
$('sfo').onclick = async () => {
  const n = (S.nm || 'Purple Axiom dal').replace(/[^\p{L}\d ._-]/gu, '').slice(0, 50) || 'dal';
  await save(
    n + '.axiom.json',
    new Blob([JSON.stringify({ axiom: 1, S }, (k, v) => (k == 'sk' ? undefined : v))], { type: 'application/json' }),
  );
  if (Object.keys(S.smp || {}).some((k) => !/^smp_gy_/.test(S.smp[k]))) lm('A fájlban a saját hangmintáid nincsenek benne, csak a dal.');
};

/** cleanS: Betöltött dal szövegeinek megtisztítása. */
const cleanS = (v) =>
  typeof v == 'string'
    ? v.replace(/[<>"'`&]/g, '').slice(0, 4000)
    : Array.isArray(v)
      ? v.slice(0, 5000).map(cleanS)
      : v && typeof v == 'object'
        ? Object.fromEntries(
            Object.entries(v)
              .filter(([k]) => !/[<>"'`&]|^__/.test(k))
              .map(([k, x]) => [k, cleanS(x)]),
          )
        : v;
$('sfi').onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  const o0 = S,
    j0 = JSON.stringify(S);
  try {
    if (f.size > 8e6) throw 0;
    const d = JSON.parse(await f.text()),
      o = cleanS((d && d.S) || d);
    if (!valid(o) || !Array.isArray(o.parts) || !o.parts.some((p) => p.id == o.pid) || !Array.isArray(o.beat)) throw 0;
    ghKeep();
    if (on) stop();
    S = { ...JSON.parse(DEF), ...o, gid: '', sid: '', lock: {} };
    keyM = {};
    pv = null;
    selC = -1;
    cur0 = 0;
    draw();
    lm('Betöltve: ' + (S.nm || f.name) + '. Ha meg akarod őrizni, mentsd el.');
  } catch (x) {
    S = JSON.parse(j0);
    keyM = {};
    draw();
    lm('Ezt a fájlt nem tudtam betölteni. Az innen mentett .axiom.json fájl kell.');
  }
};
