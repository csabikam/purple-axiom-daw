/* hang */
/* kímélő mód: lejátszáskor kevesebbet számol, az MP3 mindig teljes minőségű */
let eco = matchMedia('(pointer:coarse)').matches;
try {
  const v = localStorage.getItem('axiom-kimelo');
  if (v != null) eco = v == '1';
} catch (e) {}

/** EC: Kímélő módban fut-e ez a hangmotor. */
const EC = (c) => eco && (c === ac || c.eco);
let ac,
  bus,
  timer,
  on = false,
  pos = 0,
  next = 0,
  q = [];

/** audio: A hangmotor elindítása (csak koppintás után lehet). */
const audio = () => {
  if (!ac) {
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (e) {}
    const AC = window.AudioContext || window.webkitAudioContext;
    try {
      ac = new AC({ latencyHint: eco ? 'playback' : 'balanced' });
    } catch (e) {
      ac = new AC();
    }
  }
  if (!ac.onstatechange)
    ac.onstatechange = () => {
      /* hívás vagy más app megállította: a gomb is álljon vissza Playre */ if (on && ac.state != 'running') {
        if (S.mode == 'song') cur0 = Math.floor(pos / 8);
        stop();
        skView(cur0 * 8);
      }
    };
  if (ac.state != 'running') ac.resume();
  return ac;
};

/** hz: 0-100-as csúszkaérték átváltása frekvenciára. */
const hz = (v, a = 20, b = 20000) => a * (b / a) ** (v / 100),
  IRC = {};

/** impulse: Zengés impulzusválaszának elkészítése. */
function impulse(c, sec) {
  const k = sec.toFixed(1) + c.sampleRate;
  if (IRC[k]) return IRC[k];
  const n = Math.ceil(c.sampleRate * sec),
    b = c.createBuffer(2, n, c.sampleRate);
  for (let q = 0; q < 2; q++) {
    const a = b.getChannelData(q);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.exp((-5.5 * i) / n) * Math.min(1, i / 200);
  }
  const ks = Object.keys(IRC);
  if (ks.length > 8) delete IRC[ks[0]];
  return (IRC[k] = b);
}

/** revLen: A zengés hossza másodpercben. */
const revLen = (p) => 0.4 + (p.size / 100) ** 1.6 * 6,
  /** dSec: A visszhang ideje másodpercben, a tempóhoz igazítva. */
  dSec = (k) => (60 / S.bpm) * ({ '1/16': 0.25, '1/8T': 1 / 3, '1/8': 0.5, '1/8P': 0.75, '1/4': 1, '1/4P': 1.5, '1/2': 2 }[k] || 0.5);
