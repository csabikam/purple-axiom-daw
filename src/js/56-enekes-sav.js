utNew();
/* énekes sáv: a felvétel a dal fölé kerül, a hangnemhez igazítva; a nyers felvétel mindig megmarad */

/** vocOf: A sáv énekének adatai, ha énekes sáv. */
const vocOf = (t) => S.xt.find((x) => x.id == t && x.k == 'voc'),
  /** vocN: Az összes énekes sáv. */
  vocN = () => S.xt.filter((x) => x.k == 'voc'),
  ENF = [
    ['tiszta', 'Tiszta'],
    ['dupla', 'Duplázott'],
    ['harm', 'Harmónia'],
    ['robot', 'Robot'],
    ['tel', 'Telefon'],
    ['mely', 'Mély hang'],
    ['mok', 'Mókus'],
  ],
  ENT = [
    ['k', 'Kikapcsolva'],
    ['t', 'Természetes'],
    ['e', 'Erős, hallható'],
  ];
const VR = {},
  VP = {};
let vocBusy = false,
  vocT = 0,
  en = { st: '', sec: '', hp: true, no: false };

/** vdb: Az énekfelvételek tárolója. */
const vdb = () =>
    new Promise((ok, no) => {
      const q = indexedDB.open('axiom-enek', 1);
      q.onupgradeneeded = () => q.result.createObjectStore('v');
      q.onsuccess = () => ok(q.result);
      q.onerror = () => no(q.error);
    }),
  /** vdo: Művelet az énekfelvételek tárolójában. */
  vdo = async (m, fn) => {
    const d = await vdb();
    return new Promise((ok, no) => {
      const t = d.transaction('v', m),
        q = fn(t.objectStore('v'));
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

/** vocSig: Milyen beállításokkal készült a feldolgozott ének. */
const vocSig = (x) =>
  x.lp
    ? [x.v, 'lp', x.a, x.d, x.n, x.md, lqP(x), S.bpm].join()
    : [x.v, x.tn, x.fx, S.bpm, x.tn == 'k' && !/harm|robot/.test(x.fx) ? '' : S.key + S.scale].join();
/* egy lépés: negyedenként egymásba úsztatott szeletek a kész énekből */

/** vocStep: Az ének egy szeletének megszólaltatása. */
function vocStep(c, B, k, G, t0, x, left) {
  if (x.sg && k.nv) return;
  const P = VP[x.id];
  if (!P || !P.b || !B.slice) return;
  const a = k.s * 8,
    lo = G - a + (k.o || 0) * 8,
    loc = x.sg ? lo : lo % x.L;
  B.vk = B.vk || {};
  if (loc % 4 && B.vk[k.t] === G - 1) {
    B.vk[k.t] = G;
    return;
  }
  B.vk[k.t] = G;
  const n = Math.min(left, 4 - (loc % 4));
  let off = (loc * 60) / P.bpm / 2 + (x.pr * x.bpm) / P.bpm - (x.sh || 0) / 1000,
    d = n * st(),
    z = t0;
  if (off < 0) {
    d += off;
    z -= off;
    off = 0;
  }
  const e = P.b.duration - off;
  if (d <= 0.01 || e <= 0.01) return;
  B.slice(k.t, P.b, off, z, Math.min(d, e - 0.005), n == left || e < d);
}
/* a felvétel elemzése: hangmagasság századmásodpercenként és a hangrezgések helye */

/** vocAna: A felvétel hangmagasságának elemzése. */
async function vocAna(R, say) {
  if (R.A) return R.A;
  const { x, sr } = R,
    y = hmDown(x, sr),
    H = 160,
    n = Math.max(1, Math.floor((y.length - 900) / H)),
    p = new Float32Array(n),
    v = new Uint8Array(n),
    e = new Float32Array(n),
    cl = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const [a, b, c] = hmPitch(y, i * H);
    p[i] = a;
    cl[i] = b;
    e[i] = c;
    if (i % 200 == 199) {
      say && say((i / n) * 0.6);
      await wait();
    }
  }
  const so = [...e].sort((a, b) => a - b),
    top = so[Math.floor(n * 0.95)] || 0.001,
    flo = so[Math.floor(n * 0.08)] || 0,
    G = Math.max(top * 0.04, Math.min(flo * 2.2, top * 0.2));
  for (let i = 0; i < n; i++) v[i] = cl[i] < 0.28 && e[i] > G ? 1 : 0;
  for (let i = 0; i < n; i++)
    if (v[i]) {
      const w = [];
      for (let j = Math.max(0, i - 9); j <= Math.min(n - 1, i + 9); j++) if (v[j]) w.push(p[j]);
      const m = med(w);
      if (w.length > 5) {
        if (p[i] - m > 8) p[i] -= 12;
        else if (m - p[i] > 8) p[i] += 12;
      }
    }
  const q = Float32Array.from(x);
  bq(q, 'lp', 900, 0, sr);
  const K = [],
    N = x.length;
  let t = 0,
    pv = 0;
  while (t < N) {
    const i = Math.min(n - 1, Math.floor((t / sr) * 100));
    if (v[i]) {
      const T = sr / (440 * 2 ** ((p[i] - 69) / 12));
      let a = pv ? t + T * 0.8 : t,
        b = pv ? t + T * 1.2 : t + T,
        m = Math.round(a),
        h = -9;
      for (let j = Math.round(a); j < b && j < N; j++)
        if (q[j] > h) {
          h = q[j];
          m = j;
        }
      t = Math.max(m, t + 20);
      K.push([t, T, 1, i]);
      pv = 1;
    } else {
      const T = sr * 0.006;
      t += T;
      K.push([Math.round(t), T, 0, i]);
      pv = 0;
    }
  }
  return (R.A = { p, v, e, n, K, G });
}
/* célhang képkockánként: a skála legközelebbi hangja, ugrálás nélkül */

/** vocGoal: Melyik skálahangra kell húzni az éneket. */
function vocGoal(A, x) {
  const { p, v, n } = A,
    P = par(),
    sc = (m) => P.includes((((m - S.key) % 12) + 12) % 12),
    near = (m) => {
      let b = Math.round(m),
        d = 99;
      for (let k = Math.round(m) - 3; k <= m + 3; k++)
        if (sc(k) && Math.abs(k - m) < d) {
          d = Math.abs(k - m);
          b = k;
        }
      return b;
    },
    g = new Float32Array(n);
  let tg = null,
    q = 0;
  for (let i = 0; i < n; i++) {
    if (!v[i]) {
      if (++q > 8) tg = null;
      g[i] = tg == null ? 0 : tg;
      continue;
    }
    q = 0;
    const w = [];
    for (let j = Math.max(0, i - 5); j <= Math.min(n - 1, i + 5); j++) if (v[j]) w.push(p[j]);
    const m = med(w),
      c = near(m);
    if (tg == null || Math.abs(m - c) + 0.2 < Math.abs(m - tg)) tg = c;
    g[i] = tg;
  }
  return g;
}
/* hány fokkal feljebb a skálában */

/** vocUp: Hang adott számú skálafokkal feljebb. */
const vocUp = (m, d) => {
  const P = par(),
    q = (((m - S.key) % 12) + 12) % 12;
  let i = P.indexOf(q);
  if (i < 0) return m + [0, 2, 3, 5, 7][d] || m;
  const j = i + d;
  return m - q + P[j % P.length] + 12 * Math.floor(j / P.length);
};
/* hangmagasság- és tempóváltás a beszédhang megtartásával; fq a hangszín mélyítése vagy magasítása */

/** vocShift: Hangmagasság- és tempóváltás. */
function vocShift(R, A, co, r, fq = 1) {
  const { x, sr } = R,
    N = x.length,
    M = Math.ceil(N * r),
    o = new Float32Array(M + 4096),
    K = A.K;
  let j = 0,
    t = 0;
  if (!K.length) return o;
  while (t < M) {
    const ti = t / r;
    while (j < K.length - 1 && Math.abs(K[j + 1][0] - ti) <= Math.abs(K[j][0] - ti)) j++;
    const [m, T, vo, i] = K[j],
      ra = vo ? 2 ** (co[i] / 12) : 1,
      T2 = T / ra,
      W = Math.round(Math.min(T, T2 * 1.6) * (vo ? 1 : 1)),
      c = Math.round(t),
      g = Math.min(1.3, T2 / W);
    for (let k = -W; k <= W; k++) {
      const b = c + k;
      if (b < 0 || b >= o.length) continue;
      const s = m + k * fq,
        u = Math.floor(s);
      if (u < 0 || u >= N - 1) continue;
      const f = s - u;
      o[b] += (x[u] + (x[u + 1] - x[u]) * f) * (0.5 + 0.5 * Math.cos((Math.PI * k) / W)) * g;
    }
    t += Math.max(8, T2);
  }
  return o.subarray(0, M);
}
/* egyenletes hangerő, halk zajok lejjebb véve */

/** vocLev: Egyenletes hangerő. */
function vocLev(y, sr) {
  bq(y, 'hp', 85, 0, sr);
  const n = y.length,
    H = Math.round(sr * 0.01),
    E = [];
  for (let i = 0; i < n; i += H) {
    let s = 0;
    const b = Math.min(n, i + H);
    for (let j = i; j < b; j++) s += y[j] * y[j];
    E.push(Math.sqrt(s / (b - i)));
  }
  const so = [...E].sort((a, b) => a - b),
    top = so[Math.floor(so.length * 0.95)] || 1e-4,
    nz = Math.max(top * 0.025, Math.min((so[Math.floor(so.length * 0.1)] || 0) * 1.8, top * 0.12));
  let g = 0,
    en1 = 0;
  const ga = E.map((e) => {
    en1 = e > en1 ? e : en1 * 0.9 + e * 0.1;
    const k = en1 < nz ? 0.12 : Math.min(3.2, (top / en1) ** 0.55);
    g += (k - g) * (k > g ? 0.35 : 0.12);
    return (g * 0.2) / top;
  });
  for (let i = 0; i < n; i++) {
    const q = i / H,
      a = Math.min(ga.length - 1, q | 0),
      b = Math.min(ga.length - 1, a + 1),
      v = y[i] * (ga[a] + (ga[b] - ga[a]) * (q - a));
    y[i] = Math.tanh(v * 1.15) / 1.15;
  }
  return y;
}

/** vocProc: A nyers felvételből kész ének. */
async function vocProc(x, say) {
  const R = VR[x.v] || (VR[x.v] = await vocLoad(x.v));
  if (!R) return null;
  if (x.lp) return lqProc(x, R, say);
  const A = await vocAna(R, say),
    sr = R.sr,
    r = x.bpm / S.bpm,
    n = A.n,
    g = vocGoal(A, x),
    co = new Float32Array(n),
    p = A.p,
    v = A.v;
  let c = 0,
    gs = null,
    w = 0;
  for (let i = 0; i < n; i++) {
    if (!v[i] || !g[i]) {
      gs = null;
      co[i] = c *= 0.8;
      continue;
    }
    if (x.tn == 'k') {
      co[i] = 0;
      continue;
    }
    if (x.tn == 'e') {
      gs = gs == null ? g[i] : gs + (g[i] - gs) * 0.55;
      c = co[i] = gs - p[i];
    } else {
      let s = 0,
        k = 0;
      for (let j = Math.max(0, i - 12); j <= Math.min(n - 1, i + 12); j++)
        if (v[j]) {
          s += p[j];
          k++;
        }
      const z = (g[i] - s / k) * 0.85;
      c = gs == null ? z : c + (z - c) * 0.2;
      gs = 1;
      co[i] = c;
    }
  }
  say && say(0.7);
  await wait();
  const fx = x.fx,
    add = (d) => Float32Array.from(co, (q, i) => q + d),
    up = (d) => Float32Array.from(co, (q, i) => (v[i] && g[i] ? vocUp(g[i], d) - p[i] : q));
  let L,
    Q = null;
  if (fx == 'robot') {
    const m = med([...p].filter((_, i) => v[i])),
      b = S.key + 12 * Math.round((m - S.key) / 12);
    L = vocShift(
      R,
      A,
      Float32Array.from(p, (q, i) => (v[i] ? b - q : 0)),
      r,
    );
  } else if (fx == 'mely') L = vocShift(R, A, add(-12), r, 0.86);
  else if (fx == 'mok') L = vocShift(R, A, add(12), r, 1.4);
  else L = vocShift(R, A, co, r);
  L = vocLev(Float32Array.from(L), sr);
  if (fx == 'tel') {
    bq(L, 'hp', 450, 0, sr);
    bq(L, 'lp', 2900, 0, sr);
    bq(L, 'hp', 450, 0, sr);
    for (let i = 0; i < L.length; i++) L[i] = Math.tanh(L[i] * 4) * 0.42;
  }
  say && say(0.8);
  await wait();
  if (fx == 'dupla' || fx == 'harm') {
    const h = fx == 'harm',
      a = vocLev(Float32Array.from(vocShift(R, A, h ? up(2) : add(0.11), r)), sr);
    await wait();
    const b = vocLev(Float32Array.from(vocShift(R, A, h ? up(4) : add(-0.11), r)), sr),
      da = Math.round(sr * (h ? 0.011 : 0.014)),
      db = Math.round(sr * (h ? 0.017 : 0.023)),
      k = h ? 0.42 : 0.5,
      D = L;
    L = new Float32Array(D.length);
    Q = new Float32Array(D.length);
    for (let i = 0; i < D.length; i++) {
      const u = i >= da ? a[i - da] * k : 0,
        w = i >= db ? b[i - db] * k : 0,
        m = D[i] * 0.85;
      L[i] = m + u + w * 0.2;
      Q[i] = m + w + u * 0.2;
    }
  }
  audio();
  const b = ac.createBuffer(Q ? 2 : 1, Math.max(1, L.length), sr);
  b.copyToChannel(L, 0);
  if (Q) b.copyToChannel(Q, 1);
  return b;
}
/* nyers felvétel mentése és betöltése ezen az eszközön */

/** vocSave: Nyers felvétel mentése. */
const vocSave = (id, R) => {
    const q = new Int16Array(R.x.length);
    for (let i = 0; i < q.length; i++) q[i] = Math.max(-1, Math.min(1, R.x[i])) * 32767;
    const o = { sr: R.sr, q, t: Date.now() };
    if (R.y) o.r = Int16Array.from(R.y, (v) => Math.max(-1, Math.min(1, v)) * 32767);
    return vdo('readwrite', (s) => s.put(o, id));
  },
  /** vocLoad: Nyers felvétel betöltése. */
  vocLoad = async (id) => {
    try {
      const o = await vdo('readonly', (s) => s.get(id));
      return o ? { sr: o.sr, x: Float32Array.from(o.q, (v) => v / 32767), y: o.r ? Float32Array.from(o.r, (v) => v / 32767) : null } : null;
    } catch (e) {
      return null;
    }
  };
/* ami elavult (más tempó, hangnem vagy beállítás), azt újraszámolja */

/** vocAll: Az elavult énekek újraszámolása. */
async function vocAll(say) {
  while (vocBusy) await new Promise((z) => setTimeout(z, 80));
  vocBusy = true;
  try {
    for (const x of vocN()) {
      const g = vocSig(x);
      if (VP[x.id] && VP[x.id].sig == g) continue;
      let b = null;
      try {
        b = await vocProc(x, say);
      } catch (e) {}
      const old = VP[x.id];
      VP[x.id] = { b, sig: g, bpm: S.bpm };
      if (!b && !(old && old.miss)) {
        VP[x.id].miss = 1;
        toast(`${x.name}: a felvétel nincs ezen az eszközön.`);
      } else if (!b) VP[x.id].miss = 1;
    }
  } finally {
    vocBusy = false;
  }
}

/** vocCheck: Megnézi, kell-e újraszámolni. */
function vocCheck() {
  clearTimeout(vocT);
  if (vocN().some((x) => !VP[x.id] || VP[x.id].sig != vocSig(x)))
    vocT = setTimeout(
      () =>
        vocAll($('en').hidden ? null : (p) => enSay('Számolom az éneket… ' + Math.round(p * 100) + '%')).then(() => {
          if (!$('en').hidden) enView();
        }),
      350,
    );
}

/** vocAdd: Új énekes sáv. */
function vocAdd(R, s, l, sg) {
  let i = 1;
  while (S.xt.some((x) => x.id == 'x' + i)) i++;
  if (i > 12) return null;
  const id = 'x' + i,
    v = 'v' + nid(),
    no = vocN().reduce((a, x) => (x.lp ? a : Math.max(a, x.no)), 0) + 1;
  VR[v] = R;
  S.xt = [
    ...S.xt,
    {
      id,
      role: 'lay',
      k: 'voc',
      no,
      name: 'Ének ' + no,
      E: [],
      L: l * 8,
      k0: S.key,
      v,
      bpm: S.bpm,
      pr: R.pr,
      sh: 0,
      tn: 't',
      fx: 'tiszta',
      sg: sg ? 1 : 0,
    },
  ];
  S.xi[id] = 'perc';
  S.xo[id] = 0;
  S[id] = true;
  S.mix[id] = 80;
  S.ch[id] = { pan: 0, lo: -2, mid: 0, hi: 2, rs: 70, es: 35 };
  delete S.gone[id];
  if (S.clips && sg) S.clips = [...S.clips, { t: id, p: S.pid, s, l, o: 0 }];
  return { id, v };
}
/* ablak */

/** enSay: Üzenet az Énekes sáv ablakban. */
const enSay = (t) => ($('enm').textContent = t),
  /** enSec: Melyik részre szól a felvétel. */
  enSec = () => {
    const song = !!(S.clips && S.clips.length),
      N = song ? lenOf('song') / 8 : S.bars;
    if (!song) return { s: 0, l: S.bars, sg: false };
    if (en.sec === '' || !S.sec || !S.sec[+en.sec]) return { s: 0, l: N, sg: true };
    const x = S.sec[+en.sec];
    return { s: x.s, l: x.l, sg: true };
  };

/** enView: Az Énekes sáv ablak kirajzolása. */
function enView() {
  if ($('en').hidden) return;
  const s = en.st,
    song = !!(S.clips && S.clips.length);
  $('ens').innerHTML = song
    ? '<option value="">Az egész dalra</option>' +
      (S.sec || [])
        .map(
          (x, i) => `<option value="${i}"${en.sec === String(i) ? ' selected' : ''}>${esc(x.n)}, ${mmss((x.s * 240) / S.bpm)}</option>`,
        )
        .join('')
    : `<option>A ${S.bars} ütemes loopra</option>`;
  $('ens').disabled = !!s;
  $('enh').textContent = en.hp ? 'Fülhallgató van rajtam' : 'Nincs fülhallgatóm';
  $('enh').classList.toggle('on', en.hp);
  $('enh').setAttribute('aria-pressed', en.hp);
  $('enr').hidden = en.no;
  $('enno').hidden = !en.no;
  $('enr').textContent = s == 'rec' ? 'KÉSZ' : s == 'ask' || s == 'work' ? '…' : 'FELVÉTEL';
  $('enr').classList.toggle('on', s == 'rec');
  $('enc').hidden = s != 'rec';
  $('enfl').hidden = !!s;
  if (!s)
    enSay(
      vocBusy
        ? 'Számolom az éneket…'
        : en.hp
          ? 'Válaszd ki, hová énekelsz, és nyomd meg a gombot. Két ütemmel előbb indul a zene.'
          : 'Fülhallgató nélkül a zene is rákerülhet a felvételre. Halkítsd le, vagy inkább tegyél be egyet.',
    );
  const O = (A, v) => A.map(([k, n]) => `<option value="${k}"${k == v ? ' selected' : ''}>${n}</option>`).join('');
  $('enl').innerHTML = vocN()
    .filter((x) => !x.lp)
    .map((x) => {
      const P = VP[x.id];
      return `<div class="env" data-v="${x.id}"><div class="row"><b>${esc(x.name)}</b><button data-e="play">${on ? 'STOP' : 'Meghallgatom'}</button></div>${P && P.miss ? '<p class="hlp">Ez a felvétel nincs ezen az eszközön.</p>' : ''}<div class="lbf"><label>Hangolás<select data-e="tn">${O(ENT, x.tn)}</select></label><label>Hatás<select data-e="fx">${O(ENF, x.fx)}</select></label></div><label class="enr2">Hangerő<input type="range" min="0" max="100" value="${S.mix[x.id]}" data-e="mix"></label><label class="enr2">Zengés<input type="range" min="0" max="100" value="${S.ch[x.id].rs}" data-e="rs"></label><div class="enq"><span>Időzítés: <b>${x.sh > 0 ? '+' : ''}${x.sh} ms</b></span><button data-e="sh" data-d="-20">Előbb</button><button data-e="sh" data-d="20">Később</button></div><div class="row"><button data-e="mute">${S[x.id] ? 'Némít' : 'Visszakapcsol'}</button><button data-e="del">Törlés</button></div></div>`;
    })
    .join('');
}

/** enOpen: Az Énekes sáv megnyitása. */
function enOpen() {
  if ($('jp') && !$('jp').hidden) jpClose();
  if (on) stop();
  $('en').hidden = false;
  $('en').scrollTop = 0;
  document.body.style.overflow = 'hidden';
  en.st = '';
  enView();
  enOld();
  vocCheck();
  $('enx').focus();
}

/** enFree: A mikrofon elengedése. */
function enFree() {
  const m = en.mic;
  en.mic = null;
  if (m) {
    try {
      m.p.onaudioprocess = null;
      m.p.disconnect();
      m.s.disconnect();
    } catch (e) {}
    m.str.getTracks().forEach((t) => t.stop());
    clearInterval(m.t);
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (e) {}
  }
}

/** enClose: Az Énekes sáv bezárása. */
function enClose() {
  if (en.st == 'rec') enStop(true);
  enFree();
  en.st = '';
  en.id = 0;
  if (on) stop();
  $('en').hidden = true;
  document.body.style.overflow = '';
}
/* felvétel: a mikrofon jele a lejátszás órájához igazítva kerül a helyére */

/** enRec: Ének felvétele a zenére. */
async function enRec() {
  if (en.st == 'rec') return enStop();
  if (en.st) return;
  if (S.xt.length >= 12) {
    toast('Több sáv már nem fér el.');
    return;
  }
  en.st = 'ask';
  const id = (en.id = Date.now());
  enSay('Engedélyezd a mikrofont.');
  enView();
  let str;
  if (on) stop();
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw { name: 'none' };
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'play-and-record';
    } catch (e) {}
    str = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: !en.hp, noiseSuppression: !en.hp, autoGainControl: false },
    });
  } catch (e) {
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (x) {}
    if (en.id != id) return;
    en.st = '';
    if (e && e.name == 'NotFoundError') {
      enView();
      return enSay('Nem találok mikrofont. Felvételt azért betölthetsz.');
    }
    en.no = !!window.claude;
    enView();
    if (!en.no) enSay('A böngésző nem engedte a mikrofont. Engedélyezd a címsor melletti ikonnál.');
    else enSay('Itt az app nem kapja meg a mikrofont.');
    return;
  }
  if (en.id != id || $('en').hidden) {
    str.getTracks().forEach((t) => t.stop());
    return;
  }
  audio();
  await ac.resume().catch(() => 0);
  let s;
  try {
    s = ac.createMediaStreamSource(str);
  } catch (e) {
    str.getTracks().forEach((t) => t.stop());
    en.st = '';
    enView();
    return enSay('Ez a böngésző nem tud zene közben felvenni. Próbáld Chrome-ban.');
  }
  const W = enSec(),
    p = ac.createScriptProcessor(4096, 1, 1),
    B = [],
    tr = str.getAudioTracks()[0],
    lat = (ac.outputLatency || ac.baseLatency || 0.03) + ((tr.getSettings && tr.getSettings().latency) || 0.02);
  S.mode = W.sg ? 'song' : 'part';
  let T0;
  S.solo = [];
  if (W.sg) {
    const a = Math.max(0, W.s - 2);
    if (!a && W.s < 1) {
      for (let i = 0; i < 4; i++) {
        const g = ac.createGain();
        g.gain.value = 0.5;
        g.connect(ac.destination);
        hit(ac, g, ac.currentTime + 0.15 + i * 2 * st(), i ? 2 : 3, 1);
      }
      const w = ac.currentTime + 0.15 + 8 * st();
      await new Promise((z) => setTimeout(z, (w - ac.currentTime - 0.09) * 1e3));
      if (en.id != id) {
        str.getTracks().forEach((t) => t.stop());
        return;
      }
    }
    play(a);
    const q0 = q[0];
    T0 = q0[1] + (W.s * 8 - q0[0]) * st();
  } else {
    play(0);
    T0 = q[0][1] + W.l * 8 * st();
  }
  const T1 = T0 + W.l * 8 * st();
  en.mic = { p, s, str, B, sr: ac.sampleRate, lat, T0, T1, W, lv: 0, clip: 0, n: 0 };
  en.st = 'rec';
  p.onaudioprocess = (e) => {
    const x = e.inputBuffer.getChannelData(0).slice(),
      t = e.playbackTime - (2 * x.length) / ac.sampleRate;
    let m = 0;
    for (const v of x) m = Math.max(m, Math.abs(v));
    const M = en.mic;
    if (!M) return;
    M.lv = m;
    if (m > 0.98) M.clip++;
    if (t > T0 - 1) B.push([t, x]);
  };
  s.connect(p);
  p.connect(ac.destination);
  tr.onended = () => {
    if (en.st == 'rec') enStop();
  };
  enView();
  en.mic.t = setInterval(() => {
    const M = en.mic;
    if (!M) return;
    const n = ac.currentTime;
    $('enc').firstChild.style.transform = `scaleX(${Math.min(1, M.lv * 1.3)})`;
    enSay(
      n < T0
        ? 'Kezdés: ' + Math.max(1, Math.ceil((T0 - n) / st() / 2))
        : `Felvétel, még ${mmss(Math.max(0, T1 - n))}.${M.clip > 2 ? ' Túl hangos, menj távolabb a mikrofontól.' : ''}`,
    );
    if (n > T1 + M.lat + 0.15 || !on) enStop();
  }, 100);
}

/** enStop: A felvétel lezárása. */
async function enStop(drop) {
  const M = en.mic;
  if (!M) return;
  const end = ac.currentTime;
  enFree();
  if (on) stop();
  if (drop) {
    en.st = '';
    return;
  }
  const sr = M.sr,
    pr = 0.5,
    len = Math.min(M.T1, end) - M.T0 + pr + 0.3;
  if (len < 1.2 || end < M.T0 + 0.5) {
    en.st = '';
    enView();
    return enSay('Ez túl rövid lett, próbáld újra.');
  }
  const x = new Float32Array(Math.ceil(len * sr));
  let pk = 0;
  for (const [t, c] of M.B) {
    const a = Math.round((t - M.lat - M.T0 + pr) * sr);
    for (let i = 0; i < c.length; i++) {
      const j = a + i;
      if (j >= 0 && j < x.length) {
        x[j] = c[i];
        pk = Math.max(pk, Math.abs(c[i]));
      }
    }
  }
  if (pk < 0.006) {
    en.st = '';
    enView();
    return enSay('Nem hallottam semmit. Nézd meg, jó mikrofon van-e kiválasztva.');
  }
  await enPut({ x, sr, pr }, M.W);
}

/** enPut: A felvétel sávra tétele. */
async function enPut(R, W) {
  en.st = 'work';
  enView();
  enSay('Leírom és hangolom…');
  push();
  const r = vocAdd(R, W.s, W.l, W.sg);
  if (!r) {
    en.st = '';
    enView();
    return enSay('Több sáv már nem fér el.');
  }
  let ok = true;
  try {
    await vocSave(r.v, R);
  } catch (e) {
    ok = false;
  }
  await vocAll((p) => enSay('Hangolom az éneket… ' + Math.round(p * 100) + '%'));
  keyM = {};
  draw();
  en.st = '';
  enView();
  enOld();
  if ($('en').hidden) return;
  play(W.sg ? Math.max(0, W.s - 1) : 0);
  enView();
  enSay(ok ? 'Kész, hallgasd meg. Ha csúszik, az Időzítésnél igazítsd.' : 'Kész, de megőrizni nem tudtam, csak most használható.');
}

/** enFile: Hangfájl betöltése énekként. */
async function enFile(f) {
  if (!f) return;
  en.st = 'work';
  enView();
  enSay('Beolvasom a felvételt…');
  try {
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext,
      ab = await f.arrayBuffer(),
      b = await new Promise((ok, no) => {
        const c = new O(1, 1, 44100),
          p = c.decodeAudioData(ab, ok, no);
        p && p.catch && p.catch(no);
      }),
      W = enSec(),
      sr = b.sampleRate,
      x = new Float32Array(b.length);
    for (let c = 0; c < b.numberOfChannels; c++) {
      const y = b.getChannelData(c);
      for (let i = 0; i < x.length; i++) x[i] += y[i] / b.numberOfChannels;
    }
    let pk = 0,
      a = 0;
    for (const v of x) pk = Math.max(pk, Math.abs(v));
    if (pk < 0.003) throw 0;
    while (a < x.length && Math.abs(x[a]) < pk * 0.1) a++;
    const pr = 0.5,
      n = Math.round((W.l * 8 * st() + pr + 0.3) * sr),
      o = new Float32Array(Math.min(n, x.length - a + Math.round(pr * sr)));
    for (let i = 0; i < o.length; i++) {
      const j = a - Math.round(pr * sr) + i;
      if (j >= 0 && j < x.length) o[i] = x[j];
    }
    await enPut({ x: o, sr, pr }, W);
  } catch (e) {
    en.st = '';
    enView();
    enSay('Ezt a felvételt nem tudom használni. MP3, WAV vagy M4A kell.');
  }
}
/* régi felvételek, amelyeket már egyik dal sem használ */

/** enOld: Nem használt felvételek. */
async function enOld(del) {
  try {
    const K = await vdo('readonly', (s) => s.getAllKeys()),
      J = JSON.stringify([S, typeof GH != 'undefined' ? GH : 0, lib]),
      L = K.filter((k) => !J.includes(k));
    if (del) {
      await vdo('readwrite', (s) => {
        let q;
        for (const k of L) {
          delete VR[k];
          q = s.delete(k);
        }
        return q || s.count();
      });
      toast('A nem használt felvételeket töröltem.');
      return enOld();
    }
    $('eno').hidden = !L.length;
    $('eno').textContent = `Nem használt felvételek törlése (${L.length})`;
  } catch (e) {}
}
$('enx').onclick = enClose;
$('enr').onclick = enRec;
$('ens').onchange = (e) => (en.sec = e.target.value);
$('enh').onclick = () => {
  en.hp = !en.hp;
  enView();
};
$('enf').onchange = (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  enFile(f);
};
$('eno').onclick = (e) => {
  if (sure(e.target)) enOld(true);
};
$('enl').addEventListener('click', (e) => {
  const b = e.target.closest('button'),
    c = e.target.closest('.env');
  if (!b || !c) return;
  const id = c.dataset.v,
    x = vocOf(id),
    k = b.dataset.e;
  if (!x) return;
  if (k == 'play') {
    if (on) stop();
    else {
      const z = (S.clips || []).find((q) => q.t == id);
      S.mode = x.sg && z ? 'song' : 'part';
      play(x.sg && z ? Math.max(0, z.s - 1) : 0);
    }
    enView();
  }
  if (k == 'sh') {
    push();
    S.xt = S.xt.map((y) => (y.id == id ? { ...y, sh: Math.max(-480, Math.min(1000, (y.sh || 0) + +b.dataset.d)) } : y));
    keyM = {};
    if (on) bus.cut(next);
    draw();
    enView();
  }
  if (k == 'mute') {
    S[id] = !S[id];
    bus && bus.set();
    draw();
    enView();
  }
  if (k == 'del' && sure(b)) {
    push();
    delTrack(id);
    keyM = {};
    draw();
    enView();
    enOld();
    toast('Töröltem. A Vissza gomb visszahozza.');
  }
});
$('enl').addEventListener('change', (e) => {
  const c = e.target.closest('.env'),
    k = e.target.dataset.e;
  if (!c || !/^(tn|fx)$/.test(k)) return;
  push();
  const id = c.dataset.v,
    v = e.target.value;
  S.xt = S.xt.map((y) => (y.id == id ? { ...y, [k]: v } : y));
  draw();
  enView();
});
$('enl').addEventListener('input', (e) => {
  const c = e.target.closest('.env'),
    k = e.target.dataset.e;
  if (!c || e.target.type != 'range') return;
  const id = c.dataset.v;
  if (k == 'mix') S.mix[id] = +e.target.value;
  else S.ch[id].rs = +e.target.value;
  bus && bus.set();
  clearTimeout(en.dt);
  en.dt = setTimeout(draw, 300);
});
