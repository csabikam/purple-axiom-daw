/* minden mentéskor összeveti az állapotot az előzővel: ha a zene változott, az egy visszavonható lépés */
let hist = { json: null, can: null },
  same = false,
  recIn = false;
const VN = { kezdes: 'Kezdés', dallam: 'Dallam', dobok: 'Dobok', basszus: 'Basszus', szinti: 'Szinti', mixer: 'Mixer', dalok: 'Dal' };

/** urView: A Vissza és Előre gomb állapota. */
const urView = () => {
  $('undo').disabled = !past.length;
  $('redo').disabled = !fut.length;
};

/** keep: Automatikus mentés, és ha a zene változott, új visszavonható lépés. */
const keep = () => {
  const json = JSON.stringify(S, (k, v) => (k == 'sk' ? undefined : v));
  try {
    localStorage.setItem('dallam1', json);
  } catch (e) {}
  keyM = {};
  pumpT = Math.max(pumpT, performance.now() + 350);
  liveT.any = performance.now();
  if (json == hist.json) return;
  const can = canon();
  if (hist.can && can != hist.can && !same && !(rec && recIn)) {
    past.push([hist.json, location.hash.slice(3) || 'kezdes']);
    if (past.length > 100) past.shift();
    fut = [];
    same = true;
    setTimeout(() => (same = false), 0);
    if (rec) recIn = true;
  }
  hist = { json, can };
  urView();
};
let tmr;
/** toast: Rövid felugró üzenet. */
const toast = (t) => {
  $('toast').textContent = t;
  $('toast').hidden = false;
  clearTimeout(tmr);
  tmr = setTimeout(() => ($('toast').hidden = true), 2200);
};

/** step: Visszavonás vagy újra egy lépéssel. */
function step(from, to, w) {
  if (!from.length) return;
  dispatchEvent(new Event('axh'));
  if (rec) recSet(false);
  const [j, v] = from.pop();
  to.push([hist.json, v]);
  S = JSON.parse(j);
  keyM = {};
  if (bus && bus.cov) bus.cut();
  selC = -1;
  hist = { json: j, can: null };
  hist.can = canon();
  draw();
  if (bus) {
    bus.set();
    Object.keys(bus.T).concat('master').forEach(rewire);
  }
  toast(w + ': ' + (VN[v] || '') + ' fül. Visszaléphetsz még ' + past.length + ' lépést.');
}

/** setK: Szintitekerő értékének beállítása. */
const setK = (k, v) => {
  const [, , lo, hi] = KA[k];
  v = Math.max(lo, Math.min(hi, Math.round(v)));
  if (v == S.sy[k]) return;
  S.sy[k] = v;
  touch(S.et);
  keyM = {};
  S.sn = '';
  synView();
};

/** demo: Próbahang a szintihez. */
const demo = (m) => {
  if (on) return;
  audio();
  pv = pv || mkbus(ac, true);
  pv.set();
  synth(ac, pv.T[S.et] || pv.T.mel, m || (S.sy.o1 < 0 ? 55 : 60), ac.currentTime + 0.02, 0.7, 0.45);
};
let kd = null;
$('sg').onpointerdown = (e) => {
  const l = e.target.closest('.kn');
  if (!l) return;
  const k = l.dataset.k;
  kd = { k, y: e.clientY, v: S.sy[k] };
  l.setPointerCapture(e.pointerId);
};
$('sg').onpointermove = (e) => {
  if (kd) {
    const [, , lo, hi] = KA[kd.k];
    setK(kd.k, kd.v + ((kd.y - e.clientY) / 150) * (hi - lo));
  }
};

/** kup: A tekerő elengedése: ment és megszólal. */
const kup = () => {
  if (kd) {
    if (S.sy[kd.k] != kd.v) {
      keep();
      demo();
    }
    kd = null;
  }
};
$('sg').onpointerup = kup;
$('sg').onpointercancel = kup;
let lt = 0,
  lk = '';
$('sg').addEventListener('click', (e) => {
  const l = e.target.closest('.kn');
  if (!l) return;
  const n = Date.now();
  if (n - lt < 350 && lk == l.dataset.k) {
    setK(lk, SY0[lk]);
    keep();
  }
  lt = n;
  lk = l.dataset.k;
});
$('sg').oninput = (e) => {
  const l = e.target.closest('.kn');
  if (l) {
    setK(l.dataset.k, +e.target.value);
    keep();
  }
};
$('sg').onchange = (e) => {
  const z = e.target.dataset.z;
  if (z) {
    S.sy[z] = e.target.value;
    S.sn = '';
    synView();
    keep();
    demo();
  }
};
$('sp').onchange = (e) => {
  const v = e.target.value,
    q = v.split(':');
  if (q[0] == 'c') return useB(+q[1], +q[2]);
  const u = lib.find((x) => 'u:' + x.id == v);
  let p = SP[v];
  if (u)
    try {
      p = [u.name, JSON.parse(u.json)];
    } catch (x) {}
  if (p) {
    S.sy = { ...SY0, ...p[1] };
    S.sn = e.target.value;
    useT();
    draw();
    demo();
  }
};
$('rnd').onclick = () => {
  const q = (a, b) => a + rnd(b - a + 1),
    w = Object.keys(WT);
  S.sy = {
    ...SY0,
    t1: pick(w),
    p1: q(0, 100),
    u1: q(1, 5),
    d1: q(5, 50),
    o1: pick([0, 0, 0, -1]),
    t2: pick(w),
    p2: q(0, 100),
    l2: pick([0, 40, 60]),
    u2: q(1, 3),
    o2: pick([-1, 0, 0, 1]),
    sub: pick([0, 0, 30]),
    drv: pick([0, 0, 20, 45]),
    fc: q(40, 95),
    fr: q(0, 60),
    fe: pick([0, 0, 30, 60]),
    fd: q(20, 60),
    a: pick([0, 0, 0, 25]),
    d: q(25, 70),
    s: pick([0, 40, 80, 100]),
    r: q(10, 45),
    lt: pick(['fc', 'wt', 'wt', 'vol']),
    lr: pick(['1/1', '1/2', '1/4', '1/8']),
    ld: pick([0, 30, 60]),
  };
  S.sn = '';
  useT();
  draw();
  demo();
};
$('et').onclick = (e) => {
  if (e.target.dataset.t) {
    edit(e.target.dataset.t);
    draw();
  }
};
let pkey = '';
/** piano: Az alsó zongora billentyűi. */
function piano() {
  const nw = innerWidth < 640 ? 10 : innerWidth < 1000 ? 15 : 19,
    key = [nw, S.key, S.scale].join();
  if (key == pkey) return;
  pkey = key;
  const NN = ['C', 'Cisz', 'D', 'Disz', 'E', 'F', 'Fisz', 'G', 'Gisz', 'A', 'B', 'H'],
    w = [],
    b = [];
  for (let n = 0; w.length < nw; n++) {
    const bl = [1, 3, 6, 8, 10].includes(n % 12),
      s = inS(n % 12) ? ' sc' : '';
    if (bl) b.push([n, w.length, s]);
    else w.push([n, s]);
  }
  $('pno').innerHTML =
    w.map(([n, s]) => `<button class="wk${s}" data-n="${n}" aria-label="${NN[n % 12]}"></button>`).join('') +
    b
      .filter((x) => x[1] < nw)
      .map(
        ([n, i, s]) =>
          `<button class="bk${s}" data-n="${n}" style="left:${((i - 0.31) * 100) / nw}%;width:${62 / nw}%" aria-label="${NN[n % 12]}"></button>`,
      )
      .join('');
}

/** pnSet: A zongora megjelenítése vagy elrejtése. */
const pnSet = (z) => {
  document.body.classList.toggle('pn', z);
  try {
    localStorage.setItem('axiom-zongora', z ? 1 : 0);
  } catch (e) {}
};
{
  let z = true;
  try {
    z = localStorage.getItem('axiom-zongora') != '0';
  } catch (e) {}
  document.body.classList.toggle('pn', z);
}
$('phide').onclick = () => {
  pnSet(false);
  (vt || vd) && draw();
};
