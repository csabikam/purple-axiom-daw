/* a mélység változását a húzás kezdetéhez méri, így oda-vissza húzva ugyanoda ér */

/** stMove: Húzás közben átállítja a panorámát, a hangerőt, a magasakat és a zengést. */
function stMove(z, pan, dep) {
  const t = z.t,
    lim = t == 'bass' ? 0 : t == 'drum' ? 30 : 100;
  S.ch[t].pan = Math.round(cl1(pan, -lim, lim)) || 0;
  dep = Math.round(cl1(dep, 0, 100));
  S.dep = { ...S.dep, [t]: dep };
  const k = dep - z.d;
  S.mix[t] = Math.round(cl1(z.m - k * 0.3, 4, 100));
  S.ch[t].hi = Math.round(cl1(z.h - k * 0.07, -12, 12));
  const f = (S.fxc[t] || []).find((f) => f.t == 'rev' && f.on);
  if (f && t != 'bass') {
    f.p = { ...FC0('rev'), ...f.p, mix: Math.round(cl1(z.r + k * (t == 'drum' ? 0.15 : 0.45), 0, 80)) };
    bus && bus.tune(t, f);
  }
  bus && bus.set();
}

/** stGrab: A húzás kiinduló értékei. */
const stGrab = (t) => {
  S.ch = { ...S.ch, [t]: { ...S.ch[t] } };
  S.mix = { ...S.mix };
  S.fxc = clone(S.fxc);
  let f = (S.fxc[t] || []).find((f) => f.t == 'rev' && f.on);
  if (!f && t != 'bass') {
    f = { id: nid(), t: 'rev', on: true, p: { ...FC0('rev'), size: 60, mix: 0 } };
    S.fxc[t] = [...(S.fxc[t] || []), f];
    rewire(t);
  }
  return { t, d: depOf(t), m: S.mix[t], h: S.ch[t].hi, r: f ? +{ ...FC0('rev'), ...f.p }.mix : 0, p: S.ch[t].pan };
};
{
  let z = null;
  const P = $('stp');
  P.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-st]');
    if (!b) return;
    const t = b.dataset.st;
    z = { b, t, x: e.clientX, y: e.clientY, mv: 0 };
    b.setPointerCapture(e.pointerId);
  });
  P.addEventListener('pointermove', (e) => {
    if (!z) return;
    const dx = e.clientX - z.x,
      dy = e.clientY - z.y;
    if (!z.mv) {
      if (Math.hypot(dx, dy) < 6) return;
      z.mv = 1;
      z.g = stGrab(z.t);
    }
    const r = $('stage').getBoundingClientRect();
    stMove(z.g, z.g.p + ((dx / r.width) * 100) / 0.35, z.g.d - ((dy / r.height) * 100) / 0.72);
    stPos(z.b, z.t);
  });
  const up = () => {
    if (!z) return;
    const t = z.t;
    z = null;
    S.sel = t;
    draw();
  };
  P.addEventListener('pointerup', up);
  P.addEventListener('pointercancel', up);
  P.addEventListener('click', (e) => {
    const b = e.target.closest('[data-st]');
    if (b && e.detail == 0) {
      S.sel = b.dataset.st;
      draw();
    }
  });
  P.addEventListener('keydown', (e) => {
    const b = e.target.closest('[data-st]'),
      k = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, 8], ArrowDown: [0, -8] }[e.key];
    if (!b || !k) return;
    e.preventDefault();
    const t = b.dataset.st,
      g = stGrab(t);
    stMove(g, g.p + k[0], g.d + k[1]);
    S.sel = t;
    draw();
    P.querySelector(`[data-st="${t}"]`).focus();
  });
}
/* hangszín szavakkal: két saját EQ a sáv elején; [EQ sorszáma, mező, lépés dB-ben] */
const TW = {
  fat: ['Vastagabb', 1, 'lo', 2],
  clr: ['Tisztább', 1, 'mid', -2],
  near: ['Előrébb', 2, 'mid', 2],
  air: ['Levegősebb', 1, 'hi', 2],
  dull: ['Tompább', 1, 'hi', -2],
  thin: ['Vékonyabb', 1, 'lo', -2],
  zero: ['Alaphelyzet'],
};
$('tone').innerHTML = Object.entries(TW)
  .map(([k, v]) => `<button data-tw="${k}">${v[0]}</button>`)
  .join('');
$('tone').onclick = (e) => {
  const w = TW[e.target.dataset.tw];
  if (!w) return;
  const t = S.sel == 'master' ? 'mel' : S.sel,
    n = plain(trn(t));
  S.sel = t;
  S.fxc = clone(S.fxc);
  let A = S.fxc[t] || [],
    msg;
  if (!w[1]) {
    A = A.filter((f) => !f.w);
    msg = n + ': a hangszín alaphelyzetben.';
  } else {
    let f = A.find((f) => f.w == w[1]);
    if (!f) {
      f = { id: nid(), t: 'eq', w: w[1], on: true, p: { ...FC0('eq'), mf: w[1] == 1 ? 7.5 : 73 } };
      A = [f, ...A];
    }
    f.on = true;
    const v = +f.p[w[2]] || 0,
      x = cl1(v + w[3], -8, 8);
    f.p[w[2]] = x;
    msg = x == v ? n + ': ennél többet már nem érdemes.' : `${n}: ${w[0].toLowerCase()} (${x > 0 ? '+' : ''}${x} dB).`;
  }
  S.fxc[t] = A;
  draw();
  rewire(t);
  toast(msg);
};
$('moods').innerHTML = Object.entries(MD)
  .map(([k, v]) => `<button data-md="${k}">${v[0]}</button>`)
  .join('');
$('moods').onclick = (e) => {
  const m = MD[e.target.dataset.md];
  if (!m) return;
  S.bg = { ...S.bg, p: { ...S.bg.p } };
  S.fxc = clone(S.fxc);
  S.mix = { ...S.mix };
  const msg = m[1]();
  keyM = {};
  draw();
  if (bus) bus.set();
  [...TR.map((t) => t[0]), 'master'].forEach(rewire);
  if (!on) play(S.mode == 'song' ? cur0 : 0);
  toast(msg || m[0] + ' lett. A Vissza gomb visszaveszi.');
};
