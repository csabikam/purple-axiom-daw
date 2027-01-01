/* tiszta hangzás: minden hangszer a fajtája szerint kap alaphangszínt, a zengésből kimarad a mély; a mixer saját állítói erre jönnek rá */
const CLN = {
    /* mélyvágás Hz, majd egy széles kiemelés vagy csökkentés: Hz, dB, jóság */
    bass: [30, 300, -2.5, 0.9],
    pad: [180, 290, -3.5, 0.8],
    mel: [120, 1900, 2.5, 0.6],
    bell: [270, 2600, 1.5, 0.7],
    kis: [140, 300, -2.5, 0.8],
    semmi: [10, 1000, 0, 0.7],
  },
  CLI = {};

/** clnK: Milyen fajta hang szól egy sávon. */
function clnK(t) {
  if (t == 'bass') return 'bass';
  if (t == 'drum' || isPc(t) || vocOf(t) || (layOf(t) || {}).k == 'drum') return 'semmi';
  const i = t == 'acc' ? (S.uacc ? 'my' : S.ainst) : instOf(t),
    s = i == 'my' ? String((t == S.et ? S.sn : S.sns[t]) || '') : i,
    c = s.slice(0, 2) == 'c:' ? +s.split(':')[1] - HG0 : null,
    k = c == null ? -1 : c + HG0;
  if (k == 0 || k == 1 || c == 6 || /^(wob|growl|reese|sub|acid)$/.test(s)) return 'semmi';
  if (k == 3 || k == 6 || c == 0 || c == 5 || /^(bell|pluck|ri_(vibra|marim|kalim|harfa|pizzi|citer))$/.test(s)) return 'bell';
  if (t == 'acc' || k == 5 || c == 4 || c == 1 || /^(pad|ri_vonos)$/.test(s)) return 'pad';
  return t == 'mel' ? 'mel' : 'kis';
}

/** clnLo: A sáv legmélyebb hangja az egész dalban, hogy a vágás az alaphangot ne vegye el. */
function clnLo(t) {
  let m = 127;
  const x = layOf(t);
  if (x) {
    const sh = ((((S.key - x.k0) % 12) + 18) % 12) - 6;
    for (const e of x.E || []) m = Math.min(m, e[1] == 'n' ? e[2] + sh : e[1] == 'a' ? 48 : 127);
  } else
    for (const p of S.parts.length ? S.parts : [{ id: S.pid }])
      inPart(p.id, () => {
        if (t == 'acc') for (let b = 0; b < S.bars; b++) for (const n of voicL(b).slice(1)) m = Math.min(m, n);
        else for (const n of notesOf(t)) m = Math.min(m, midT(n.r, t));
      });
  const L = l2Ok(t) && (S.l2 || {})[t];
  return m + (L ? Math.min(0, 12 * (L.o || 0)) : 0);
}

/** clnP: Egy sáv alaphangszíne: mélyvágás, kiemelés helye, mértéke, szélessége. */
function clnP(t) {
  if (!S.cln) return CLN.semmi;
  const k = clnK(t),
    [h, f, g, q] = CLN[k];
  if (k == 'semmi' || k == 'bass') return CLN[k];
  let m = 60;
  try {
    m = clnLo(t);
  } catch (e) {}
  return [Math.max(30, Math.min(h, 0.8 * 440 * 2 ** ((m - 69) / 12))), f, g, q];
}

/** clnIr: A tér rajza: korai visszaverődések, majd egyre tompuló, sima lecsengés. Mindig ugyanaz, így a letöltés varratai sem hallatszanak. */
function clnIr(c, ec) {
  const sr = c.sampleRate,
    id = sr + (ec ? 'e' : '');
  if (CLI[id]) return CLI[id];
  const n = Math.floor(sr * (ec ? 0.9 : 2.2)),
    b = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: sr }),
    rt = ec ? 0.8 : 1.9;
  for (let q = 0; q < 2; q++) {
    const a = b.getChannelData(q);
    let sd = 9176 + q * 4241,
      y = 0,
      z = 0,
      lw = 0;
    const kl = 1 - Math.exp((-6.283 * 420) / sr);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      sd = (sd * 16807) % 2147483647;
      const x = sd / 1073741823.5 - 1,
        k = 1 - Math.exp((-6.283 * (1300 + 7700 * Math.exp(-t * 2.6))) / sr);
      y += k * (x - y);
      z += k * (y - z);
      lw += kl * (z - lw);
      /* a tompuló hang halkulását kiegyenlíti, hogy a lecsengés egyenletes maradjon */
      a[i] = t < 0.012 ? 0 : ((z - lw * 0.9) / Math.sqrt(k)) * Math.min(1, (t - 0.012) / 0.03) * Math.exp((-6.9 * t) / rt) * Math.min(1, (n - i) / (sr * 0.1));
    }
    [0.013, 0.021, 0.031, 0.043, 0.057].forEach((t, j) => {
      const i = Math.round((t + (q ? 0.0037 : 0) * (j % 2 ? 1 : 0.6)) * sr);
      a[i] += (j % 2 == q ? 0.55 : 0.34) * 0.8 ** j;
      a[i + 1] += (j % 2 == q ? 0.3 : 0.2) * 0.8 ** j;
    });
  }
  return (CLI[id] = b);
}

/** clnView: A Tiszta hangzás gomb állása. */
const clnView = () => {
  $('clnb').textContent = 'Tiszta hangzás: ' + (S.cln ? 'be' : 'ki');
  $('clnb').classList.toggle('on', !!S.cln);
  $('clnb').setAttribute('aria-pressed', !!S.cln);
};
$('clnb').onclick = () => {
  push();
  S.cln = S.cln ? 0 : 1;
  draw();
  bus && bus.set();
  pv && pv.set();
};
