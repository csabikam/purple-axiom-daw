/* mastering exportkor: mono mély, hangszín-igazítás, telítés, célhangosság, előretekintő csúcskorlátozó */

/** wait: Kis szünet, hogy számolás közben ne fagyjon le a felület. */
const wait = () => new Promise((z) => setTimeout(z, 0)),
  TGT = { club: -9, str: -14 },
  TBAL = [5.2, -4.3, -12],
  PUNCH = 7.9;

/** bq: Szűrő lefuttatása egy kész hangsávon (masteringhez). */
function bq(x, ty, f, g, sr, Q = 0.7071) {
  const A = 10 ** (g / 40),
    w = (2 * Math.PI * f) / sr,
    cs = Math.cos(w),
    al = Math.sin(w) / 2 / Q,
    r = 2 * Math.sqrt(A) * al;
  let b0, b1, b2, a0, a1, a2;
  if (ty == 'hp') {
    b0 = b2 = (1 + cs) / 2;
    b1 = -1 - cs;
    a0 = 1 + al;
    a1 = -2 * cs;
    a2 = 1 - al;
  } else if (ty == 'lp') {
    b0 = b2 = (1 - cs) / 2;
    b1 = 1 - cs;
    a0 = 1 + al;
    a1 = -2 * cs;
    a2 = 1 - al;
  } else if (ty == 'hs') {
    b0 = A * (A + 1 + (A - 1) * cs + r);
    b1 = -2 * A * (A - 1 + (A + 1) * cs);
    b2 = A * (A + 1 + (A - 1) * cs - r);
    a0 = A + 1 - (A - 1) * cs + r;
    a1 = 2 * (A - 1 - (A + 1) * cs);
    a2 = A + 1 - (A - 1) * cs - r;
  } else if (ty == 'pk') {
    b0 = 1 + al * A;
    b1 = -2 * cs;
    b2 = 1 - al * A;
    a0 = 1 + al / A;
    a1 = -2 * cs;
    a2 = 1 - al / A;
  } else {
    b0 = A * (A + 1 - (A - 1) * cs + r);
    b1 = 2 * A * (A - 1 - (A + 1) * cs);
    b2 = A * (A + 1 - (A - 1) * cs - r);
    a0 = A + 1 + (A - 1) * cs + r;
    a1 = -2 * (A - 1 + (A + 1) * cs);
    a2 = A + 1 + (A - 1) * cs - r;
  }
  b0 /= a0;
  b1 /= a0;
  b2 /= a0;
  a1 /= a0;
  a2 /= a0;
  let p = 0,
    q = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i],
      y = b0 * v + p;
    p = b1 * v - a1 * y + q;
    q = b2 * v - a2 * y;
    x[i] = y;
  }
  return x;
}

/** lufs: A dal hangosságának mérése LUFS-ban. */
function lufs(L, R, sr) {
  const K = [L, R].map((x) => bq(bq(x.slice(), 'hs', 1500, 4, sr), 'hp', 38, 0, sr, 0.5)),
    h = Math.round(sr * 0.1),
    n = Math.floor(L.length / h),
    e = new Float64Array(n);
  for (const x of K)
    for (let b = 0; b < n; b++) {
      let s = 0;
      for (let i = b * h, z = i + h; i < z; i++) s += x[i] * x[i];
      e[b] += s / h;
    }
  const B = [];
  for (let b = 0; b + 4 <= n; b++) B.push((e[b] + e[b + 1] + e[b + 2] + e[b + 3]) / 4);
  const db = (v) => -0.691 + 10 * Math.log10(v + 1e-12),
    av = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length),
    G = B.filter((v) => db(v) > -70),
    r = db(av(G)) - 10;
  return db(av(G.filter((v) => db(v) > r)));
}

/** bandE: Egy frekvenciasáv energiájának mérése. */
const bandE = (L, R, ty, f, ty2, f2, sr) => {
  let s = 0;
  const m = new Float32Array(L.length >> 1);
  const o = L.length >> 2;
  for (let i = 0; i < m.length; i++) m[i] = (L[o + i] + R[o + i]) / 2;
  bq(m, ty, f, 0, sr);
  if (ty2) bq(m, ty2, f2, 0, sr);
  for (const v of m) s += v * v;
  return 10 * Math.log10(s / m.length + 1e-12);
};
/* csúcs a minták között is: négyszeres túlmintavétel */
const FIR4 = [0.25, 0.5, 0.75].map((t) =>
  Array.from({ length: 16 }, (_, k) => {
    const d = k - 7 - t;
    return (Math.sin(Math.PI * d) / (Math.PI * d)) * (0.5 + 0.5 * Math.cos((Math.PI * d) / 8.5));
  }),
);

/** limit: Csúcshatároló, hogy ne torzítson a kész dal. */
function limit(L, R, ceil, sr) {
  const n = L.length,
    la = Math.round(sr * 0.0025),
    g = new Float32Array(n + 1).fill(1),
    pk = (x, i) => {
      let m = Math.abs(x[i]);
      if (m > ceil * 0.45 && i > 7 && i < n - 9)
        for (const h of FIR4) {
          let v = 0;
          for (let k = 0; k < 16; k++) v += x[i - 7 + k] * h[k];
          v = Math.abs(v);
          if (v > m) m = v;
        }
      return m;
    };
  for (let i = 0; i < n; i++) {
    const p = Math.max(pk(L, i), pk(R, i));
    if (p > ceil) g[i] = ceil / p;
  }
  /* csúszó minimum, majd átlag: a halkítás a csúcs előtt kész van */
  const D = new Int32Array(n + 1);
  let hd = 0,
    tl = 0;
  const mn = new Float32Array(n);
  for (let i = 0; i < n + la; i++) {
    if (i < n) {
      while (tl > hd && g[D[tl - 1]] >= g[i]) tl--;
      D[tl++] = i;
    }
    if (i >= la) {
      const j = i - la;
      while (D[hd] < j) hd++;
      mn[j] = g[D[hd]];
    }
  }
  const r1 = 1 - Math.exp(-1 / (sr * 0.06));
  let e = 1,
    s = la;
  const ring = new Float32Array(la).fill(1);
  let sum = la;
  for (let i = 0; i < n; i++) {
    e = mn[i] < e ? mn[i] : e + (mn[i] - e) * r1;
    const k = i % la;
    sum += e - ring[k];
    ring[k] = e;
    const G = sum / la;
    L[i] *= G;
    R[i] *= G;
  }
  for (const x of [L, R]) for (let i = 0; i < n; i++) x[i] = Math.max(-ceil, Math.min(ceil, x[i]));
}
/* sávok energiája a dal leghangosabb részein (2 másodperces darabok felső harmada), decibelben */

/** bandG: A mély és a magas hangok arányának kiegyenlítése. */
function bandG(L, R, sr) {
  const n = L.length,
    m = new Float32Array(n);
  for (let i = 0; i < n; i++) m[i] = (L[i] + R[i]) / 2;
  const W = sr * 2,
    K = Math.max(1, Math.floor(n / W)),
    en = (x) =>
      Array.from({ length: K }, (_, b) => {
        let s = 0;
        for (let i = b * W, z = Math.min(n, i + W); i < z; i += 2) s += x[i] * x[i];
        return s;
      }),
    tot = en(m),
    cut = [...tot].sort((a, b) => b - a)[Math.floor(K / 3)],
    F = (...f) => {
      const x = m.slice();
      for (const [t, h] of f) bq(x, t, h, 0, sr);
      const e = en(x);
      let s = 1e-12;
      tot.forEach((t, b) => {
        if (t >= cut) s += e[b];
      });
      return 10 * Math.log10(s);
    };
  return { lo: F(['lp', 120]), lm: F(['hp', 120], ['lp', 400]), mi: F(['hp', 400], ['lp', 2000]), hi: F(['hp', 5000], ['lp', 14000]) };
}

/** finish: Mastering: hangszínarány, szélesség, hangosság, határoló. */
async function finish(L, R, sr, mode) {
  if (mode == 'raw') {
    for (const x of [L, R])
      for (let i = 0; i < x.length; i++) {
        const a = Math.abs(x[i]);
        if (a > 0.9) x[i] = Math.sign(x[i]) * (0.9 + 0.1 * Math.tanh((a - 0.9) * 10));
      }
    return lufs(L, R, sr);
  }
  const n = L.length,
    M = new Float32Array(n),
    D = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    M[i] = (L[i] + R[i]) / 2;
    D[i] = (L[i] - R[i]) / 2;
  }
  bq(bq(D, 'hp', 130, 0, sr), 'hp', 130, 0, sr);
  bq(M, 'hp', 27, 0, sr);
  await wait();
  const P = CHR[S.chr];
  if (P) {
    let a = 0,
      b = 0;
    for (let i = n >> 2; i < (n * 3) >> 2; i++) {
      a += D[i] * D[i];
      b += M[i] * M[i];
    }
    const w = Math.max(0.7, Math.min(1.7, 10 ** ((P.w - 10 * Math.log10((a + 1e-9) / (b + 1e-9))) / 20)));
    for (let i = 0; i < n; i++) D[i] *= w;
  }
  for (let i = 0; i < n; i++) {
    L[i] = M[i] + D[i];
    R[i] = M[i] - D[i];
  }
  /* hangszín a referenciákhoz: mély polc, széles közép, magas polc; két lépésben közelít */
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)),
    own = !P && /^sj/.test(S.gb || ''),
    Q = (P && P.t) || TBAL;
  if (!own)
    for (let k = 0; k < 2; k++) {
      const B = bandG(L, R, sr);
      await wait();
      const f = k ? 0.5 : 0.75,
        gm = cl((Q[1] - (B.mi - B.lm)) * f * 0.9, -2, k ? 2 : 4.5),
        gl = cl((Q[0] - (B.lo - B.lm)) * f, k ? -1.5 : -4, k ? 1.5 : 3),
        gh = cl((Q[2] - (B.hi - B.lm)) * f, k ? -1.5 : -3, k ? 2 : 5);
      for (const x of [L, R]) {
        bq(x, 'ls', 105, gl, sr);
        bq(x, 'pk', 1100, gm, sr, 0.45);
        bq(x, 'hs', 5200, gh, sr);
        await wait();
      }
    }
  /* hangosítás egyetlen lépésben: csak a legélesebb csúcsokat kerekíti, a lábdob ütése megmarad; ha túl sokat kellene nyomni, inkább halkabb marad */
  const T = mode != 'str' ? (P ? P.l : TGT.club) : TGT.str,
    c0 = 10 ** (-0.6 / 20),
    I0 = lufs(L, R, sr);
  await wait();
  if (!isFinite(I0)) return I0;
  const W = sr * 3,
    cr = (x) => {
      const o = [];
      for (let b = 0; b + W <= n; b += W) {
        let p = 0,
          e = 0;
        for (let i = b; i < b + W; i++) {
          const v = Math.max(Math.abs(L[i]), Math.abs(R[i])) * x,
            u = v > c0 ? c0 : v;
          if (u > p) p = u;
          e += ((L[i] * L[i] + R[i] * R[i]) / 2) * x * x;
        }
        o.push([e, 20 * Math.log10(p / Math.sqrt(e / W + 1e-12))]);
      }
      o.sort((a, b) => b[0] - a[0]);
      const q = o
        .slice(0, Math.max(1, (o.length / 3) | 0))
        .map((x) => x[1])
        .sort((a, b) => a - b);
      return q[q.length >> 1];
    };
  let g = 10 ** ((T - I0) / 20);
  if (mode == 'club') for (let k = 0; k < 12 && cr(g) < PUNCH; k++) g *= 0.944;
  const A = L.slice(),
    Z = R.slice();
  let I = I0;
  for (let k = 0; k < 2; k++) {
    for (const [x, y] of [
      [L, A],
      [R, Z],
    ])
      for (let i = 0; i < n; i++) {
        const v = y[i] * g,
          u = Math.abs(v);
        x[i] = u > 0.8 ? Math.sign(v) * (0.8 + 0.5 * Math.tanh((u - 0.8) / 0.5)) : v;
      }
    limit(L, R, c0, sr);
    await wait();
    I = lufs(L, R, sr);
    await wait();
    const w = mode == 'club' ? Math.min(0, T - I) : T - I;
    if (Math.abs(w) < 0.35) break;
    g *= 10 ** (w / 20);
  }
  return I;
}

/** wav: WAV-fájl készítése. */
function wav(L, R, sr) {
  const n = L.length,
    b = new ArrayBuffer(44 + n * 4),
    v = new DataView(b),
    s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  s(0, 'RIFF');
  v.setUint32(4, 36 + n * 4, true);
  s(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 2, true);
  v.setUint32(24, sr, true);
  v.setUint32(28, sr * 4, true);
  v.setUint16(32, 4, true);
  v.setUint16(34, 16, true);
  s(36, 'data');
  v.setUint32(40, n * 4, true);
  const o = new Int16Array(b, 44),
    q = (x) => Math.max(-32768, Math.min(32767, Math.round(x * 32767 + Math.random() - Math.random())));
  for (let i = 0; i < n; i++) {
    o[2 * i] = q(L[i]);
    o[2 * i + 1] = q(R[i]);
  }
  return new Blob([b], { type: 'audio/wav' });
}
$('wavb').onclick = () => exportA('wav');
$('mp3').onclick = () => exportA('mp3');

/** mixRender: Hang számítása négyütemes darabokban; mo: dal vagy minta, stem: egyetlen sáv, a0–a1: nyolcadban a szakasz. */
async function mixRender(mo, stem, clean, sayP, a0 = 0, a1 = lenOf(mo), vege = () => false) {
  keyM = {};
  const sr = 44100,
    O = window.OfflineAudioContext || window.webkitOfflineAudioContext,
    TAIL = fxTail(),
    W = wantL(mo, 0).filter((k) => !stem || k.t == stem);
  for (let i = 0; i < W.length; i++) {
    sayP('Hangszerek számítása: ' + (i + 1) + ' / ' + W.length, (i / W.length) * 0.5);
    while (busy) await new Promise((z) => setTimeout(z, 60));
    if (vege()) return null;
    await makeLoop(W[i]);
  }
  /* négyütemes darabokban számol, a lecsengéseket összeadja: így hosszú dalnál is gyors */
  const CL = clone(plOf(mo)).filter((k) => !stem || k.t == stem),
    tot = Math.ceil(((a1 - a0) * st() + TAIL) * sr),
    L = new Float32Array(tot),
    R = new Float32Array(tot);
  for (let a = a0; a < a1; a += 32) {
    const z = Math.min(a1, a + 32);
    sayP('Készül a hang: ' + Math.round(((a - a0) / (a1 - a0)) * 100) + '%', 0.5 + ((a - a0) / (a1 - a0)) * 0.5);
    if (vege()) return null;
    const c = new O(2, Math.ceil(((z - a) * st() + TAIL) * sr), sr);
    c.useL = 1;
    c.clean = clean;
    c.stem = !!stem;
    const b = mkbus(c);
    for (let G = a; G < z; G++) {
      const tt = (G - a) * st() + 0.02;
      menv(b, G, tt, mo == 'song' && clipsNow().length);
    }
    for (let G = a; G < z; G++) for (const k of CL) clipStep(c, b, k, G, (G - a) * st() + 0.02);
    const d = await c.startRendering(),
      at = Math.round((a - a0) * st() * sr);
    [L, R].forEach((M, q) => {
      const x = d.getChannelData(q),
        n = Math.min(x.length, tot - at);
      for (let i = 0; i < n; i++) M[at + i] += x[i];
    });
  }
  return { L, R, sr };
}

/** exportA: Hangfájl letöltése: négyütemes darabokban számol, masterel és ment. */
async function exportA(kind) {
  const stemN = dlS()
    ? new DOMParser().parseFromString(TR.find((t) => t[0] == dlS())[1], 'text/html').body.textContent.replace(/[^\p{L}\d ._-]/gu, '')
    : '';
  const dis = (v) => {
    $('mp3').disabled = $('wavb').disabled = v;
  };
  if (vocN().length) {
    say('Számolom az éneket…');
    await vocAll();
  }
  say('Készül a hangfájl…');
  dis(true);
  let f, I;
  try {
    if (kind == 'mp3') await lame();
    const stem = dlS(),
      { L: mixL, R: mixR, sr } = await mixRender(dlB(), stem, !!stem || $('mst').value != 'raw', say);
    if (stem) for (const M of [mixL, mixR]) for (let i = 0; i < M.length; i++) M[i] *= 0.3;
    say(stem ? 'Mentés…' : 'Mastering…');
    await new Promise((z) => setTimeout(z, 30));
    I = stem ? NaN : await finish(mixL, mixR, sr, $('mst').value);
    if (kind == 'wav') f = wav(mixL, mixR, sr);
    else {
      say('Készül a hangfájl: tömörítés');
      await new Promise((z) => setTimeout(z, 30));
      const [p, p2] = [mixL, mixR].map((d) => Int16Array.from(d, (x) => Math.max(-1, Math.min(1, x)) * 32767)),
        e = new lamejs.Mp3Encoder(2, sr, 320),
        o = [];
      for (let i = 0; i < p.length; i += 1152) o.push(new Uint8Array(e.encodeBuffer(p.subarray(i, i + 1152), p2.subarray(i, i + 1152))));
      o.push(new Uint8Array(e.flush()));
      f = new Blob(o, { type: 'audio/mpeg' });
    }
  } catch (e) {
    dis(false);
    return say('Nem sikerült elkészíteni a hangfájlt.');
  }
  dis(false);
  await save('Purple Axiom' + (stemN ? ' ' + stemN : '') + '.' + kind, f);
  if (isFinite(I)) $('msg').append(` Hangosság: ${I.toFixed(1).replace('.', ',').replace('-', '−')} LUFS.`);
}

/** zip: Egy fájl becsomagolása ZIP-be. */
function zip(name, d) {
  let c = -1;
  for (const x of d) {
    c ^= x;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  c = ~c >>> 0;
  const nb = [...name].map((x) => x.charCodeAt(0)),
    le = (n, k) => Array.from({ length: k }, (_, i) => (n >>> (8 * i)) & 255),
    m = [...le(20, 2), 0, 0, 0, 0, 0, 0, 33, 0, ...le(c, 4), ...le(d.length, 4), ...le(d.length, 4), ...le(nb.length, 2), 0, 0],
    L = [80, 75, 3, 4, ...m, ...nb, ...d],
    C = [80, 75, 1, 2, 20, 0, ...m, ...le(0, 2), ...le(0, 2), ...le(0, 2), ...le(0, 4), ...le(0, 4)];
  const K = [...C, ...nb];
  return new Uint8Array([...L, ...K, 80, 75, 5, 6, 0, 0, 0, 0, 1, 0, 1, 0, ...le(K.length, 4), ...le(L.length, 4), 0, 0]);
}
/* letöltés sávonként: ugyanaz a hossz és kezdőpont, így más programban egymás alá tehetők */

/** dlB: Mit kell letölteni: a dalt vagy a mintát. */
const dlB = () => ($('dlm').value.slice(0, 5) == 'stem:' ? 'song' : $('dlm').value),
  /** dlS: Melyik sávot kell külön letölteni, ha kértek ilyet. */
  dlS = () => ($('dlm').value.slice(0, 5) == 'stem:' ? $('dlm').value.slice(5) : '');
let dlK = '';

/** dlmView: A letöltési lista frissítése a sávokkal. */
function dlmView() {
  const L = TR.filter(([t]) => hear(t)),
    k = JSON.stringify(L);
  if (k == dlK) return;
  dlK = k;
  const s = $('dlm'),
    v = s.value;
  s.innerHTML =
    '<option value="song">A teljes dal</option><option value="part">Csak a megnyitott minta</option><optgroup label="Egy sáv külön, a dal teljes hosszában">' +
    L.map(([t, n]) => `<option value="stem:${t}">${n}</option>`).join('') +
    '</optgroup>';
  s.value = v;
  if (s.selectedIndex < 0) s.value = 'song';
}
