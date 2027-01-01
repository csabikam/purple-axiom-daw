/* MilkDrop-látványok: a Butterchurn motor WebGL-vásznáról kerülnek a kép alá; a minták a src/kulso/milkdrop.json-ban vannak */
const MDN = 6,
  mdB = new Uint8Array(1024);
let mdV = null,
  mdBad = false,
  mdI = -1,
  mdT = 0;
const mdAn = new WeakMap();

/** mdInit: A motor indítása, amikor először kell; hamis, ha a készülék nem tudja. */
function mdInit() {
  if (mdV || mdBad) return !mdBad;
  try {
    const cv = document.createElement('canvas'),
      O = window.OfflineAudioContext || window.webkitOfflineAudioContext,
      B = butterchurn.default || butterchurn;
    cv.width = cv.height = 64;
    if (!cv.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true })) throw Error('webgl2');
    mdV = { cv, v: B.createVisualizer(new O(2, 128, 44100), cv, { width: 64, height: 64, pixelRatio: 1, textureRatio: 1 }) };
    cv.addEventListener('webglcontextlost', () => {
      mdV = null;
      mdI = -1;
    });
  } catch (e) {
    mdBad = true;
    mdV = null;
    toast('Ez a készülék a MilkDrop-látványokat nem tudja, helyettük a Spektrum látszik.');
  }
  return !mdBad;
}

/** mdFrame: Egy képkocka számolása a hang 1024 mintájából. */
const mdFrame = (dt) =>
  mdV.v.render({ audioLevels: { timeByteArray: mdB, timeByteArrayL: mdB, timeByteArrayR: mdB }, elapsedTime: dt });

/** mdFake: Kitalált lüktetés az előnézethez, amikor nem szól a zene. */
function mdFake(t) {
  const b = t % 0.48,
    k = Math.exp(-b * 9);
  for (let i = 0; i < 1024; i++) {
    const s = t + i / 44100;
    mdB[i] = 128 + 105 * (k * 0.7 * Math.sin(2 * Math.PI * 55 * s) + 0.2 * Math.sin(2 * Math.PI * 220 * s) + 0.1 * Math.sin(2 * Math.PI * 523 * s));
  }
}

/** mdLive: Az éppen szóló hang mintái. */
function mdLive() {
  const sr = on ? bus : pv || bus,
    M = sr && sr.M && sr.M.master;
  if (!M) return mdB.fill(128);
  let a = mdAn.get(M);
  if (!a) {
    a = M.context.createAnalyser();
    a.fftSize = 1024;
    M.connect(a);
    mdAn.set(M, a);
  }
  a.getByteTimeDomainData(mdB);
}

/** mdDraw: A látvány kirajzolása a kért vászonra; all: álló kép, mert nem szól a zene. */
function mdDraw(c, w, H, D, m, all) {
  const n = m - MDN;
  if (!MDP[n] || !mdInit()) return false;
  /* élőben kisebb belső kép is elég, így telefonon is folyamatos */
  const z = vRec ? 1 : Math.min(1, 720 / (Math.max(w, H) * D)),
    W0 = Math.max(32, Math.round(w * D * z)),
    H0 = Math.max(32, Math.round(H * D * z)),
    { cv, v } = mdV,
    uj = mdI != n;
  if (cv.width != W0 || cv.height != H0) {
    cv.width = W0;
    cv.height = H0;
    v.setRendererSize(W0, H0);
  }
  if (uj) {
    v.loadPreset(MDP[n].p, 0);
    mdI = n;
  }
  const most = performance.now();
  if (all) {
    for (let i = 0; i < (uj ? 45 : 6); i++) {
      mdFake(i / 30);
      mdFrame(1 / 30);
    }
  } else if (vRec) mdFrame(1 / 30);
  else {
    mdLive();
    mdFrame(Math.min(0.1, Math.max(0.008, (most - mdT) / 1000)));
  }
  mdT = most;
  c.drawImage(cv, 0, 0, w, H);
  return true;
}
