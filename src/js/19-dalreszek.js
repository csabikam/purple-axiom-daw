/* részek és dal */
const PK = ['pb', 'bars', 'chords', 'cx', 'notes', 'xn', 'beat', 'kit', 'dv', 'di', 'bs', 'ap', 'bp', 'bq', 'style', 'tr', 'fx'],
  /** PD: Egy rész adatai az azonosítója alapján. */
  PD = (id) => (id == S.pid ? S : (S.parts.find((p) => p.id == id) || {}).d);

/** inPart: Egy művelet futtatása úgy, mintha az adott rész lenne megnyitva. */
const inPart = (id, fn) => {
  if (id == S.pid) return fn();
  const d = PD(id);
  if (!d) return;
  const o = S;
  S = { ...S, tr: {}, fx: '', ...d };
  try {
    return fn();
  } finally {
    S = o;
  }
};

/** tick: Az ütemező: kicsivel előre beütemezi a következő hangokat. */
function tick() {
  while (on && next < ac.currentTime + (eco ? 0.45 : 0.3)) {
    if (jmp != null && pos % Math.max(1, QU[S.qz]) == 0) {
      pos = jmp;
      jmp = null;
      bus.cut(next);
    }
    if (pos % 8 == 0 && (scQ >= 0 || scN >= 0 || scB >= 0)) {
      if (scN >= 0 && pos >= lenOf(S.mode)) {
        pos = 0;
        if (bus.cov) bus.cov = {};
      }
      scBar();
    }
    if (pos >= lenOf(S.mode)) {
      if (!S.loop) {
        const e = (next - ac.currentTime) * 1e3 + 300;
        clearInterval(timer);
        timer = setTimeout(() => {
          stop();
          cur0 = 0;
          skView(0);
        }, e);
        return;
      }
      pos = 0;
      if (bus.cov) bus.cov = {};
    }
    menv(bus, pos, next, S.mode == 'song');
    for (const k of scL || plOf(S.mode))
      if (!(cqOn && (k.t == 'mel' || (S.xt.find((x) => x.id == k.t) || {}).role == 'ctr'))) clipStep(ac, bus, k, pos, next);
    if (scB >= 0 && scB < 32) rise(ac, bus, scB++, next, 32);
    if (cqOn) cqStep(pos, next);
    q.push([pos, next]);
    next += st();
    pos++;
  }
}

/** fxTail: Mennyi ideig csengenek le az effektek. */
const fxTail = () =>
  Math.min(
    9,
    Math.max(
      2.5,
      ...Object.values(S.fxc)
        .flat()
        .filter((f) => f.on)
        .map((f) =>
          f.t == 'rev'
            ? revLen({ ...FC0('rev'), ...f.p }) + 0.3
            : f.t == 'delay'
              ? Math.min(
                  8,
                  (dSec(f.p.tm || '1/8P') * 2 * Math.log(0.02)) / Math.log(Math.max(0.05, ((f.p.fb == null ? 45 : f.p.fb) / 100) ** 2)) +
                    0.5,
                )
              : 0,
        ),
    ),
  );
let obus = [];
/** rebus: A keverő újraépítése. */
function rebus() {
  const o = bus;
  if (o) {
    if (on && next > ac.currentTime) {
      o.cut(next);
      obus.push(o);
      const w = (next - ac.currentTime) * 1e3;
      setTimeout(() => o.main(0, ac.currentTime + 0.01), w + 900);
      setTimeout(() => {
        if (obus.includes(o)) {
          o.disconnect();
          obus = obus.filter((x) => x != o);
        }
      }, w + 1250);
    } else o.disconnect();
  }
  bus = mkbus(ac);
}
/* a dallamrács követi a dalt: mindig az a rész van nyitva, ami szól; szerkesztéskor megáll, hogy ne ugorjon el */
let foll = true;
/** folV: A „Követi a lejátszást” gomb felirata. */
function folV(n) {
  const b = $('folb'),
    t = foll ? 'Követi a lejátszást' : n ? 'Most szól: ' + n + '. Ugrás oda' : 'Kövesse a lejátszást';
  if (b.textContent != t) {
    b.textContent = t;
    b.classList.toggle('on', foll);
    b.setAttribute('aria-pressed', foll);
  }
}

/** folSet: A követés be- és kikapcsolása. */
const folSet = (z) => {
  foll = z;
  folV();
};
folV();
$('folb').onclick = () => folSet(!foll);
for (const t of ['dallam', 'dobok', 'basszus'])
  document.querySelector(`#tabs [data-tab=${t}]`).addEventListener('click', () => folSet(true));
let folH = 0;
/** folE: Szerkesztéskor leállítja a követést. */
const folE = (e) => {
  if (
    on &&
    foll &&
    e.target.id != 'vdb' &&
    e.target.id != 'lz' &&
    e.target.closest('button,select,input') &&
    (e.type == 'click' || e.target.tagName == 'SELECT')
  )
    folSet(false);
};
addEventListener('pointerdown', () => (folH = performance.now()), true);
for (const i of ['dobok', 'bsq', 'bpt']) for (const v of ['click', 'focusin']) $(i).addEventListener(v, folE, true);

/** folT: Melyik sáv van nyitva a látható fülön. */
const folT = () => ($('dr').offsetParent ? 'drum' : $('bsq').offsetParent ? 'bass' : S.nt);
{
  let x = 0,
    y = 0;
  const s = $('sc');
  s.addEventListener(
    'touchstart',
    (e) => {
      x = e.touches[0].clientX;
      y = e.touches[0].clientY;
    },
    { passive: true },
  );
  s.addEventListener(
    'touchmove',
    (e) => {
      const a = Math.abs(e.touches[0].clientX - x);
      if (on && foll && !vt && a > 24 && a > 2 * Math.abs(e.touches[0].clientY - y)) folSet(false);
    },
    { passive: true },
  );
  $('ch').addEventListener('pointerdown', () => on && folSet(false));
}

/** folK: A szóló rész megnyitása követés közben. */
function folK(G) {
  const C = clipsNow().filter((k) => k.t != 'fx' && G >= k.s * 8 && G < (k.s + k.l) * 8),
    T = folT(),
    w = C.find((k) => k.t == T) || C[0];
  if ($('pb').offsetParent) {
    if (foll && w && w.p != S.pid && !nd && performance.now() - folH > 500) {
      goPart(w.p);
      draw();
    }
    const o = w && w.p != S.pid && S.parts.find((p) => p.id == w.p);
    folV(o ? o.name : '');
  }
  return C.find((k) => k.p == S.pid && k.t == T) || C.find((k) => k.p == S.pid);
}

/** frame: Képkockánként fut lejátszáskor: tűk, számláló, látvány. */
function frame() {
  meters();
  if (!on) return;
  while (q.length > 1 && q[1][1] <= ac.currentTime) q.shift();
  if (q[0] && q[0][1] <= ac.currentTime) {
    const fr = (ac.currentTime - q[0][1]) / st();
    let G = q[0][0],
      vis = true;
    const song = S.mode == 'song';
    if (!song) folV();
    secNow(song ? G : -1);
    vizFrame(G + Math.min(fr, 1));
    skView(G + Math.min(fr, 1));
    if (song) {
      const e = $('evp');
      if (e) {
        e.setAttribute('transform', `translate(${X((G + fr) / 8)} 0)`);
        e.setAttribute('opacity', 1);
      }
    }
    if (song) {
      const P = $('pch'),
        X = ((G + Math.min(fr, 1)) / 8) * S.pz;
      if (P) {
        P.style.opacity = 1;
        P.style.transform = `translateX(${X}px)`;
        const w = $('pw'),
          v = w.clientWidth - 76;
        if (v > 0 && w.dataset.hold != '1' && (X < w.scrollLeft - 2 || X > w.scrollLeft + v - 16)) w.scrollLeft = Math.max(0, X - 20);
      }
      const k = folK(G);
      vis = !!k;
      if (k) G = (G - k.s * 8 + (k.o || 0) * 8) % (S.bars * 8);
    }
    ghMove('dr', G + Math.min(fr, 1), vis);
    ghMove('pcr', G + Math.min(fr, 1), vis);
    ghMove('bsq', G + Math.min(fr, 1), vis && S.bg.on);
    const h = $('head');
    if (!vis) h.style.opacity = 0;
    else {
      const x = Math.min(G + fr, S.bars * 8) * cw;
      h.style.opacity = 1;
      h.style.transform = `translate${vt ? 'Y' : 'X'}(${x}px)`;
      if (vt) {
        if (foll && S.zoom > 1 && $('sc').offsetParent) {
          const y = h.getBoundingClientRect().top,
            a = $('topb').offsetHeight + 30,
            b = $('bot').getBoundingClientRect().top - 20;
          if (y < a || y > b) scrollBy(0, y - a - 10);
        }
      } else {
        const s = $('sc'),
          v = s.clientWidth - 44;
        if (foll && s.scrollWidth > s.clientWidth + 4 && (x < s.scrollLeft - 2 || x > s.scrollLeft + v - 20))
          s.scrollLeft = Math.max(0, x - 10);
      }
    }
  }
  requestAnimationFrame(frame);
}
const PI = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M6 3l15 9-15 9z"/></svg>PLAY',
  SI = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M5 5h14v14H5z"/></svg>STOP';

/** btnP: A Play és Stop gomb kinézete. */
function btnP(z) {
  for (const i of ['play2', 'vplay']) {
    const b = $(i);
    if (b) {
      b.innerHTML = z ? SI : PI;
      b.classList.toggle('go', z);
      b.setAttribute('aria-label', z ? 'Stop, most szól' : 'Play, most áll');
    }
  }
}
setInterval(() => {
  if ($('trk').offsetParent) tkSync();
}, 150);

/** replay: Újraindítás változtatás után, ha nem a dal szól. */
function replay() {
  if (on && S.mode == 'song') return bus.set();
  S.mode = 'part';
  partBar();
  play();
}

/** play: Lejátszás a megadott ütemtől. */
function play(from = 0) {
  audio();
  const rc = rec;
  rec = false;
  stop();
  rec = rc;
  bus = mkbus(ac);
  on = true;
  pos = from * 8;
  if (pos >= lenOf(S.mode)) pos = 0;
  q = [];
  next = ac.currentTime + 0.08;
  btnP(true);
  timer = setInterval(tick, 60);
  tick();
  requestAnimationFrame(frame);
}

/** stop: Leállítás. */
function stop() {
  folV();
  jmp = null;
  if (LPR) lpEnd(true);
  scOff();
  obus.forEach((o) => o.disconnect());
  obus = [];
  if ($('secs')) secNow(-1);
  if (rec) recSet(false);
  on = false;
  if ($('pch')) $('pch').style.opacity = 0;
  clearInterval(timer);
  clearTimeout(timer);
  if (bus) {
    bus.disconnect();
    bus = null;
  }
  btnP(false);
  /* teljes képernyőn megállás után a mozgó előnézet folytatja */
  if (!$('vo').hidden) setTimeout(() => !on && !$('vo').hidden && vRest(), 0);
  const h = $('head');
  if (h) h.style.opacity = 0;
  document.querySelectorAll('.gh').forEach((x) => (x.style.opacity = 0));
}
let pv;
/** peek: Egy rácshang meghallgatása. */
const peek = (r) => {
  if (on) return;
  audio();
  pv = pv || mkbus(ac, true);
  pv.set();
  const q = instOf(S.nt);
  tone2(S.nt, ac, pv.T[S.nt], midi(r), ac.currentTime + 0.01, 0.35, q == 'my' ? 'my:' + S.nt : q, 0.5, S.nt != 'mel');
};
