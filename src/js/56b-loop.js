/* betöltött loop a dal tempójában: a hangmagasság megmarad, a hossz ütemre igazodik; az énekes sáv gépezetén szól */
let lq = { busy: false };
/** lqN: Az összes betöltött loop. */
const lqN = () => vocN().filter((x) => x.lp),
  /** vocEd: Egy hangsáv ablakának megnyitása: ének vagy loop. */
  vocEd = (t) => (vocOf(t).lp ? lqOpen() : enOpen());

/** lqP: Hány félhanggal kell eltolni a loopot; követheti a dal hangnemét. */
const lqP = (x) => {
  const a = S.key + SC[S.scale][2] - (x.kk || 0);
  return (x.fk && x.kk != null ? (((a % 12) + 18) % 12) - 6 : 0) + (x.p || 0);
};

/** lqAna: A loop tempójának, hosszának és jellegének felismerése. */
async function lqAna(R, name) {
  const { sr, x } = R,
    dur = x.length / sr,
    m = new Float32Array(x.length);
  for (let i = 0; i < m.length; i++) m[i] = R.y ? (x[i] + R.y[i]) / 2 : x[i];
  const on1 = tnOns(m, sr, []),
    hi = tnOns(m, sr, [['hp', 2500]]),
    o = on1.o.map((v, i) => v + hi.o[i] * 0.6),
    N = o.length;
  await wait();
  /* mennyire esnek az ütések egy adott tempó tizenhatodaira és negyedeire */
  const fit = (bpm, a) => {
      let s = 0;
      for (const [k, w] of [
        [1, 1],
        [2, 0.7],
        [4, 0.5],
      ]) {
        let c = 0,
          t = 1e-9;
        for (let i = 0; i < N; i++) {
          c += o[i] * Math.cos((2 * Math.PI * (i / 100 - a) * bpm * k) / 60);
          t += o[i];
        }
        s += (c / t) * w;
      }
      return s;
    },
    nb = /(?:^|[^0-9])(\d{2,3})\s*[-_ ]?bpm/i.exec(name) || /[-_ ](\d{2,3})(?=[-_ .]|$)/.exec(name),
    nm1 = nb && +nb[1] >= 60 && +nb[1] <= 200 ? +nb[1] : 0,
    pk = Math.max(...o),
    a0 = Math.max(0, o.findIndex((v) => v > pk * 0.25) / 100 - 0.01);
  /* a lábdobok távolsága dönti el, hogy egy tempó vagy a duplája az igazi: jellemzően egy-két ütés */
  const pm = new Float32Array(m.length + Math.round(sr * 0.05));
  pm.set(m, pm.length - m.length);
  const lo = tnOns(pm, sr, [['lp', 130]]).o,
    lm = Math.max(...lo) * 0.45,
    KI = [...lo.keys()].filter((i) => lo[i] > lm && lo[i] >= (lo[i - 1] || 0) && lo[i] > (lo[i + 1] || 0)),
    gap = KI.length > 1 ? med(KI.slice(1).map((v, i) => v - KI[i])) / 100 : KI.length ? dur : 0,
    kick = (q) => {
      const g = (gap * q) / 60;
      return !gap ? 0 : g > 2.6 ? -0.45 : g < 0.7 ? -0.3 : 0;
    };
  let b = null;
  for (const n of [1, 2, 4, 8, 16]) {
    const q = (n * 240) / dur;
    if (q < 62 || q > 190) continue;
    const v = fit(q, 0) + kick(q) - Math.abs(Math.log2(q / 115)) * 0.25 + (nm1 && Math.abs(q / nm1 - 1) < 0.02 ? 3 : 0);
    if (!b || v > b.v) b = { v, n, q };
  }
  const T = dur > 3 ? tnBpm(o) : null,
    near = (p, q) => [0.5, 1, 2].some((k) => Math.abs((p * k) / q - 1) < 0.025),
    whole = b && (b.v > 2.5 || !T || near(T.bpm, b.q) || (a0 < 0.03 && b.v > 0.75));
  const ky = dur > 1.1 ? tnKey(m, sr) : { v: 0 },
    so = [...on1.e].sort((p, q) => p - q),
    ton = ky.v > 0.62 && so[Math.floor(N * 0.3)] > so[Math.floor(N * 0.97)] * 0.16,
    /* hangkészlet: melyik dúr hétfokú sorba esik a hangok zöme; a párhuzamos moll ugyanaz */
    ws = ky.W ? ky.W.reduce((p, q) => p + q, 0) || 1 : 1,
    kq = ky.W ? [...Array(12).keys()].map((k) => [[0, 2, 4, 5, 7, 9, 11].reduce((p, d) => p + ky.W[(k + d) % 12], 0) / ws, k]).sort((p, q) => q[0] - p[0]) : [],
    r = { md: ton ? 't' : 'd', kk: ton ? kq[0][1] : null, fk: ton && kq[0][0] - kq[1][0] > 0.025 ? 1 : 0, cut: false };
  if (whole) return { ...r, a: 0, d: dur, n: b.n };
  let bpm = nm1 || (T ? T.bpm : 120);
  while (bpm > 175) bpm /= 2;
  while (bpm < 70) bpm *= 2;
  let n = 16;
  while (n > 1 && (n * 240) / bpm > dur - a0 + 0.12) n /= 2;
  return { ...r, a: a0, d: (n * 240) / bpm, n, cut: true };
}

/** lqMap: Melyik kimeneti pillanathoz melyik bemeneti tartozik; az ütések eleje nem nyúlik meg. */
function lqMap(m, sr, M) {
  const n = m.length,
    { o } = tnOns(m, sr, []),
    pk = Math.max(1e-9, ...o),
    H = sr / 100,
    K = [0];
  for (let i = 1; i < o.length - 1; i++)
    if (o[i] > pk * 0.13 && o[i] >= o[i - 1] && o[i] > o[i + 1] && i * H - K[K.length - 1] > sr * 0.06) K.push(Math.max(1, Math.round((i - 0.8) * H)));
  const r = M / n,
    A = [];
  K.forEach((k, i) => {
    const z = i + 1 < K.length ? K[i + 1] : n,
      D = z - k,
      c = Math.min(sr * 0.045, D * 0.5, D * r * 0.5);
    A.push([k * r, k], [k * r + c, k + c]);
  });
  A.push([M, n]);
  let j = 0;
  const f = (t) => {
    while (j > 0 && A[j][0] > t) j--;
    while (j < A.length - 2 && A[j + 1][0] <= t) j++;
    const [a, b] = A[j],
      [c, d] = A[j + 1];
    return b + ((t - a) * (d - b)) / Math.max(1e-6, c - a);
  };
  f.K = K.map((k) => k * r);
  return f;
}

/** lqDrum: Nyújtás ütős anyagra: hasonló helyen illesztett szeletek. */
function lqDrum(C, m, map, M, sr) {
  const n = m.length,
    W = Math.round(sr * 0.032),
    H = W >> 1,
    D = Math.round(sr * 0.009),
    at = (x, i) => x[((i % n) + n) % n],
    O = C.map(() => new Float32Array(M)),
    w = Float32Array.from({ length: W }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * (i + 0.5)) / W));
  let pr = null;
  for (let t = -H; t < M; t += H) {
    const g = Math.round(map(Math.max(0, t)) + Math.min(0, t));
    let b = g;
    if (pr != null) {
      const nat = pr + H;
      if (Math.abs(nat - g) < 3) b = nat;
      else {
        let bs = -1e9;
        for (let q = -D; q <= D; q += 4) {
          let s = 0,
            e = 1e-6;
          for (let i = 0; i < H; i += 6) {
            const v = at(m, g + q + i);
            s += v * at(m, nat + i);
            e += v * v;
          }
          s /= Math.sqrt(e);
          if (s > bs) {
            bs = s;
            b = g + q;
          }
        }
      }
    }
    pr = b;
    C.forEach((x, c) => {
      for (let i = 0; i < W; i++) {
        const p = t + i;
        if (p >= 0 && p < M) O[c][p] += at(x, b + i) * w[i];
      }
    });
  }
  return O;
}

/** lqTon: Nyújtás dallamos anyagra: a hangok fázisa folytonos marad. */
async function lqTon(C, m, map, M, sr, say) {
  const n = m.length,
    N = 4096,
    H = N / 4,
    h = N / 2,
    at = (x, i) => x[((i % n) + n) % n],
    O = C.map(() => new Float32Array(M)),
    w = Float32Array.from({ length: N }, (_, i) => Math.sqrt(0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N))),
    spec = (x, p) => {
      const re = new Float64Array(N),
        im = new Float64Array(N);
      for (let i = 0; i < N; i++) re[i] = at(x, p - h + i) * w[i];
      fftR(re, im);
      return [re, im];
    },
    P = new Float64Array(h + 1),
    R = new Float64Array(h + 1),
    G = new Float64Array(h + 1);
  let first = true,
    it = 0;
  for (let t = 0; t < M + h; t += H) {
    const p = Math.round(t < M ? map(t) : n + (t - M)),
      [a, b] = spec(m, p),
      hit = map.K.some((k) => k >= t - H / 2 && k < t + H / 2);
    for (let k = 0; k <= h; k++) G[k] = Math.hypot(a[k], b[k]);
    if (first || hit) for (let k = 0; k <= h; k++) (P[k] = Math.atan2(b[k], a[k])), (R[k] = 0);
    else {
      const [c, d] = spec(m, p - H);
      for (let k = 0; k <= h; k++) R[k] = P[k] - Math.atan2(d[k], c[k]);
      /* a csúcsok környéke együtt mozdul, így nem lesz visszhangos */
      let last = -1,
        pv1 = -1;
      const Q = new Float64Array(h + 1);
      for (let k = 2; k < h - 2; k++)
        if (G[k] > G[k - 1] && G[k] >= G[k + 1] && G[k] > G[k - 2] && G[k] >= G[k + 2]) {
          const mid = pv1 < 0 ? 0 : (pv1 + k) >> 1;
          for (let j = mid; j <= k; j++) Q[j] = R[k];
          if (pv1 >= 0) for (let j = pv1; j < mid; j++) Q[j] = R[pv1];
          pv1 = k;
          last = k;
        }
      if (last >= 0) for (let j = last; j <= h; j++) Q[j] = R[last];
      for (let k = 0; k <= h; k++) {
        R[k] = Q[k];
        P[k] = Math.atan2(b[k], a[k]) + Q[k];
      }
    }
    first = false;
    C.forEach((x, c) => {
      const [re, im] = C.length > 1 ? spec(x, p) : [a, b];
      for (let k = 0; k <= h; k++) {
        const q = Math.cos(R[k]),
          s = Math.sin(R[k]),
          u = re[k] * q - im[k] * s,
          v = re[k] * s + im[k] * q;
        re[k] = u;
        im[k] = -v;
        if (k && k < h) {
          re[N - k] = u;
          im[N - k] = v;
        }
      }
      fftR(re, im);
      for (let i = 0; i < N; i++) {
        const z = t - h + i;
        if (z >= 0 && z < M) O[c][z] += ((re[i] / N) * w[i]) / 2;
      }
    });
    if (++it % 40 == 0) {
      say && say(Math.min(1, t / M));
      await wait();
    }
  }
  return O;
}

/** lqProc: A nyers loopból a dal tempójában szóló hang. */
async function lqProc(x, R, say) {
  const sr = R.sr,
    a = Math.round(x.a * sr),
    L = Math.round(x.d * sr),
    f = 2 ** (lqP(x) / 12),
    M = Math.round(x.n * 8 * st() * sr),
    n = Math.round(L / f),
    C = (R.y ? [R.x, R.y] : [R.x]).map((s) => {
      const o = new Float32Array(n),
        z = Float32Array.from(s.subarray(a, a + L));
      if (f > 1.02) bq(z, 'lp', (sr * 0.46) / f, 0, sr);
      for (let i = 0; i < n; i++) {
        const p = i * f,
          j = Math.floor(p),
          q = p - j,
          g = (k) => z[k < 0 ? 0 : k >= z.length ? k - z.length : k] || 0,
          A = g(j - 1),
          B = g(j),
          D = g(j + 1),
          E = g(j + 2);
        o[i] = B + 0.5 * q * (D - A + q * (2 * A - 5 * B + 4 * D - E + q * (3 * (B - D) + E - A)));
      }
      return o;
    }),
    m = C.length > 1 ? C[0].map((v, i) => (v + C[1][i]) / 2) : C[0];
  await wait();
  let O;
  if (Math.abs(M - n) < 32) O = C.map((c) => (c.length >= M ? c.subarray(0, M) : Float32Array.from({ length: M }, (_, i) => c[i] || 0)));
  else {
    const map = lqMap(m, sr, M);
    O = x.md == 't' ? await lqTon(C, m, map, M, sr, say) : lqDrum(C, m, map, M, sr);
  }
  /* a vágás két vége ne kattanjon */
  let pk = 1e-6,
    e = 0;
  const k = Math.round(sr * 0.003);
  for (const o of O) {
    for (let i = 0; i < k; i++) {
      if (x.cut) o[i] *= i / k;
      o[M - 1 - i] *= i / k;
    }
    for (let i = 0; i < M; i++) {
      pk = Math.max(pk, Math.abs(o[i]));
      e += o[i] * o[i];
    }
  }
  const g = Math.min(0.9 / pk, 0.17 / (Math.sqrt(e / M / O.length) + 1e-6)),
    b = new AudioBuffer({ length: M, numberOfChannels: O.length, sampleRate: sr });
  O.forEach((o, c) => b.copyToChannel(o.map((v) => v * g), c));
  return b;
}

/** lqSay: Üzenet a loop ablakban. */
const lqSay = (t) => ($('lqm').textContent = t);

/** lqView: A loop ablak kirajzolása. */
function lqView() {
  if ($('lq').hidden) return;
  $('lqfl').hidden = lq.busy;
  $('lqp').textContent = on ? 'STOP' : 'PLAY';
  const num = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
  $('lql').innerHTML = lqN()
    .map((x) => {
      const q = (x.n * 240) / x.d,
        p = lqP(x);
      return `<div class="env" data-v="${x.id}"><b>${esc(x.name)}</b>${VP[x.id] && VP[x.id].miss ? '<p class="hlp">Ez a fájl nincs ezen az eszközön.</p>' : ''}<p class="hlp">Eredetileg ${num(q)} BPM, most ${S.bpm} BPM.${Math.abs(Math.log2(q / S.bpm)) > 0.42 ? ' Ez nagy eltérés, próbálj más ütemszámot.' : ''}</p><div class="lbf"><label>Hossza<select data-q="n">${[1, 2, 4, 8, 16]
        .filter((n) => n == x.n || !x.cut || (n * 240) / q <= x.mx - x.a + 0.12)
        .map((n) => `<option value="${n}"${n == x.n ? ' selected' : ''}>${n} ütem</option>`)
        .join('')}</select></label><label>Jellege<select data-q="md"><option value="d"${x.md == 'd' ? ' selected' : ''}>Dob, ütős</option><option value="t"${x.md == 't' ? ' selected' : ''}>Dallam, akkord</option></select></label></div>${x.kk == null ? '' : `<button data-q="fk" class="${x.fk ? 'on' : ''}" aria-pressed="${!!x.fk}">${x.fk ? 'Követi a dal hangnemét' : 'Kövesse a dal hangnemét'}</button>`}<div class="enq"><span>Hangmagasság: <b>${p > 0 ? '+' : ''}${p}</b></span><button data-q="p" data-d="-1">Lejjebb</button><button data-q="p" data-d="1">Feljebb</button></div><label class="enr2">Hangerő<input type="range" min="0" max="100" value="${S.mix[x.id]}" data-q="mix"></label><div class="row"><button data-q="mute">${S[x.id] ? 'Némít' : 'Visszakapcsol'}</button><button data-q="del">Törlés</button></div></div>`;
    })
    .join('');
}

/** lqOpen: A loop ablak megnyitása. */
function lqOpen() {
  if ($('jp') && !$('jp').hidden) jpClose();
  $('lq').hidden = false;
  $('lq').scrollTop = 0;
  document.body.style.overflow = 'hidden';
  lqView();
  lqSay(lqN().length ? '' : 'Válassz egy dob-, gitár- vagy bármilyen loopot. Felismerem a tempóját, és a dalodhoz igazítom.');
  vocCheck();
  $('lqx').focus();
}

/** lqClose: A loop ablak bezárása. */
function lqClose() {
  if (on) stop();
  $('lq').hidden = true;
  document.body.style.overflow = '';
}

/** lqFile: Loop betöltése fájlból. */
async function lqFile(f) {
  if (!f || lq.busy) return;
  if (S.xt.length >= 12) return lqSay('Több sáv már nem fér el. Törölj egyet.');
  lq.busy = true;
  lqView();
  lqSay('Beolvasom és megmérem a tempóját…');
  let bad = 'Ezt a fájlt nem tudom megnyitni. MP3, WAV vagy M4A kell.';
  try {
    if (f.size > 9e7) throw 0;
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext,
      ab = await f.arrayBuffer(),
      b = await new Promise((ok, no) => {
        const c = new O(1, 1, 44100),
          p = c.decodeAudioData(ab, ok, no);
        p && p.catch && p.catch(no);
      }),
      sr = b.sampleRate,
      N = Math.min(b.length, 45 * sr),
      x = b.getChannelData(0).slice(0, N),
      y = b.numberOfChannels > 1 ? b.getChannelData(1).slice(0, N) : null;
    let pk = 0,
      df = 0;
    for (let i = 0; i < N; i++) {
      pk = Math.max(pk, Math.abs(x[i]), y ? Math.abs(y[i]) : 0);
      if (y) df = Math.max(df, Math.abs(x[i] - y[i]));
    }
    if (pk < 0.003 || N < sr * 0.4) {
      bad = pk < 0.003 ? 'Ez a fájl néma.' : 'Ez túl rövid, legalább fél másodperc kell.';
      throw 0;
    }
    await wait();
    const R = { sr, x, y: y && df > 0.002 ? y : null },
      A = await lqAna(R, f.name);
    push();
    const r = vocAdd(R, 0, A.n, 0),
      name = f.name
        .replace(/\.[^.]+$/, '')
        .replace(/_/g, ' ')
        .slice(0, 32);
    S.xt = S.xt.map((z) => (z.id == r.id ? { ...z, ...A, lp: 1, name: 'Loop: ' + name, p: 0, mx: N / sr, pr: 0 } : z));
    S.mix[r.id] = 72;
    S.ch[r.id] = { pan: 0, lo: 0, mid: 0, hi: 0, rs: 0, es: 0 };
    if (S.clips && S.clips.length) S.clips = [...S.clips, { t: r.id, p: S.pid, s: 0, l: Math.ceil(lenOf('song') / 8), o: 0 }];
    let kept = true;
    try {
      await vocSave(r.v, R);
    } catch (e) {
      kept = false;
    }
    lqSay('Igazítom a dalhoz…');
    await vocAll((p) => lqSay('Igazítom a dalhoz… ' + Math.round(p * 100) + '%'));
    keyM = {};
    draw();
    lq.busy = false;
    if ($('lq').hidden) return;
    if (!on) play(S.mode == 'song' ? curS() : 0);
    lqView();
    lqSay(
      `${A.cut ? 'Az elejéből vágtam ki' : 'A fájl'} ${A.n} ütem${A.cut ? 'et' : ''}, és a dal tempójában szól. Ha nem stimmel, állíts másik hosszt.${kept ? '' : ' Megőrizni nem tudtam, csak most használható.'}`,
    );
  } catch (e) {
    lq.busy = false;
    lqView();
    lqSay(bad);
  }
}

/** lqSet: Egy loop beállításának módosítása és újraszámolása. */
async function lqSet(id, o) {
  push();
  S.xt = S.xt.map((y) => (y.id == id ? { ...y, ...o } : y));
  keyM = {};
  draw();
  lqView();
  lqSay('Számolom…');
  await vocAll((p) => lqSay('Számolom… ' + Math.round(p * 100) + '%'));
  if (on) bus.cut(next);
  lqSay('Kész.');
}
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-lq]')) lqOpen();
});
$('lqx').onclick = lqClose;
$('lqp').onclick = () => {
  on ? stop() : play(S.mode == 'song' ? curS() : 0);
  lqView();
};
$('lqf').onchange = (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  lqFile(f);
};
$('lql').addEventListener('click', (e) => {
  const b = e.target.closest('button'),
    c = e.target.closest('.env');
  if (!b || !c) return;
  const id = c.dataset.v,
    x = vocOf(id),
    k = b.dataset.q;
  if (!x) return;
  if (k == 'p') lqSet(id, { p: Math.max(-12, Math.min(12, (x.p || 0) + +b.dataset.d)) });
  if (k == 'fk') lqSet(id, { fk: x.fk ? 0 : 1 });
  if (k == 'mute') {
    S[id] = !S[id];
    bus && bus.set();
    draw();
    lqView();
  }
  if (k == 'del' && sure(b)) {
    push();
    delTrack(id);
    keyM = {};
    draw();
    lqView();
    lqSay('Töröltem. A Vissza gomb visszahozza.');
  }
});
$('lql').addEventListener('change', (e) => {
  const c = e.target.closest('.env'),
    k = e.target.dataset.q;
  if (!c) return;
  const id = c.dataset.v,
    x = vocOf(id);
  if (k == 'md') lqSet(id, { md: e.target.value });
  if (k == 'n') {
    const n = +e.target.value;
    lqSet(id, { n, L: n * 8, d: x.cut ? (x.d * n) / x.n : x.d });
  }
});
$('lql').addEventListener('input', (e) => {
  const c = e.target.closest('.env');
  if (!c || e.target.dataset.q != 'mix') return;
  S.mix[c.dataset.v] = +e.target.value;
  bus && bus.set();
  clearTimeout(lq.dt);
  lq.dt = setTimeout(draw, 300);
});
$('lq').addEventListener('keydown', (e) => {
  if (e.key == 'Escape') lqClose();
  e.stopPropagation();
});
