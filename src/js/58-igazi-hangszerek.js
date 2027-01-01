$('fm').addEventListener('keydown', (e) => {
  if (e.key == 'Escape') fmClose();
  e.stopPropagation();
});
/* igazi hangszerek: CC0-s felvételek (VCSL és VSCO 2 CE, Versilian Studios), a hangminták a RID táblában vannak */
const RIG = [
  ['ri_zong', 'Zongora (igazi)'],
  ['ri_epiano', 'Elektromos zongora (igazi)'],
  ['ri_vibra', 'Vibrafon (igazi)'],
  ['ri_marim', 'Marimba (igazi)'],
  ['ri_kalim', 'Kalimba (igazi)'],
  ['ri_harfa', 'Hárfa (igazi)'],
  ['ri_vonos', 'Vonósok (igazi)'],
  ['ri_fuvola', 'Fuvola (igazi)'],
  ['ri_szax', 'Szaxofon (igazi)'],
  ['ri_tromb', 'Trombita (igazi)'],
  ['ri_klari', 'Klarinét (igazi)'],
  ['ri_harmo', 'Szájharmonika (igazi)'],
  ['ri_orgon', 'Orgona (igazi)'],
  ['ri_csell', 'Csellók (igazi)'],
  ['ri_pizzi', 'Pizzicato (igazi)'],
  ['ri_citer', 'Citera (igazi)'],
];
/* hangerő, belépés, lecsengés a hang elengedése után, tartalék hang betöltésig */
const RIP = {
  zong: [2, 0.002, 0.13, 'piano'],
  epiano: [2.3, 0.002, 0.16, 'piano'],
  vibra: [2.3, 0.002, 0.5, 'bell'],
  marim: [2.2, 0.001, 0.4, 'bell'],
  kalim: [1, 0.001, 0.45, 'bell'],
  harfa: [1.9, 0.001, 0.45, 'pluck'],
  vonos: [2.6, 0.05, 0.2, 'pad'],
  fuvola: [2.5, 0.025, 0.07, 'flute'],
  szax: [2.5, 0.02, 0.07, 'flute'],
  tromb: [2.3, 0.015, 0.06, 'synth'],
  klari: [2.6, 0.025, 0.07, 'flute'],
  harmo: [2.2, 0.02, 0.07, 'organ'],
  orgon: [2.4, 0.01, 0.12, 'organ'],
  csell: [2.6, 0.05, 0.2, 'pad'],
  pizzi: [1.5, 0.001, 0.3, 'pluck'],
  citer: [1.35, 0.001, 0.35, 'pluck'],
};
const RIB = {};
/* egy hangszer felvételeinek kicsomagolása, csak amikor először kell */

/** riLoad: Igazi hangszer felvételeinek kicsomagolása. */
function riLoad(i) {
  const k = String(i).slice(3),
    D = String(i).slice(0, 3) == 'ri_' && typeof RID != 'undefined' && RID[k];
  if (!D) return null;
  const B = RIB[k] || (RIB[k] = { z: null });
  if (B.p || B.z) return B.p;
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext,
    c = new O(1, 1, 44100),
    dec = (s) => {
      const b = atob(s),
        u = new Uint8Array(b.length);
      for (let q = 0; q < b.length; q++) u[q] = b.charCodeAt(q);
      return new Promise((ok, no) => {
        const r = c.decodeAudioData(u.buffer, ok, no);
        if (r && r.catch) r.catch(no);
      });
    };
  return (B.p = Promise.all(
    D[1].map(async ([root, g, lo, s]) => {
      const b = await dec(s),
        d = b.getChannelData(0);
      let p = 0,
        a = 0;
      for (const v of d) p = Math.max(p, Math.abs(v));
      while (a < d.length && Math.abs(d[a]) < p * 0.012) a++;
      return { root, g, b, a: Math.max(0, a / b.sampleRate - 0.001), lo };
    }),
  ).then(
    (z) => {
      B.z = z;
      B.p = null;
    },
    () => {
      B.p = null;
      B.z = [];
    },
  ));
}
/* a hangszer felvételei, ha már készen állnak */

/** riZ: Kész felvételek. */
const riZ = (i) => {
  const B = RIB[i.slice(3)];
  if (B && B.z) return B.z.length ? B.z : null;
  riLoad(i);
  return null;
};
/* egy hang megszólaltatása a legközelebbi felvételből */

/** riTone: Egy hang igazi hangszerrel. */
function riTone(c, out, Z, m, t, d, k, v, trk) {
  const P = RIP[k],
    z = Z.reduce((a, b) => (Math.abs(b.root - m - 0.01) < Math.abs(a.root - m - 0.01) ? b : a)),
    s = c.createBufferSource(),
    g = c.createGain(),
    L = v * z.g * P[0] * (z.root - m > 7 ? 0.8 : 1),
    mel = !trk;
  if (mel) d *= S.gate / 100;
  const at = P[1] + (mel ? (S.atk / 100) * Math.min(0.3, d * 0.6) : 0),
    e = t + Math.max(d * 0.98, at + 0.03);
  s.buffer = z.b;
  s.playbackRate.value = 2 ** ((m - z.root) / 12);
  if (z.lo) {
    s.loop = true;
    s.loopStart = z.a + z.lo[0];
    s.loopEnd = z.a + z.lo[1];
  }
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(L, t + at);
  g.gain.setValueAtTime(L, e);
  g.gain.setTargetAtTime(0, e, P[2]);
  s.connect(g);
  let o = g;
  if ((mel && S.bri != 60) || velB < 0.97) {
    o = c.createBiquadFilter();
    o.type = 'lowpass';
    o.Q.value = 0.3;
    o.frequency.value = Math.min(18000, Math.max(300, 15000 * (mel ? 4 ** ((S.bri - 60) / 24) : 1) * velB ** 2));
    g.connect(o);
  }
  o.connect(out);
  s.start(t, z.a);
  s.stop(e + P[2] * 6);
  s.onended = () => {
    g.disconnect();
    if (o != g) o.disconnect();
  };
}
/* a megadott sáv hangszerének betöltése számolás előtt */

/** riNeed: Betöltés számolás előtt. */
const riNeed = (t) => {
  const i = t == 'acc' ? (S.uacc ? '' : S.ainst) : t == 'bass' || t == 'drum' ? '' : instOf(t),
    P = [i, l2Ok(t) && S.l2 && S.l2[t] ? S.l2[t].v.slice(2) : '']
      .filter((x) => x && String(x).slice(0, 3) == 'ri_')
      .map(riLoad)
      .filter(Boolean);
  return P.length ? Promise.all(P) : null;
};
{
  const e = $('inst'),
    g = document.createElement('optgroup');
  g.label = 'Igazi hangszerek';
  g.innerHTML = RIG.map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
  e.prepend(g);
}
/* néhány műfajban időnként igazi hangszer játszik */

/** riGen: Igazi hangszer a generált dalban. */
function riGen(k) {
  const Q = {
    jazz: [
      ['ri_zong', 'ri_vibra', 'ri_epiano', 'ri_szax', 'ri_tromb', 'ri_klari'],
      ['ri_zong', 'ri_epiano'],
    ],
    neo: [
      ['ri_epiano', 'ri_zong', 'ri_szax'],
      ['ri_epiano', 'ri_orgon'],
    ],
    lofih: [
      ['ri_zong', 'ri_vibra', 'ri_epiano', 'ri_kalim'],
      ['ri_zong', 'ri_epiano'],
    ],
    boom: [
      ['ri_zong', 'ri_vibra', 'ri_harfa', 'ri_tromb', 'ri_pizzi'],
      ['ri_zong', 'ri_csell'],
    ],
    afrob: [['ri_marim', 'ri_kalim', 'ri_harfa'], null],
    regg: [['ri_marim', 'ri_harfa', 'ri_pizzi'], null],
  }[k];
  if (!Q || Math.random() < 0.45) return;
  S.inst = pick(Q[0]);
  if (Q[1] && Math.random() < 0.6) {
    S.uacc = false;
    S.ainst = pick(Q[1]);
  }
}
