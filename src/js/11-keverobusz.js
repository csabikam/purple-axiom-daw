/* a keverő fentről lefelé: soronként egy hangszer, vízszintes hangerővel */
let vm = false;
try {
  vm = localStorage.getItem('axiom-fuggo-mix') == '1';
} catch (e) {}

/** vmView: A keverő vízszintes és függőleges nézete. */
function vmView() {
  $('mix').classList.toggle('vm', vm);
  $('vmb').classList.toggle('on', vm);
  $('vmb').setAttribute('aria-pressed', vm);
  for (const b of document.querySelectorAll('#mix .mt b')) b.style.transform = '';
}
$('vmb').onclick = () => {
  vm = !vm;
  try {
    localStorage.setItem('axiom-fuggo-mix', vm ? 1 : 0);
  } catch (e) {}
  vmView();
};
vmView();
const mb = new Float32Array(512);
let mt0 = 0;
/** meters: A mixer szintmérőinek frissítése. */
function meters() {
  if (on && (location.hash != '#v-mixer' || (eco && ++mt0 % 2))) return;
  for (const t of [...TR.map((x) => x[0]), 'master']) {
    let v = 0;
    if (on && bus) {
      const a = bus.M[t];
      mb.fill(0);
      if (a) a.getFloatTimeDomainData(mb);
      for (const x of mb) v = Math.max(v, Math.abs(x));
    }
    $('m' + t).style.transform = `scale${vm ? 'X' : 'Y'}(${v > 0.001 ? Math.max(0, Math.min(1, 1 + (20 * Math.log10(v)) / 42)) : 0})`;
  }
}

/** sampler: Saját hangminta lejátszása a kért magasságon. */
function sampler(c, out, u, m, t, d, v) {
  const s = c.createBufferSource(),
    g = c.createGain(),
    e = t + Math.max(0.06, d);
  s.buffer = u.buf;
  s.playbackRate.value = 2 ** ((m - u.root) / 12);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v * u.g * 1.1, t + 0.004);
  g.gain.setValueAtTime(v * u.g * 1.1, e);
  g.gain.setTargetAtTime(0, e, 0.07);
  s.connect(g);
  g.connect(out);
  s.start(t);
  s.stop(e + 0.5);
  s.onended = () => g.disconnect();
}

/** tone: Egy hang megszólaltatása bármelyik hangszeren. */
function tone(c, out, m, t, d, inst, v, trk) {
  if (inst.slice(0, 3) == 'ri_') {
    const Z = riZ(inst),
      k = inst.slice(3);
    if (Z) return riTone(c, out, Z, m, t, d, k, v, trk);
    inst = (RIP[k] || RIP.zong)[3];
  }
  if (inst == 'perc') return phit(c, out, t, ((m % 6) + 6) % 6, 1);
  if (inst.slice(0, 4) == 'smp_') {
    const u = smpOf(inst);
    if (u) return sampler(c, out, u, m, t, d, v);
    inst = 'piano';
  }
  if (inst.slice(0, 2) == 'my') {
    const k = inst.slice(3) || 'mel';
    return synth(c, out, m, t, k == 'mel' ? (d * S.gate) / 100 : d, v * 0.8, patch(k), k == 'acc' ? 2 : k == 'mel' ? 5 : 3);
  }
  const f = 440 * 2 ** ((m - 69) / 12),
    g = c.createGain(),
    lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.connect(g);
  g.connect(out);
  const P = {
    piano: [
      [
        ['triangle', 1, 1],
        ['sine', 2, 0.35],
        ['sine', 4, 0.08],
      ],
      0.004,
      1.6,
      f * 7,
    ],
    synth: [
      [
        ['sawtooth', 1, 0.4],
        ['sawtooth', 1.006, 0.4],
      ],
      0.015,
      0,
      f * 4,
    ],
    bell: [
      [
        ['sine', 1, 0.8],
        ['sine', 2.76, 0.35],
        ['sine', 5.4, 0.12],
      ],
      0.002,
      2,
      15000,
    ],
    flute: [
      [
        ['sine', 1, 0.9],
        ['triangle', 2, 0.12],
      ],
      0.06,
      0,
      5000,
    ],
    bass: [
      [
        ['triangle', 1, 1],
        ['sine', 1, 0.5],
      ],
      0.01,
      0,
      900,
    ],
    pluck: [
      [
        ['sawtooth', 1, 0.45],
        ['triangle', 1, 0.5],
      ],
      0.003,
      1.2,
      f * 5,
    ],
    organ: [
      [
        ['sine', 1, 0.6],
        ['sine', 2, 0.35],
        ['sine', 3, 0.2],
        ['sine', 0.5, 0.2],
      ],
      0.01,
      0,
      6000,
    ],
    chip: [[['square', 1, 0.38]], 0.003, 0, f * 9],
    pad: [
      [
        ['triangle', 1, 0.7],
        ['sine', 2, 0.15],
      ],
      0.05,
      0,
      1400,
    ],
  }[inst];
  const mel = !trk && inst != 'pad' && inst != 'bass';
  if (mel) {
    P[1] += (S.atk / 100) * Math.min(0.3, d * 0.6);
    d *= S.gate / 100;
  }
  lp.frequency.value = Math.max(200, Math.min(P[3] * (mel ? 4 ** ((S.bri - 60) / 40) : 1), 18000));
  let end;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + P[1]);
  if (P[2]) {
    end = t + Math.max(d, 0.25) + 0.35;
    g.gain.exponentialRampToValueAtTime(v * 0.25, t + Math.max(d, 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, end);
  } else {
    const h = Math.max(d * 0.92, P[1] + 0.02);
    end = t + h + 0.12;
    g.gain.setValueAtTime(v, t + h);
    g.gain.linearRampToValueAtTime(0.0001, end);
  }
  for (const [w, x, a] of P[0]) {
    const o = c.createOscillator(),
      q = c.createGain();
    o.type = w;
    o.frequency.value = f * x;
    q.gain.value = a;
    o.connect(q);
    q.connect(lp);
    o.start(t);
    o.stop(end + 0.02);
  }
}
