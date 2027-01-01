/* hangfelfedező: két hang között folyamatosan átúszik, és minden pillanatot megjegyez */
{
  let run = null,
    A = null,
    Bt = null,
    p0 = 0,
    H = [],
    selH = -1,
    fav = [],
    note8 = 0,
    nxt = 0;
  const NUM = Object.keys(SY0).filter((k) => typeof SY0[k] == 'number' && !/^[uo][12]$/.test(k)),
    W = 160,
    /** ms: Üzenet a hangkeresőnél. */
    ms = (t) => {
      $('hms').textContent = t;
    };
  try {
    fav = JSON.parse(localStorage.getItem('axiom-kedvencek')) || [];
  } catch (e) {}
  /** favS: A kedvenc hangok mentése. */
  const favS = () => {
    try {
      localStorage.setItem('axiom-kedvencek', JSON.stringify(fav.slice(-24)));
    } catch (e) {}
  };

  /** cand: A hangkereső következő célhangja. */
  const cand = () => {
    const w = +$('hwi').value / 100,
      t = S.et,
      acc = t == 'acc' || (S.xt.find((x) => x.id == t) || {}).role == 'ctr',
      c =
        t == 'bass'
          ? pick([0, 0, 1, HG0 + 6, HG0 + 6])
          : acc
            ? pick([8, 5, 5, 4, HG0 + 1, HG0 + 4, HG0 + 4, HG0 + 7])
            : pick([8, 8, 3, 2, 4, 6, HG0, HG0 + 2, HG0 + 3, HG0 + 5]),
      L = BK[c][2].length;
    let i = rnd(L);
    if (c == 8) i = acc ? 17 + rnd(8) : rnd(17);
    const y = bank(c, Math.min(L - 1, i));
    if (Math.random() < w)
      for (const k of NUM)
        if (/^(p|fc|fr|fe|ld|drv|d|l2)/.test(k) && Math.random() < w * 0.6)
          y[k] = Math.max(0, Math.min(100, y[k] + Math.round((Math.random() - 0.5) * 70 * w)));
    y.r = Math.min(y.r, 60);
    return y;
  };

  /** mixP: Átmenet két hangszín között. */
  const mixP = (a, b, p) => {
    const o = { ...(p < 0.5 ? a : b) },
      s = p * p * (3 - 2 * p);
    for (const k of NUM) o[k] = Math.round((a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * s);
    o.vol = (a.vol || 1) + ((b.vol || 1) - (a.vol || 1)) * s;
    return o;
  };

  /** col: Egy hangszín színe a hangkereső csíkján. */
  function col(y) {
    const b = (y.fc + Math.max(0, y.fe) * 0.4) / 140,
      w = (y.p1 + y.l2 * 0.5 + y.drv) / 250;
    return [mixC(th[1], th[2], Math.min(1, w)), Math.min(1, 0.12 + b * 0.88)];
  }

  /** paint: A hangkereső csíkjának kirajzolása. */
  function paint() {
    const cv = $('hcv'),
      w = cv.clientWidth,
      h0 = 120;
    if (!w) return;
    const D = Math.min(2, devicePixelRatio || 1);
    cv.width = w * D;
    cv.height = h0 * D;
    const c = cv.getContext('2d');
    c.scale(D, D);
    const g = w / W;
    H.forEach((y, i) => {
      const [k, z] = col(y);
      c.fillStyle = k;
      c.globalAlpha = 0.9;
      c.fillRect(i * g, h0 - 14 - z * (h0 - 24), g + 0.6, z * (h0 - 24) + 14);
      c.globalAlpha = 1;
    });
    c.fillStyle = mixC(th[0], lum(th[0]) < 0.3 ? '#ffffff' : '#000000', 0.75);
    c.font = '13px sans-serif';
    if (!H.length) c.fillText('Itt jelenik meg a hang változása.', 12, h0 / 2);
    const x = selH >= 0 ? selH : H.length - 1;
    if (H.length) {
      c.fillStyle = th[2];
      c.fillRect(x * g - 1, 0, 3, h0);
      c.beginPath();
      c.moveTo(x * g - 7, 0);
      c.lineTo(x * g + 8, 0);
      c.lineTo(x * g + 0.5, 9);
      c.fill();
    }
  }
  /* ha áll a zene, egy rövid motívum mutatja be a hangot */
  const RF = [0, 2, 4, 7, 4, 2, 5, 4];
  /** riff: Próbadallam a hangkereséshez. */
  function riff() {
    if (on || !ac) return;
    const b = 60 / S.bpm / 2;
    if (nxt < ac.currentTime) nxt = ac.currentTime + 0.06;
    while (nxt < ac.currentTime + 0.4) {
      const t = S.et,
        m = t == 'bass' ? base() - 24 : base();
      if (t == 'acc') {
        if (note8 % 8 == 0)
          voic(S.chords[(note8 >> 3) % S.chords.length], cxo((note8 >> 3) % S.chords.length))
            .slice(1)
            .forEach((x) => synth(ac, pv.T.acc, x, nxt, b * 7, 0.16, S.sy, 2));
      } else
        synth(
          ac,
          pv.T[t] || pv.T.mel,
          m + sc()[RF[note8 % 8] % sc().length] + 12 * Math.floor(RF[note8 % 8] / sc().length),
          nxt,
          b * 0.9,
          0.4,
          S.sy,
          2,
        );
      nxt += b;
      note8++;
    }
  }

  /** tickH: A hangkereső egy lépése: kicsit továbbúsztatja a hangot. */
  function tickH() {
    if (location.hash != '#v-szinti') {
      stopH();
      return;
    }
    const sp = +$('hsp').value;
    p0 += (0.12 * sp) / 26;
    if (p0 >= 1) {
      p0 = 0;
      A = Bt;
      Bt = cand();
    }
    S.sy = mixP(A, Bt, p0);
    S.sn = '';
    touch(S.et);
    keyM = {};
    H.push(S.sy);
    if (H.length > W) H.shift();
    paint();
    riff();
    if (H.length % 5 == 0) synView();
  }

  /** stopH: A hangkereső leállítása. */
  function stopH() {
    clearInterval(run);
    run = null;
    $('hgo').textContent = 'Indítás';
    $('hgo').classList.add('main');
    draw();
  }

  /** set: A megtalált hang beállítása. */
  function set(y) {
    S.sy = clone(y);
    S.sn = '';
    useT();
    touch(S.et);
    keyM = {};
    draw();
  }
  $('hgo').onclick = () => {
    if (run) {
      stopH();
      ms('Megállt. Bökj a csíkra, ha egy korábbi pillanat jobban tetszett.');
      return;
    }
    audio();
    pv = pv || mkbus(ac, true);
    pv.set();
    useT();
    if (!A) {
      A = clone({ ...SY0, ...S.sy });
    } else A = clone(S.sy);
    Bt = cand();
    p0 = 0;
    selH = -1;
    nxt = 0;
    run = setInterval(tickH, 120);
    $('hgo').textContent = 'Megállítás';
    $('hgo').classList.remove('main');
    ms('Hallgasd, ahogy változik. Ha tetszik, nyomd meg az Ez tetszik gombot, vagy bökj a csíkra.');
  };

  /** demoH: A megtalált hang meghallgatása. */
  const demoH = () => {
    if (on) return;
    audio();
    pv = pv || mkbus(ac, true);
    pv.set();
    nxt = ac.currentTime + 0.05;
    note8 = 0;
    riff();
    setTimeout(riff, 350);
    setTimeout(riff, 700);
  };
  $('hcv').onclick = (e) => {
    if (!H.length) return;
    const b = $('hcv').getBoundingClientRect(),
      i = Math.max(0, Math.min(H.length - 1, Math.floor(((e.clientX - b.left) / b.width) * W)));
    if (run) stopH();
    selH = i;
    set(H[i]);
    paint();
    demoH();
    ms('Visszahozva. Ez a hang szól most ezen a sávon: ' + trn(S.et) + '. Az Ez tetszik gombbal megőrizheted.');
  };
  $('hlike').onclick = () => {
    fav.push({ n: 'Kedvenc ' + (fav.reduce((a, x) => Math.max(a, +(x.n.match(/\d+/) || [0])[0]), 0) + 1), y: clone(S.sy) });
    favS();
    favV();
    ms(fav[fav.length - 1].n + ' megőrizve. A hang megy tovább, ha fut.');
  };
  let fsH = -1;
  /** favV: A kedvenc hangok gombjai. */
  function favV() {
    $('hfv').innerHTML =
      fav.map((x, i) => `<button data-fv="${i}" class="${i == fsH ? 'on' : ''}">${esc(x.n)}</button>`).join('') +
      (fsH >= 0 && fav[fsH] ? '<button data-fd="1">Kijelölt törlése</button>' : '');
  }
  $('hfv').onclick = (e) => {
    const i = e.target.dataset.fv;
    if (i != null) {
      if (run) stopH();
      fsH = +i;
      set(fav[i].y);
      demoH();
      favV();
      ms(fav[i].n + ' betöltve ide: ' + trn(S.et) + '. Névvel is elmentheted lent, a Hang mentése gombbal.');
    } else if (e.target.dataset.fd) {
      fav.splice(fsH, 1);
      fsH = -1;
      favS();
      favV();
    }
  };
  for (const i of ['hsp', 'hwi']) {
    const o = () => ($(i).nextElementSibling.textContent = $(i).value);
    $(i).oninput = o;
    o();
  }
  favV();
  addEventListener('hashchange', () => {
    if (run && location.hash != '#v-szinti') stopH();
    if (location.hash == '#v-szinti') setTimeout(paint, 30);
  });
  window.addEventListener('axh', () => {
    if (run) stopH();
  });
}
/* tanulás egy kész dalból: a felvételt csak méri, nem tárolja */

/** fftR: Gyors Fourier-transzformáció. */
function fftR(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let l = 2; l <= n; l <<= 1) {
    const a = (-2 * Math.PI) / l,
      h = l >> 1;
    for (let k = 0; k < h; k++) {
      const c = Math.cos(a * k),
        s = Math.sin(a * k);
      for (let i = k; i < n; i += l) {
        const q = i + h,
          x = re[q] * c - im[q] * s,
          y = re[q] * s + im[q] * c;
        re[q] = re[i] - x;
        im[q] = im[i] - y;
        re[i] += x;
        im[i] += y;
      }
    }
  }
}
