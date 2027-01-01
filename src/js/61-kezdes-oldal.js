/* Kezdés oldal */

/** sndName: Egy sáv hangjának neve. */
const sndName = (t) => {
  const v = sndNow(t),
    q = $('q' + t),
    o = q && [...q.options].find((x) => x.value == v);
  return o && v ? o.textContent : 'Egyéni szintihang';
};

/** kView: A Kezdés oldal frissítése. */
function kView() {
  $('kdv').innerHTML =
    DN.map(
      (n, i) => `<button data-kd="${i}" class="${i == S.di && S.drum ? 'on' : ''}" aria-pressed="${i == S.di && S.drum}">${n}</button>`,
    ).join('') + '<button data-kd="new">Másik öt</button>';
  const N = notesOf('mel'),
    R = rows(),
    n = S.bars * 8;
  let s = '';
  for (let b = 1; b < S.bars; b++)
    s += `<path d="M${((b * 8) / n) * 300} 0V60" stroke="var(--line)" vector-effect="non-scaling-stroke"/>`;
  $('kprev').innerHTML =
    `<svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">${s}${N.map((x) => `<rect x="${(x.s / n) * 300 + 0.5}" y="${((R - 1 - x.r) / R) * 56}" width="${(x.l / n) * 300 - 1}" height="${Math.max(3, 60 / R)}" fill="var(--note)"/>`).join('')}</svg>`;
  $('kmt').innerHTML = TR.map(
    ([t, m]) => `<button data-km="${t}" class="${hear(t) ? 'on' : ''}" aria-pressed="${!!hear(t)}">${m}</button>`,
  ).join('');
  const L = lenOf('song') / 8,
    one = S.parts.length < 2 && !S.clips;
  $('kmode').hidden = one;
  $('kmode').textContent = S.mode == 'song' ? 'Most a teljes dal szól' : 'Most csak a loop szól';
  $('kauto').classList.toggle('main', one);
}
$('kdv').onclick = (e) => {
  const k = e.target.dataset.kd;
  if (k == null) return;
  push();
  if (k == 'new') S.dv = drums5();
  useD(k == 'new' ? 0 : +k);
};
$('kmt').onclick = (e) => {
  const t = e.target.dataset.km;
  if (!t) return;
  S.solo = [];
  S[t] = !S[t];
  draw();
  bus && bus.set();
  if (!on) play();
};
$('kgen').onclick = () => {
  setNT('mel');
  S.mel = true;
  $('gen').click();
};
$('kvary').onclick = () => {
  setNT('mel');
  S.mel = true;
  $('vary').click();
};
$('knext').onclick = () => {
  const c = pick([2, 3, 4, 6, 8, 8, 8]);
  S.solo = [];
  setSound('mel', `c:${c}:${rnd(16)}`);
  if (!on) replay();
};
$('kprev').onclick = () => {
  setNT('mel');
  draw();
  go('dallam');
};
$('kedit').onclick = () => editSound('mel');
$('kauto').onclick = () => $('auto').click();
$('kmode').onclick = () => $('mode').click();
document.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => go(b.dataset.go)));
/* mindig annak a sávnak a hangján szól, amelyiken épp dolgozol */

/** keyNote: Zongorahang a szerkesztett sáv hangján. */
function keyNote(m) {
  const v = rec ? '' : location.hash.slice(3),
    t = qTime();
  if (v == 'basszus') {
    bvoice(ac, pv.T.bass, { m: m - 24, pr: null, e: 4, acc: false }, t);
    return;
  }
  if (v == 'szinti') {
    synth(ac, pv.T[S.et] || pv.T.mel, S.et == 'bass' ? m - 24 : m, t, 0.6, 0.45);
    return;
  }
  const k = S.nt,
    q = instOf(k);
  tone2(k, ac, pv.T[k] || pv.T.mel, m, t, 0.6, q == 'my' ? 'my:' + k : q, 0.5, k != 'mel');
}
let ln = null;
const kq = {};
/** hitK: Egy billentyű leütése. */
const hitK = (n) => {
  audio();
  pv = pv || mkbus(ac, true);
  pv.set();
  const w = (qTime() - ac.currentTime) * 1e3,
    m = 60 + n + 12 * S.oct,
    now = performance.now();
  if (on && w > 20 && kq[n] > now) return;
  kq[n] = now + w;
  if (chM && !rec) {
    const P = par(),
      k = (((m - S.key) % 12) + 12) % 12;
    let d = 0,
      z = 9;
    P.forEach((v, i) => {
      const e = Math.min(Math.abs(v - k), 12 - Math.abs(v - k));
      if (e < z) {
        z = e;
        d = i;
      }
    });
    chPlay(d, false, qTime());
    setTimeout(() => vKey(m), w);
  } else {
    keyNote(m);
    setTimeout(() => vKey(m), w);
    recNote(m);
  }
  const b = $('pno').querySelector(`[data-n="${n}"]`);
  if (b) {
    b.classList.add('dn');
    setTimeout(() => b.classList.remove('dn'), Math.max(180, w + 120));
  }
};
