/* zenélő videó: a dal hangja és a látvány egy MP4-fájlban, képkockánként számolva */
let vdStop = null,
  vdFile = null,
  vdUrl = '';
/* képi adatsebesség bit/másodpercben: ennyinél a látvány még tiszta */
let VDB = 1e6;
const VDA = { '9x16': [360, 640], '1x1': [480, 480], '16x9': [640, 360] };

/** vdSay: Üzenet a videó alatt. */
const vdSay = (t) => {
  $('vdi').textContent = t;
};

/** vdMode: Dal vagy minta szól a videóban. */
const vdMode = () => (S.clips && S.clips.length ? 'song' : 'part');

/** vdRange: A videó eleje és vége nyolcadban, egész négyütemes egységekben. */
function vdRange() {
  const n = lenOf(vdMode()),
    mp = +$('vdl').value;
  if (!mp) return [0, n];
  const ut = Math.max(4, Math.round(mp / (st() * 8) / 4) * 4) * 8,
    a = Math.min((+$('vds').value || 0) * 8, Math.max(0, n - ut));
  return [a, Math.min(n, a + ut)];
}

/** vdSpec: A hang egy pillanatának színképe és hullámalakja, ugyanúgy skálázva, mint élőben. */
function vdSpec(A, s, old) {
  const re = new Float64Array(512),
    im = new Float64Array(512),
    K = A.L.length;
  for (let i = 0; i < 512; i++) {
    const k = s - 511 + i,
      x = k >= 0 && k < K ? (A.L[k] + A.R[k]) / 2 : 0,
      q = (2 * Math.PI * i) / 512;
    vT[i] = Math.max(0, Math.min(255, 128 + x * 128));
    re[i] = x * (0.42 - 0.5 * Math.cos(q) + 0.08 * Math.cos(2 * q));
  }
  for (let i = 0; i < 1024; i++) {
    const k = s - 1023 + i;
    mdB[i] = k >= 0 && k < K ? Math.max(0, Math.min(255, 128 + ((A.L[k] + A.R[k]) / 2) * 128)) : 128;
  }
  fftR(re, im);
  for (let i = 0; i < 256; i++) {
    old[i] = old[i] * 0.64 + (Math.hypot(re[i], im[i]) / 512) * 0.36;
    vF[i] = Math.max(0, Math.min(255, ((20 * Math.log10(old[i] + 1e-9) + 100) / 70) * 255));
  }
}

/** vdKick: A mély ütések ereje képkockánként, 0 és 1 között. */
function vdKick(A, fps, N) {
  const o = new Float32Array(N),
    w = A.sr / fps;
  let y = 0,
    z = 0,
    top = 1e-6;
  for (let i = 0, m = Math.min(A.L.length, Math.ceil(N * w)); i < m; i++) {
    y += 0.017 * ((A.L[i] + A.R[i]) / 2 - y);
    z += 0.017 * (y - z);
    const f = Math.min(N - 1, (i / w) | 0);
    o[f] = Math.max(o[f], Math.abs(z));
  }
  for (const v of o) top = Math.max(top, v);
  return o.map((v) => (v / top) ** 1.5);
}

/** vdText: A cím és az előadó a képen; a túl hosszú cím kisebb betűvel fér ki. */
function vdText(c, w, H) {
  const T = $('vdt').value.trim(),
    E = $('vde').value.trim() || 'Purple Axiom',
    F = getComputedStyle(document.body).fontFamily,
    f = lum(th[0]) < 0.3 ? '#ffffff' : '#000000',
    y = H * (w > H ? 0.12 : 0.1);
  let m = Math.min(w, H) * 0.085;
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.shadowColor = th[0];
  c.shadowBlur = 24;
  c.fillStyle = f;
  if (T) {
    c.font = `700 ${m}px ${F}`;
    m *= Math.min(1, (w * 0.86) / c.measureText(T).width);
    c.font = `700 ${m}px ${F}`;
    c.fillText(T, w / 2, y);
  }
  c.globalAlpha = 0.85;
  c.font = `${Math.min(w, H) * 0.045}px ${F}`;
  c.fillText(E, w / 2, T ? y + Math.min(w, H) * 0.085 : y);
  c.restore();
}

/** vdDraw: Egy képkocka: látvány és felirat. */
function vdDraw(cv, G, k) {
  const mo = S.mode,
    o = [vG, vK, vRec];
  S.mode = vdMode();
  vG = G;
  vK = k;
  vRec = true;
  try {
    viz(cv, +$('vdm').value);
    vdText(cv.getContext('2d'), cv.vW, cv.vH);
  } finally {
    S.mode = mo;
    [vG, vK, vRec] = o;
  }
}

/** vdCanvas: Rajzlap a kért alakban; D a nagyítás. */
function vdCanvas(cv, D) {
  [cv.vW, cv.vH] = VDA[$('vda').value];
  cv.vD = D;
  return cv;
}

/** vdView: A választók és az előnézet frissítése. */
function vdView() {
  if (!$('vdo').offsetParent || vdStop) return;
  if (!$('vdm').options.length) {
    $('vdm').innerHTML = vmOpt();
    $('vdm').value = S.vm;
    if (S.nm) $('vdt').value = S.nm;
  }
  const L = vdMode() == 'song' && S.sec ? S.sec : [{ n: 'Az elejétől', s: 0 }],
    key = L.map((x) => x.n + x.s).join();
  if ($('vds').dataset.k != key) {
    $('vds').dataset.k = key;
    $('vds').innerHTML = L.map((x) => `<option value="${x.s}">${esc(x.n)}, ${tms(x.s)}</option>`).join('');
    const d = L.find((x) => /^(Drop|Refrén|Téma)/.test(x.n));
    $('vds').value = d ? d.s : L[0].s;
  }
  $('vdsl').hidden = $('vdl').value == '0';
  const f = [vF.slice(), vT.slice()];
  for (let i = 0; i < 256; i++) vF[i] = Math.max(0, 215 - i * 0.9) * (0.7 + 0.3 * Math.sin(i * 0.7));
  vT.forEach((_, i) => (vT[i] = 128 + Math.sin(i / 14) * 60));
  vAll = true;
  vdDraw(vdCanvas($('vdp'), 1), vdRange()[0] + 4, 0.6);
  vAll = false;
  vF.set(f[0]);
  vT.set(f[1]);
}

/** vdCodec: A legjobb kép- és hangtömörítő, amelyet a készülék ismer. */
async function vdCodec(w, h, rate, sr) {
  let V = null,
    A = null;
  for (const [codec, mux] of [
    ['avc1.640028', 'avc'],
    ['avc1.4D0028', 'avc'],
    ['avc1.42E028', 'avc'],
    ['vp09.00.40.08', 'vp9'],
  ]) {
    const cfg = { codec, width: w, height: h, bitrate: rate, bitrateMode: 'variable', framerate: 30, latencyMode: 'quality' };
    try {
      if ((await VideoEncoder.isConfigSupported(cfg)).supported) {
        V = { cfg, mux };
        break;
      }
    } catch (e) {}
  }
  for (const [codec, mux, s] of [
    ['mp4a.40.2', 'aac', sr],
    ['opus', 'opus', 48000],
  ]) {
    const cfg = { codec, sampleRate: s, numberOfChannels: 2, bitrate: 128000 };
    try {
      if ((await AudioEncoder.isConfigSupported(cfg)).supported) {
        A = { cfg, mux };
        break;
      }
    } catch (e) {}
  }
  return V && A ? { V, A } : null;
}

/** vdMake: A videó elkészítése: hang, képkockák, tömörítés, MP4. */
async function vdMake() {
  if (!window.VideoEncoder || !window.AudioEncoder || typeof Mp4Muxer == 'undefined') {
    vdSay('Ez a böngésző nem tud videót készíteni. Próbáld friss Chrome-ban.');
    return;
  }
  if (on) stop();
  let kesz = false;
  const J = (vdStop = { v: false }),
    veg = () => J.v,
    hal = (t, x) => {
      vdSay(t);
      $('vdb').value = x;
    },
    zar = [];
  $('vdk').disabled = true;
  $('vdh').hidden = false;
  $('vdr').hidden = true;
  let zarolt = null;
  try {
    zarolt = await navigator.wakeLock.request('screen');
  } catch (e) {}
  try {
    if (vocN().length) {
      hal('Számolom az éneket…', 0);
      await vocAll();
    }
    const mo = vdMode(),
      [a, z] = vdRange(),
      elo = Math.min(a, 32),
      fps = 30,
      X = await mixRender(mo, '', $('mst').value != 'raw', (t, x) => hal(t, x * 0.35), a - elo, z, veg);
    if (!X) throw 'stop';
    hal('Mastering…', 0.36);
    await new Promise((q) => setTimeout(q, 30));
    await finish(X.L, X.R, X.sr, $('mst').value);
    /* a bevezető ütemek csak a lecsengések miatt kellettek */
    const s0 = Math.round((elo * st() + 0.02) * X.sr),
      teljes = z >= lenOf(mo),
      hossz = (z - a) * st() + (teljes ? 2 : 0.6),
      n = Math.min(X.L.length - s0, Math.round(hossz * X.sr)),
      A = { L: X.L.slice(s0, s0 + n), R: X.R.slice(s0, s0 + n), sr: X.sr },
      ki = Math.round((teljes ? 1.5 : 0.6) * A.sr),
      be = a ? Math.round(0.01 * A.sr) : 0;
    for (const M of [A.L, A.R]) {
      for (let i = 0; i < be; i++) M[i] *= i / be;
      for (let i = 0; i < ki && i < n; i++) M[n - 1 - i] *= i / ki;
    }
    const [w0, h0] = VDA[$('vda').value],
      /* 720 képpontos rövidebb oldal: telefonon éles, a fájl mégis kicsi */
      nagy = 720 / Math.min(w0, h0),
      w = Math.round(w0 * nagy),
      h = Math.round(h0 * nagy),
      C = await vdCodec(w, h, +$('vdm').value >= MDN ? VDB * 1.5 : VDB, A.sr);
    if (!C) throw 'codec';
    const N = Math.floor((n / A.sr) * fps),
      kick = vdKick(A, fps, N),
      cv = vdCanvas(document.createElement('canvas'), nagy),
      mux = new Mp4Muxer.Muxer({
        target: new Mp4Muxer.ArrayBufferTarget(),
        video: { codec: C.V.mux, width: w, height: h, frameRate: fps },
        audio: { codec: C.A.mux, numberOfChannels: 2, sampleRate: C.A.cfg.sampleRate },
        fastStart: 'in-memory',
        firstTimestampBehavior: 'offset',
      });
    let hiba = null;
    const baj = (e) => (hiba = hiba || e),
      ve = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: baj }),
      ae = new AudioEncoder({ output: (c, m) => mux.addAudioChunk(c, m), error: baj }),
      var_ = async (e, k) => {
        while (e.encodeQueueSize > k && !hiba && !J.v) await new Promise((q) => setTimeout(q, 4));
      };
    zar.push(ve, ae);
    ve.configure(C.V.cfg);
    ae.configure(C.A.cfg);
    /* hang: a szükséges mintavételre alakítva, másodpercnél rövidebb darabokban */
    let H = A;
    if (C.A.cfg.sampleRate != A.sr) {
      const sr = C.A.cfg.sampleRate,
        o = new OfflineAudioContext(2, Math.ceil((n / A.sr) * sr), sr),
        b = o.createBuffer(2, n, A.sr),
        s = o.createBufferSource();
      b.copyToChannel(A.L, 0);
      b.copyToChannel(A.R, 1);
      s.buffer = b;
      s.connect(o.destination);
      s.start();
      const r = await o.startRendering();
      H = { L: r.getChannelData(0), R: r.getChannelData(1), sr };
    }
    for (let i = 0; i < H.L.length && !hiba; i += 16384) {
      const m = Math.min(16384, H.L.length - i),
        d = new Float32Array(m * 2);
      d.set(H.L.subarray(i, i + m), 0);
      d.set(H.R.subarray(i, i + m), m);
      const x = new AudioData({
        format: 'f32-planar',
        sampleRate: H.sr,
        numberOfFrames: m,
        numberOfChannels: 2,
        timestamp: Math.round((i / H.sr) * 1e6),
        data: d,
      });
      ae.encode(x);
      x.close();
      await var_(ae, 8);
    }
    /* képkockák */
    const old = new Float64Array(256);
    let k = 0,
      lep = performance.now();
    for (let i = 0; i < N; i++) {
      if (J.v) throw 'stop';
      if (hiba) throw hiba;
      vdSpec(A, Math.round(((i + 0.5) / fps) * A.sr), old);
      k = Math.max(kick[i], k * 0.77);
      vdDraw(cv, a + i / fps / st(), k);
      const f = new VideoFrame(cv, { timestamp: Math.round((i / fps) * 1e6), duration: Math.round(1e6 / fps) });
      ve.encode(f, { keyFrame: i % 150 == 0 });
      f.close();
      await var_(ve, 4);
      if (performance.now() - lep > 120) {
        hal('Képek rajzolása: ' + Math.round((i / N) * 100) + '%', 0.4 + (i / N) * 0.58);
        await new Promise((q) => setTimeout(q, 0));
        lep = performance.now();
      }
    }
    hal('Összerakás…', 0.99);
    await Promise.all([ve.flush(), ae.flush()]);
    if (hiba) throw hiba;
    if (J.v) throw 'stop';
    mux.finalize();
    const nev = ($('vdt').value || S.nm || 'video').replace(/[^\p{L}\d ._-]/gu, '').trim().slice(0, 40) || 'video';
    vdFile = new File([mux.target.buffer], 'Purple Axiom ' + nev + '.mp4', { type: 'video/mp4' });
    if (vdUrl) URL.revokeObjectURL(vdUrl);
    vdUrl = URL.createObjectURL(vdFile);
    $('vdv').hidden = false;
    $('vdv').src = vdUrl;
    $('vdr').hidden = false;
    $('vdo2').hidden = !(!window.claude && navigator.canShare && navigator.canShare({ files: [vdFile] }));
    vdSay(
      `Kész: ${tms((n / A.sr / st()) / 8)}, ${(vdFile.size / 1e6).toFixed(1).replace('.', ',')} MB, ${w}×${h}.` +
        (C.V.mux != 'avc' || C.A.mux != 'aac'
          ? ' Ezen a készüléken csak ritkább tömörítéssel készülhetett, ezért nem minden alkalmazás fogadja el.'
          : ''),
    );
    kesz = true;
  } catch (e) {
    vdSay(
      e == 'stop'
        ? 'Megszakítva.'
        : e == 'codec'
          ? 'Ezen a készüléken nincs használható videótömörítő. Próbáld friss Chrome-ban.'
          : 'Nem sikerült elkészíteni a videót. Próbáld rövidebb hosszal.',
    );
  }
  for (const e of zar) if (e.state != 'closed') e.close();
  if (zarolt) zarolt.release().catch(() => {});
  vdStop = null;
  $('vdk').disabled = false;
  $('vdh').hidden = true;
  if (!on) vRest();
  return kesz;
}

/** vdSave: A videó mentése; ha az MP4 nem menthető, ZIP-ben. */
async function vdSave() {
  if (!vdFile) return;
  if (!window.claude) {
    webSave(vdFile.name, vdFile);
    vdSay('Kész: ' + vdFile.name);
    return;
  }
  if (!dl) return vdSay('A letöltés itt most nem érhető el. Nyisd meg a saját Claude-fiókodban.');
  try {
    await dl.save({ filename: vdFile.name, data: vdFile });
    vdSay('Kész: ' + vdFile.name);
  } catch (e) {
    vdSay('A letöltés nem történt meg' + (e && e.code ? ' (' + e.code + ')' : '') + '. Próbáld újra, vagy készíts rövidebb videót.');
  }
}

$('vdg').onclick = () =>
  vgOpen(+$('vdm').value, (m) => {
    $('vdm').value = m;
    vdView();
  });
$('vdk').onclick = vdMake;
$('vdx').onclick = () => {
  if (vdStop) vdStop.v = true;
};
$('vdd').onclick = vdSave;
$('vdo2').onclick = () => navigator.share({ files: [vdFile] }).catch(() => {});
$('vdv').onerror = () => {
  $('vdv').hidden = true;
};
for (const i of ['vdm', 'vda', 'vdl', 'vds', 'vdt', 'vde']) $(i).addEventListener('input', vdView);
new IntersectionObserver((E) => E.some((e) => e.isIntersecting) && vdView()).observe($('vdo'));
