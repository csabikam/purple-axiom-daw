/* gyors master: EQ, delay, reverb */
const MQ = [
  ['vol', 'Hangerő', 0, 100],
  ['eq.lo', 'Mély', -12, 12],
  ['eq.mid', 'Közép', -12, 12],
  ['eq.hi', 'Magas', -12, 12],
  ['delay.mix', 'Delay', 0, 60],
  ['rev.mix', 'Reverb', 0, 60],
];
$('mq').innerHTML = MQ.map(
  ([k, n, a, b]) =>
    `<div class="tr"><label for="mq_${k}">${n}</label><input type="range" id="mq_${k}" data-q="${k}" min="${a}" max="${b}"><output></output></div>`,
).join('');

/** mfx: A master gyors effektjei. */
const mfx = (t, mk) => {
  let f = (S.fxc.master || []).find((f) => f.t == t && f.q);
  if (!f && mk) {
    f = { id: nid(), t, q: 1, on: true, p: { ...FC0(t), mix: 0 } };
    if (t == 'rev') Object.assign(f.p, { size: 50 });
    if (t == 'delay') Object.assign(f.p, { fb: 35, tone: 45 });
    const A = (S.fxc.master || [])
      .filter((x) => x.q)
      .concat(f)
      .sort((a, b) => ['eq', 'delay', 'rev'].indexOf(a.t) - ['eq', 'delay', 'rev'].indexOf(b.t));
    S.fxc.master = A.concat((S.fxc.master || []).filter((x) => !x.q));
  }
  return f;
};

/** mqView: A master EQ csúszkái. */
function mqView() {
  for (const e of $('mq').querySelectorAll('input')) {
    const [t, k] = e.dataset.q.split('.'),
      f = k && mfx(t);
    e.value = k ? (f && (f.on || t == 'eq') ? f.p[k] : 0) : S.master;
    e.nextElementSibling.textContent = e.value;
  }
  $('ecb').textContent = 'Kímélő lejátszás: ' + (eco ? 'be' : 'ki');
  $('ecb').classList.toggle('on', eco);
  $('ecb').setAttribute('aria-pressed', eco);
}
$('mq').oninput = (e) => {
  const [t, k] = e.target.dataset.q.split('.'),
    v = +e.target.value;
  e.target.nextElementSibling.textContent = v;
  if (!k) {
    S.master = v;
    $('vmaster').value = v;
    bus && bus.set();
    return;
  }
  const had = mfx(t),
    was = had && had.on,
    f = mfx(t, 1);
  f.p[k] = v;
  f.on = t == 'eq' || v > 0;
  if (!had || was != f.on) rewire('master');
  else {
    bus && bus.tune('master', f);
    pv && pv.tune('master', f);
  }
};
$('mq').onchange = () => draw();
$('mall').onclick = () => {
  S.sel = 'master';
  draw();
  go('mixer');
  setTimeout(() => $('fxp').scrollIntoView(), 60);
};
$('ecb').onclick = () => {
  eco = !eco;
  try {
    localStorage.setItem('axiom-kimelo', eco ? 1 : 0);
  } catch (e) {}
  const w = on,
    b = Math.floor(vG / 8);
  if (w) stop();
  if (ac) {
    ac.close().catch(() => {});
    ac = null;
  }
  pv = null;
  mqView();
  if (w) play(b);
};
/* lejátszótű: a dal részei, a pillanatnyi hely és idő */

/** tms: Ütemszámból idő. */
const tms = (b) => {
  const s = (b * 240) / S.bpm;
  return Math.floor(s / 60) + ':' + String(Math.floor(s) % 60).padStart(2, '0');
};

/** skSec: A dal részei a felső idővonalhoz. */
const skSec = () =>
  S.mode == 'song'
    ? S.sec && S.clips
      ? S.sec
      : [{ n: 'Teljes dal', s: 0, l: lenOf('song') / 8 }]
    : [{ n: 'Loop: ' + pn(S.pid), s: 0, l: S.bars }];
let skK = '';
let skL = '';
/** skView: A felső idővonal és a lejátszótű. */
function skView(G) {
  const kk = [Math.floor(G * (eco ? 2 : 6)), S.mode, S.bpm, S.pid, S.sec && S.sec.length].join();
  if (kk == skL && on) return;
  skL = kk;
  const E = skSec(),
    L = lenOf(S.mode) / 8,
    b = Math.min(L, G / 8),
    key = JSON.stringify(E) + L;
  if (key != skK) {
    skK = key;
    $('sks').innerHTML = E.map(
      (x) => `<span class="${/Drop|Refrén/.test(x.n) ? 'dr' : ''}" style="flex:${x.l} 1 0">${esc(x.n)}</span>`,
    ).join('');
  }
  $('skn').style.left = (b / L) * 100 + '%';
  const i = Math.max(
    0,
    E.findIndex((x) => b >= x.s && b < x.s + x.l),
  );
  [...$('sks').children].forEach((x, q) => x.classList.toggle('now', q == i));
  $('skp').textContent = E[i].n;
  $('skc').textContent = `${Math.min(L, Math.floor(b) + 1)}. ütem   ${tms(b)} / ${tms(L)}`;
  $('skb').setAttribute('aria-valuemax', L);
  $('skb').setAttribute('aria-valuenow', Math.floor(b) + 1);
  $('skb').setAttribute('aria-valuetext', E[i].n + ', ' + tms(b));
}

/** seek: Ugrás a dal egy pontjára. */
function seek(b) {
  const L = lenOf(S.mode) / 8;
  b = Math.max(0, Math.min(L - 1, Math.floor(b)));
  cur0 = b;
  if (on) jump(b * 8);
  skView(b * 8);
}
{
  let dn = false;
  const K = $('skb'),
    /** mv: Húzás követése ujjal vagy egérrel. */
    mv = (e) => {
      const w = K.getBoundingClientRect();
      seek((((e.clientX - w.left) / w.width) * lenOf(S.mode)) / 8);
    };
  K.onpointerdown = (e) => {
    dn = true;
    K.setPointerCapture(e.pointerId);
    mv(e);
  };
  K.onpointermove = (e) => {
    if (dn) mv(e);
  };
  K.onpointerup = K.onpointercancel = () => {
    if (dn) {
      dn = false;
      songView();
    }
  };
  K.onkeydown = (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1, PageDown: 8, PageUp: -8 }[e.key];
    if (d) {
      e.preventDefault();
      seek((on ? Math.floor(vG / 8) : cur0) + d);
    }
  };
}
