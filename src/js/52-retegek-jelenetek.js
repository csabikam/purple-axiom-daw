let LPR = null;
/* egy réteg egy lépése: ütés, hang, akkord, basszus vagy effekt */

/** layVoice: Egy réteg egy lépésének megszólaltatása. */
function layVoice(c, B, T, i, t0, left) {
  const x = layOf(T);
  if (!x) return;
  const o = B.T[T],
    z = i % x.L,
    q = instOf(T),
    I = q == 'my' ? 'my:' + T : q,
    sh = ((((S.key - x.k0) % 12) + 18) % 12) - 6;
  for (const e of x.E) {
    const f = e[0] - z;
    if (f < 0 || f >= 1) continue;
    const t = f ? t0 + st() / 2 + sw(i) / 2 : t0 + sw(i),
      k = e[1],
      v = e[2];
    if (k == 'd') hit(c, o, t, v, e[3] || 1);
    else if (k == 'p') phit(c, o, t, v, 1.4);
    else if (k == 'c') crash(c, o, t, 0.24);
    else if (k == 'r') for (let u = 0; u < 4; u++) hit(c, o, t + (u * st()) / 2, 1, 0.4 + u * 0.16);
    else if (k == 'x') {
      sweep(c, o, t, 1.8, 7000, 900, 0.3, 0.001);
      crash(c, o, t, 0.26);
      hit(c, o, t, 0);
    } else if (k == 'b') {
      if (S.bg.on) bvoice(c, o, { m: 36 + (S.key % 12) + (S.bg.p.oct || 0) * 12, pr: null, e: 4, acc: true }, t);
      else tone(c, o, 36 + (S.key % 12), t, 0.5, S.ubass ? 'my:bass' : 'bass', 0.5, 1);
    } else if (k == 'n') tone2(T, c, o, v + sh, t, Math.min(e[3] || 1, Math.max(0.5, left)) * st(), I, 0.5, 1);
    else if (k == 'a') {
      const V = I.slice(0, 2) == 'my' || I == 'pad' ? 0.17 : 0.21,
        r = 48 + ((S.key + par()[v % 7]) % 12);
      chNotes(v, e[3]).forEach((m) => tone2(T, c, o, m, t, 0.9, I, V, 1));
      tone2(T, c, o, r, t, 0.9, I, V * 0.8, 1);
    }
  }
}
/* új, üres réteg a mostani hanggal; dalban végig szól, a Dal fülön vágható */

/** lpMake: Új réteg sáv létrehozása. */
function lpMake(k, E, L) {
  if (S.xt.length >= 8) return null;
  let i = 1;
  while (S.xt.some((x) => x.id == 'x' + i)) i++;
  const id = 'x' + i,
    nr = layN().reduce((a, x) => Math.max(a, x.no), 0) + 1,
    m = k == 'mel' ? 'mel' : 'acc',
    my = k != 'drum' && inUse(m);
  S.xt = [
    ...S.xt,
    { id, role: 'lay', k, no: nr, name: `${nr}. réteg, ${{ drum: 'dob', acc: 'akkord', mel: 'hang' }[k]}`, E, L, k0: S.key },
  ];
  S.xi[id] = k == 'drum' ? 'perc' : my ? 'my' : k == 'acc' ? S.ainst : S.inst;
  S.xo[id] = 0;
  S[id] = true;
  S.mix[id] = S.mix[k == 'drum' ? 'drum' : m] || 65;
  S.ch[id] = { ...CH0.mel, ...clone(S.ch[k == 'drum' ? 'drum' : m] || {}) };
  if (my) {
    S.sys[id] = clone(patch(m));
    S.sns[id] = '';
  }
  delete S.gone[id];
  if (S.clips) S.clips = [...S.clips, { t: id, p: S.pid, s: 0, l: Math.ceil(lenOf('song') / 8), o: 0 }];
  return id;
}
/* felvétel: a következő ütem elejétől egy kör, utána magától leáll */

/** lpGo: Réteg felvételének indítása vagy leállítása. */
function lpGo() {
  if (LPR) return lpEnd(true);
  if (S.xt.length >= 8) {
    toast('Több sáv már nem fér el. Törölj egy réteget.');
    return;
  }
  if (rec) recSet(false);
  if (jpM == 'sc') {
    jpM = 'drum';
    jpView();
  }
  if (cqOn) cqSet(false);
  push();
  if (!on) play(S.mode == 'song' ? cur0 : 0);
  const k = jpM,
    L = Math.min(32, S.bars * 8),
    id = lpMake(k, [], L);
  keyM = {};
  draw();
  bus && bus.set();
  const a = q[0] || [0, ac.currentTime + 0.08],
    G = a[0] + (ac.currentTime - a[1]) / st(),
    P = Math.ceil((G + 1.5) / 8) * 8;
  LPR = { id, k, L, t0: a[1] + (P - a[0]) * st(), n: 0 };
  jpSync();
}

/** lpLog: Játszott ütés vagy hang beírása a rétegbe. */
function lpLog(k, t) {
  if (!LPR || LPR.k != jpM) return;
  const d = (t - LPR.t0) / st(),
    p = capPos(t);
  if (p == null || d < -0.3 || d >= LPR.L - 0.24) return;
  const x = layOf(LPR.id);
  if (!x) return;
  const s = (((Math.round(p * 2) / 2) % x.L) + x.L) % x.L,
    v = k.slice(1),
    e =
      k[0] == 'd'
        ? /^\d$/.test(v)
          ? [s, 'd', +v]
          : v == 'g'
            ? [s, 'd', 1, 0.35]
            : v[0] == 'p'
              ? [s, 'p', +v[1]]
              : [s, v]
        : k[0] == 'a'
          ? [s, 'a', +k[1], k[2] == '1' ? 1 : 0]
          : [s, 'n', jpN(+v), Math.max(1, Math.round(0.5 / st()))];
  if (x.E.some((y) => y[0] == s && y[1] == e[1] && y[2] == e[2])) return;
  x.E = [...x.E, e];
  LPR.n++;
  touch(x.id);
  keyM = {};
}

/** lpEnd: A réteg felvételének lezárása. */
function lpEnd(m) {
  const R = LPR;
  if (!R) return;
  LPR = null;
  const x = layOf(R.id);
  if (!x) return;
  if (!x.E.length) {
    delTrack(R.id);
    toast(m ? 'A réteg felvétele leállt.' : 'Ebben a körben nem játszottál semmit.');
  } else {
    CL = [];
    CD = [];
    toast(`Kész: ${x.name}. Szól tovább, jöhet a következő.`);
  }
  keyM = {};
  draw();
  bus && bus.set();
  jpSync();
}

/** lpDel: Az utolsó réteg törlése. */
function lpDel() {
  const L = layN(),
    x = L[L.length - 1];
  if (!x) return;
  push();
  if (LPR) LPR = null;
  delTrack(x.id);
  keyM = {};
  if (bus && bus.cov) bus.cut(next);
  draw();
  jpSync();
  toast(`${x.name} törölve. A Vissza gomb visszahozza.`);
}

/** lpView: Rétegek gombjai. */
function lpView() {
  const L = layN(),
    h = L.map(
      (x) =>
        `<button data-ly="${x.id}" class="${hear(x.id) ? 'on' : ''}" aria-pressed="${!!hear(x.id)}" aria-label="${x.name}, be vagy ki">${x.no}. ${{ drum: 'dob', acc: 'akk.', mel: 'hang' }[x.k]}</button>`,
    ).join('');
  if ($('lpl').innerHTML != h) $('lpl').innerHTML = h;
  $('lpz').hidden = !L.length;
  const b = $('lpb');
  b.classList.toggle('on', !!LPR);
  b.textContent = LPR ? 'Leállítom' : '+ Réteg';
}
$('lpb').onclick = lpGo;
$('lpz').onclick = lpDel;
$('lpl').onclick = (e) => {
  const t = e.target.dataset.ly;
  if (!t) return;
  S.solo = [];
  S[t] = !S[t];
  bus && bus.set();
  draw();
  lpView();
};
/* jelenetek: ütemre váltó összeállítások; a lejátszott sorrend dallá menthető */
const JSC = [
  ['Csak dob', 'd'],
  ['Dob és basszus', 'db'],
  ['Alap', 'dba'],
  ['Minden szól', 'dbam'],
  ['Kiállás', 'am'],
  ['Csak dallam', 'm'],
  ['Felépítés', 'amp'],
  ['Drop', 'dbam'],
  ['Csak a dob és a rétegeid', 'd'],
];
let scN = -1,
  scQ = -1,
  scB = -1,
  scL = null,
  scLog = [],
  scWas = '',
  scHold = false;

/** scGrp: Melyik hangszercsoportba tartozik a sáv. */
const scGrp = (t) => {
    const x = S.xt.find((x) => x.id == t) || {};
    return t == 'drum' || (x.role == 'lay' && x.k == 'drum')
      ? 'd'
      : x.role == 'perc'
        ? 'p'
        : t == 'bass'
          ? 'b'
          : t == 'acc' || x.role == 'arp' || x.k == 'acc'
            ? 'a'
            : 'm';
  },
  /** scT: Egy jelenetben szóló sávok. */
  scT = (n) =>
    TR.map((x) => x[0]).filter((t) => {
      const g = scGrp(t);
      return !S.gone[t] && ((n == 8 && layOf(t)) || JSC[n][1].includes(g) || (g == 'p' && JSC[n][1].includes('d')));
    });
/* minden ütem elején: a kért jelenet életbe lép, és bekerül a naplóba */

/** scBar: Jelenetváltás az ütem elején. */
function scBar() {
  if (scB >= 32) {
    scB = -1;
    if (scQ < 0) scQ = 7;
  }
  if (scQ >= 0) {
    if (scN < 0) {
      scWas = S.mode;
      scLog = [];
      const D = S.parts.find((p) => p.name == 'Drop') || S.parts.find((p) => /^(Drop|Refrén|Téma)/.test(p.name));
      if (S.mode == 'song' && D && !S.zero) goPart(D.id);
      S.mode = 'part';
      keyM = {};
      pos %= S.bars * 8;
      setTimeout(() => {
        draw();
        jpView();
      }, 0);
    }
    scN = scQ;
    scQ = -1;
    scB = scN == 6 ? 0 : -1;
    bus.cut(next);
    if (scN == 7) {
      sweep(ac, bus.T.drum, next, 1.8, 7000, 900, 0.3, 0.001);
      crash(ac, bus.T.drum, next, 0.26);
    } else if (scN == 3) crash(ac, bus.T.drum, next, 0.2);
    setTimeout(jpSync, Math.max(0, (next - ac.currentTime) * 1e3));
  }
  if (scN < 0) return;
  const T = scT(scN);
  scL = T.map((t) => ({ t, p: S.pid, s: 0, l: S.bars, o: 0, nv: 1 }));
  if (scLog.length < 400)
    scLog.push({
      n: scN,
      b: scB,
      T: T.filter((t) => hear(t) && (!layOf(t) || ((vocOf(t) ? !vocOf(t).sg : layOf(t).E.length) && !(LPR && LPR.id == t)))),
      p: S.pid,
      h: ((pos / 8) | 0) % S.bars,
    });
}

/** scOff: Kilépés a jelenetekből. */
function scOff() {
  if (scHold) return;
  const w = scWas;
  scN = scQ = scB = -1;
  scL = null;
  scWas = '';
  if (w == 'song' && S.clips && S.mode == 'part') {
    S.mode = 'song';
    setTimeout(draw, 0);
  }
}

/** scGo: Jelenet kérése. */
function scGo(i) {
  if (on) {
    scQ = i;
    jpSync();
    return;
  }
  const k = scLog;
  scOff();
  scLog = k;
  scQ = i;
  scHold = true;
  try {
    play(0);
  } finally {
    scHold = false;
  }
  jpSync();
}
/* a jelenetekkel eljátszott sorrendből teljes dal */

/** scSave: Az eljátszott jelenetekből dal. */
function scSave() {
  const R = scLog.slice();
  if (R.length < 4) {
    toast('Játssz legalább négy ütemet a jelenetekkel.');
    return;
  }
  ghKeep();
  nuSave();
  if (on) stop();
  scOff();
  push();
  const K = [],
    sec = [],
    op = {},
    ids = new Set(TR.map((x) => x[0]));
  let a = 0;
  R.forEach((x, i) => {
    const y = R[i - 1];
    if (!y || y.n != x.n || (x.n == 6 && x.b == 0) || (x.n == 7 && y.n == 6)) {
      sec.push({ n: JSC[x.n][0], s: i, l: 1 });
      if (x.n == 6) K.push({ t: 'fx', p: 'rise', s: i, l: Math.min(4, R.length - i), o: 0, _: 1 });
      if (x.n == 7) K.push({ t: 'fx', p: 'boom', s: i, l: 1, o: 0 });
    } else sec[sec.length - 1].l++;
    for (const t in op)
      if (!x.T.includes(t) || op[t].p != x.p || (y && y.n != x.n)) {
        K.push(op[t]);
        delete op[t];
      }
    for (const t of x.T)
      if (ids.has(t) && S.parts.some((p) => p.id == x.p)) {
        if (op[t]) op[t].l++;
        else op[t] = { t, p: x.p, s: i, l: 1, o: x.h };
      }
  });
  for (const t in op) K.push(op[t]);
  for (const k of K) {
    if (k._) {
      delete k._;
      const z = R.slice(k.s, k.s + 4).findIndex((x) => x.n != 6);
      if (z > 0) k.l = z;
    }
    if (k.t == 'drum' && k.l >= 8) k.f = 1;
  }
  crashAll(K, sec);
  S.zero = 0;
  S.clips = K;
  S.sec = sec;
  S.env = {};
  S.mode = 'song';
  S.loop = true;
  S.fs = rnd(997);
  S.tr = {};
  S.pz = Math.max(7, Math.min(14, S.pz));
  selC = -1;
  cur0 = 0;
  keyM = {};
  scLog = [];
  ghAdd();
  ghKeep();
  ghSave();
  draw();
  ghView();
  jpClose();
  play(0);
  toast(`Kész a dalod: ${R.length} ütem, ${sec.length} rész. A Dal fülön igazíthatsz rajta.`);
}
