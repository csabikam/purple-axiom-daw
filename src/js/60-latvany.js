/* vizualizátor */
const VM = ['Spektrum', 'Hullám', 'Alagút', 'Csillagok', 'Naplemente', 'A dal hangjai', ...MDP.map((x) => x.nev)];
/* videókészítés közben igaz: ilyenkor a látvány a videó képkockáit rajzolja */
let vRec = false,
  vAll = false,
  /* igaz, amíg zene nélkül, kitalált lüktetésre mozog az előnézet */
  vPre = false;
let vz0 = 0,
  vG = 0,
  vK = 0,
  vF = new Uint8Array(256),
  vT = new Uint8Array(512),
  stars = null,
  vidle;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* a dal minden hangja időrendben: ebből rajzol a hangokat mutató látvány */
let EVK = null,
  EV = [],
  vLive = [];

/** events: A szóló hangok listája a látványhoz. */
function events() {
  const key = keyM;
  if (EVK && EVK.k === key && EVK.m == S.mode && EVK.p == S.pid) return EV;
  EV = [];
  const M = MEL();
  for (const k of plOf(S.mode)) {
    if (k.t == 'fx' || !PD(k.p)) continue;
    inPart(k.p, () => {
      const N = S.bars * 8,
        o = (k.o || 0) * 8,
        add = (g, l, m, x) => {
          for (let q = g - o; q < k.l * 8; q += N) if (q >= 0) EV.push({ g: k.s * 8 + q, l: Math.min(l, k.l * 8 - q), m, t: k.t, x });
        };
      if (layOf(k.t)) {
        const x = layOf(k.t);
        for (const e of x.E)
          for (let q = e[0] - (o % x.L); q < k.l * 8; q += x.L)
            if (q >= 0)
              EV.push({ g: k.s * 8 + q, l: e[1] == 'n' ? e[3] || 1 : 0.5, m: e[1] == 'n' ? e[2] : e[1] == 'a' ? 60 + e[2] : 40, t: k.t });
      } else if (isPc(k.t))
        for (let j = 0; j < N * 2; j++)
          (S.pb || []).forEach((b, d) => {
            if (b[j % 16] > '0') add(j / 2, 0.4, [88, 84, 66, 60, 78, 52][d]);
          });
      else if (M.includes(k.t))
        for (const y of notesOf(k.t)) {
          if (y.s < N) add(y.s, y.l, midT(y.r, k.t));
        }
      else if (k.t == 'acc') {
        for (let i = 0; i < N; i++) {
          const al = +S.ap[i % 8];
          if (al)
            voicL(i >> 3)
              .slice(1)
              .forEach((m) => add(i, al, m));
        }
      } else if (k.t == 'bass') {
        if (S.bg.on)
          for (let j = 0; j < N * 2; j++) {
            const y = bstep(j);
            if (y) add(j / 2, y.e / 2, y.m);
          }
        else
          for (let i = 0; i < N; i++) {
            const bl = +S.bp[i % 8];
            if (bl) add(i, bl, bn(i));
          }
      } else
        for (let j = 0; j < N * 2; j++)
          S.beat.forEach((b, d) => {
            if (b[j % 16] > '0') add(j / 2, b[j % 16] == '2' ? 0.2 : 0.4, 0, d);
          });
    });
  }
  EV.sort((a, b) => a.g - b.g);
  EVK = { k: key, m: S.mode, p: S.pid };
  return EV;
}
/* sávszínek: a fő és a kiegészítő szín, majd a fő szín elforgatott árnyalatai, hogy mind elkülönüljön */

/** hue: Egy szín árnyalatának elforgatása. */
function hue(c, d) {
  const [r, g, b] = rgb(c).map((v) => v / 255),
    M = Math.max(r, g, b),
    m = Math.min(r, g, b),
    C = M - m || 0.001,
    H = ((M == r ? (g - b) / C : M == g ? (b - r) / C + 2 : (r - g) / C + 4) * 60 + d + 720) % 360,
    f = (n) => {
      const k = (n + H / 30) % 12;
      return Math.round(255 * (0.62 - 0.36 * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
    };
  return '#' + [f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, '0')).join('');
}
let tcK = '',
  tcC = [];
/** tcol: Egy sáv színe a látványban. */
const tcol = (t) => {
  const L = TR.map((x) => x[0]).filter((x) => x != 'drum'),
    k = th.join() + L;
  if (k != tcK) {
    tcK = k;
    tcC = {};
    L.forEach(
      (x, i) => (tcC[x] = i == 0 ? th[1] : i == 1 ? th[2] : hue(th[1], [60, -55, 115, 175, -100, 30, -25, 145, 205][(i - 2) % 9])),
    );
  }
  return tcC[t] || th[1];
};

/** vizNotes: „A dal hangjai” látvány. */
function vizNotes(c, w, H, full) {
  const bot = full ? (vRec ? H * 0.1 : 84) : 0,
    szol = on || vRec || vPre,
    G = vG,
    E = events(),
    SP = w < 500 ? 12 : 20,
    x0 = w * 0.24,
    sx = (w * 0.76) / SP,
    dh = full ? H * 0.2 : H * 0.24,
    top = vRec ? H * 0.2 : full ? Math.min(118, H * 0.16) : 4,
    ph = H - dh - top - (bot || 2),
    lo = 34,
    hi = 92,
    Y = (m) => top + ph * (1 - (Math.max(lo, Math.min(hi, m)) - lo) / (hi - lo)),
    nh = Math.max(3, (ph / (hi - lo)) * 1.9),
    [bg, A, B] = th;
  for (let b = Math.floor((G - 4) / 2) * 2; b < G + SP; b += 2) {
    const x = x0 + (b - G) * sx;
    c.fillStyle = mixC(bg, A, b % 8 == 0 ? 0.34 : 0.13);
    c.fillRect(x, top, 1, H - top - bot);
  }
  let a = 0,
    z = E.length;
  while (a < z) {
    const m = (a + z) >> 1;
    E[m].g < G - 24 ? (a = m + 1) : (z = m);
  }
  const lit = {},
    rows = ['drum'];
  const dy = H - dh - (bot || 2),
    drow = dh / 5;
  for (let i = a; i < E.length && E[i].g < G + SP; i++) {
    const e = E[i];
    if (!hear(e.t)) continue;
    const x = x0 + (e.g - G) * sx,
      W = e.l * sx;
    if (x + W < 0) continue;
    const now = szol && G >= e.g && G < e.g + Math.max(e.l, 0.7),
      past = G >= e.g + e.l;
    if (e.t == 'drum') {
      const y = dy + (4 - e.x) * drow + drow / 2,
        f = szol ? Math.max(0, 1 - Math.abs(G - e.g - 0.1) / 1.1) * (G >= e.g ? 1 : 0) : 0;
      c.globalAlpha = past ? 0.3 : 0.8;
      c.fillStyle = mixC(e.x ? B : A, lum(bg) < 0.3 ? '#ffffff' : '#000000', f * 0.8);
      const R = Math.min(drow * 0.42, sx * 0.34) * (e.x == 0 ? 1.15 : 0.85) * (1 + f * 1.1);
      c.beginPath();
      c.arc(x + 3, y, Math.max(1.4, R), 0, 7);
      c.fill();
      continue;
    }
    const y = Y(e.m),
      k = tcol(e.t);
    c.fillStyle = k;
    if (now) {
      lit[e.t] = k;
      c.globalAlpha = 0.28;
      c.fillRect(x - 4, y - nh * 1.1, W + 6, nh * 2.2);
      c.globalAlpha = 1;
      c.fillStyle = mixC(k, lum(bg) < 0.3 ? '#ffffff' : '#000000', 0.45);
      c.fillRect(x, y - nh * 0.75, Math.max(3, W - 1.5), nh * 1.5);
    } else {
      c.globalAlpha = past ? 0.28 : 0.85;
      c.fillRect(x, y - nh / 2, Math.max(3, W - 1.5), nh);
    }
  }
  const T = performance.now();
  vLive = vLive.filter((v) => T - v.t < 1600);
  for (const v of vLive) {
    const d = (T - v.t) / 1000,
      x = x0 - d * w * 0.12;
    c.globalAlpha = Math.max(0, 1 - d / 1.6);
    c.fillStyle = B;
    c.beginPath();
    c.arc(x, Y(v.m), nh * (1.4 + d * 2), 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
  c.fillStyle = B;
  c.fillRect(x0 - 1, top, 2 + vK * 2, H - top - bot);
  if (full && !vRec) {
    const E2 = skSec(),
      b = G / 8,
      s = E2.find((x) => b >= x.s && b < x.s + x.l) || E2[0];
    c.fillStyle = lum(bg) < 0.3 ? '#ffffff' : '#000000';
    const F = getComputedStyle(document.body).fontFamily;
    c.font = '700 26px ' + F;
    c.fillText(s.n, 16, 40);
    c.font = '15px ' + F;
    c.fillText(tms(b) + ' / ' + tms(lenOf(S.mode) / 8), 16, 62);
    let x = 16,
      y = 88;
    for (const [t, n0] of TR) {
      if (t == 'drum' || !hear(t)) continue;
      const n = n0.replace(/&#(\d+);/g, (_, q) => String.fromCharCode(q)),
        W = c.measureText(n).width + 26;
      if (x + W > w - 8) {
        x = 16;
        y += 20;
      }
      c.fillStyle = tcol(t);
      c.globalAlpha = lit[t] ? 1 : 0.4;
      c.fillRect(x, y - 11, 12, 12);
      c.fillText(n, x + 17, y);
      x += W + 4;
    }
    c.globalAlpha = 1;
  }
}

/** viz: A látvány kirajzolása. */
function viz(cv, m) {
  const w = cv.vW || cv.clientWidth,
    H = cv.vH || cv.clientHeight;
  if (!w || !H) return;
  const D = cv.vD || Math.min(2, devicePixelRatio || 1);
  if (cv.width != Math.round(w * D) || cv.height != Math.round(H * D)) {
    cv.width = Math.round(w * D);
    cv.height = Math.round(H * D);
  }
  const c = cv.getContext('2d'),
    [bg, A, B] = th;
  c.setTransform(D, 0, 0, D, 0, 0);
  c.globalAlpha = 1;
  c.fillStyle = bg;
  c.fillRect(0, 0, w, H);
  const f = (i) => vF[Math.min(255, i | 0)] / 255,
    bin = (i, n) => f(1.5 * 110 ** (i / n)),
    t = vG / 8;
  if (m == 5) {
    vizNotes(c, w, H, cv.id == 'vc' || vRec);
    return;
  }
  if (m >= MDN && !(calm && !vRec) && mdDraw(c, w, H, D, m, vAll || !(on || vkRun || vRec || vPre))) return;
  if (m == 0 || m >= MDN || (calm && !vRec && m > 1)) {
    const n = w < 500 ? 32 : 56,
      g = w / n;
    for (let i = 0; i < n; i++) {
      const v = bin(i, n),
        z = Math.max(2, v * H * 0.82);
      c.fillStyle = mixC(A, B, i / n);
      c.fillRect(i * g + 1, H - z, g - 2, z);
      c.globalAlpha = 0.25;
      c.fillRect(i * g + 1, H - z - 6, g - 2, 3);
      c.globalAlpha = 1;
    }
  } else if (m == 1) {
    for (let q = 0; q < 3; q++) {
      c.strokeStyle = q ? B : A;
      c.globalAlpha = [1, 0.45, 0.2][q];
      c.lineWidth = 3 - q * 0.7;
      c.beginPath();
      for (let i = 0; i <= 128; i++) {
        const v = (vT[(i * 3 + q * 40) % 512] - 128) / 128,
          x = (i / 128) * w,
          y = H / 2 + v * H * (0.42 - q * 0.08);
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke();
    }
    c.globalAlpha = 1;
  } else if (m == 2) {
    const X0 = w / 2,
      Y0 = H / 2,
      R = Math.hypot(w, H) / 2;
    for (let i = 0; i < 14; i++) {
      const p = ((i + t * 2) % 14) / 14,
        rr = p * p * R * (1 + vK * 0.12);
      c.strokeStyle = mixC(A, B, (i % 7) / 6);
      c.globalAlpha = Math.min(1, p * 1.6);
      c.lineWidth = 1 + p * 7 + f(4 + i * 3) * 6;
      c.beginPath();
      for (let k = 0; k <= 6; k++) {
        const a = (k / 6) * Math.PI * 2 + t * 0.25 + i * 0.09,
          x = X0 + Math.cos(a) * rr,
          y = Y0 + Math.sin(a) * rr;
        k ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke();
    }
    c.globalAlpha = 1;
  } else if (m == 3) {
    stars = stars || Array.from({ length: 170 }, () => [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random()]);
    stars.forEach((s, i) => {
      const z = 1 - ((s[2] + t * 0.35) % 1),
        x = w / 2 + (s[0] / z) * w * 0.35,
        y = H / 2 + (s[1] / z) * H * 0.35;
      if (x < 0 || y < 0 || x > w || y > H) return;
      const v = (1 - z) * (2 + f(2 + (i % 60)) * 7);
      c.fillStyle = i % 3 ? A : B;
      c.globalAlpha = Math.min(1, (1 - z) * 1.3);
      c.beginPath();
      c.arc(x, y, v + 0.4, 0, 7);
      c.fill();
    });
    c.globalAlpha = 1;
    c.strokeStyle = B;
    c.lineWidth = 2 + vK * 5;
    c.beginPath();
    c.arc(w / 2, H / 2, Math.min(w, H) * (0.1 + vK * 0.05), 0, 7);
    c.stroke();
  } else {
    const hz = H * 0.6,
      R = Math.min(w * 0.26, H * 0.36) * (1 + vK * 0.06);
    const g = c.createLinearGradient(0, hz - R * 1.5, 0, hz);
    g.addColorStop(0, B);
    g.addColorStop(1, A);
    c.save();
    c.beginPath();
    c.rect(0, 0, w, hz);
    c.clip();
    c.fillStyle = g;
    c.beginPath();
    c.arc(w / 2, hz - R * 0.45, R, 0, 7);
    c.fill();
    c.fillStyle = bg;
    for (let i = 0; i < 6; i++) c.fillRect(0, hz - R * 0.62 + i * R * 0.13, w, 1.5 + i * R * 0.012);
    c.restore();
    const n = w < 500 ? 28 : 52;
    c.fillStyle = mixC(A, bg, 0.55);
    for (let i = 0; i < n; i++) {
      const v = bin(Math.abs(i - n / 2) * 2, n) * H * 0.2;
      c.fillRect((i * w) / n, hz - v, w / n - 1.5, v);
    }
    c.strokeStyle = A;
    c.lineWidth = 1.3;
    for (let i = 0; i < 12; i++) {
      const p = ((i + ((t * 4) % 1)) / 12) ** 2.2,
        y = hz + p * (H - hz);
      c.globalAlpha = 0.25 + p * 0.75;
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.globalAlpha = 0.6;
    for (let i = -14; i <= 14; i++) {
      c.beginPath();
      c.moveTo(w / 2 + i * w * 0.035, hz);
      c.lineTo(w / 2 + i * w * 0.3, H);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
}

/** vizFrame: A látvány egy képkockája a szóló hang alapján. */
function vizFrame(G) {
  vG = G;
  const sr = on ? bus : pv || bus,
    a = sr && sr.M.master,
    d = sr && sr.M.drum;
  if (a) {
    a.getByteFrequencyData(vF);
    a.getByteTimeDomainData(vT);
  }
  let k = 0;
  if (d) {
    if (d.getFloatTimeDomainData) d.getFloatTimeDomainData(mb);
    for (const x of mb) k = Math.max(k, Math.abs(x));
  }
  vK = Math.max(Math.min(1, k), vK * 0.88);
  if (!$('vo').hidden) viz($('vc'), S.vm);
  else if (!(eco && ++vz0 % 3) && $('vz').offsetParent && $('vz').getBoundingClientRect().bottom > 0) viz($('vz'), S.vm);
}
/* ha áll a zene, de játszol a zongorán, akkor azt mutatja */
let vkRun = 0;
/** vKey: A zongorán leütött hang megjelenítése. */
function vKey(m) {
  vLive.push({ m, t: performance.now() });
  if (on || vkRun) return;
  vkRun = 1;
  const lp = () => {
    if (on || !vLive.length) {
      vkRun = 0;
      if (!on) vRest();
      return;
    }
    vizFrame(cur0 * 8);
    requestAnimationFrame(lp);
  };
  requestAnimationFrame(lp);
}

/** vRest: Nyugalmi kép, amikor áll a zene. */
const vRest = () => {
  vG = cur0 * 8;
  vF.fill(0);
  for (let i = 0; i < 256; i++) vF[i] = Math.max(0, 90 - i * 0.6) * (0.6 + 0.4 * Math.sin(i * 0.7));
  vT.forEach((_, i) => (vT[i] = 128 + Math.sin(i / 14) * 26));
  vK = 0;
  viz($('vo').hidden ? $('vz') : $('vc'), S.vm);
  if (!$('vo').hidden) vPrev();
};

/** vName: A választott látvány neve a teljes képernyős gombon. */
const vName = () => {
  $('vgb').textContent = VM[S.vm];
  $('vgb').setAttribute('aria-label', 'Látvány: ' + VM[S.vm] + '. Mind előnézetben');
};

/** vBeat: Kitalált zene az előnézethez: lüktető színkép, hullám és mély ütés a t. másodpercben. */
function vBeat(t) {
  const k = Math.exp(-(t % 0.48) * 7);
  for (let i = 0; i < 256; i++)
    vF[i] = Math.max(0, (215 - i * 0.9) * (0.45 + 0.25 * Math.sin(i * 0.7 + t * 2.3) + 0.3 * k * Math.exp(-i / 30)));
  for (let i = 0; i < 512; i++) vT[i] = 128 + Math.sin(i / 14 + t * 5) * (26 + 50 * k) + Math.sin(i / 5 + t * 9) * 12;
  vK = k;
}

/** vPrev: Mozgó előnézet teljes képernyőn, amíg nem szól a zene. */
let vPid = 0;
function vPrev() {
  cancelAnimationFrame(vPid);
  if (calm) return;
  const t0 = performance.now(),
    g0 = cur0 * 8,
    n = Math.max(8, lenOf(S.mode));
  const lp = () => {
    if (on || $('vo').hidden) {
      $('vpi').hidden = true;
      return;
    }
    vPid = requestAnimationFrame(lp);
    if (vkRun || vRec || !$('vg').hidden) return;
    const t = (performance.now() - t0) / 1000,
      o = vG;
    vBeat(t);
    mdFake(t);
    vPre = true;
    vG = (g0 + t / st()) % n;
    try {
      viz($('vc'), S.vm);
    } finally {
      vPre = false;
      vG = o;
    }
  };
  $('vpi').hidden = false;
  vPid = requestAnimationFrame(lp);
}

/* az összes látvány kis képe egyszerre; koppintásra az lesz a választott */
let vgCb = null,
  vgBack = null,
  vgN = 0;
/** vgOpen: A látványok képes listája; most: a mostani látvány, cb: mi történjen a választottal. */
function vgOpen(most, cb) {
  vgCb = cb;
  vgBack = document.activeElement;
  if (!$('vgl').children.length)
    $('vgl').innerHTML = VM.map((n, i) => `<button data-vg="${i}"><canvas></canvas><span>${esc(n)}</span></button>`).join('');
  $('vg').hidden = false;
  /* teljes képernyőn csak a teljes képernyős elemen belül látszana */
  if (document.fullscreenElement) $('vo').append($('vg'));
  else $('topb').before($('vg'));
  document.querySelectorAll('[data-vg]').forEach((b) => {
    const z = b.dataset.vg == most;
    b.classList.toggle('on', z);
    b.setAttribute('aria-pressed', z);
    if (z) {
      b.scrollIntoView({ block: 'center' });
      b.focus({ preventScroll: true });
    }
  });
  const id = ++vgN;
  let i = 0;
  const egy = () => {
    if (id != vgN || $('vg').hidden || i >= VM.length) return;
    const b = $('vgl').children[i],
      m = i++;
    /* a MilkDrop-képek megmaradnak, a sajátok a színvilágot követik */
    if (m < MDN || !b.dataset.ok) {
      const cv = b.firstChild,
        o = [vG, vK, vRec, vF.slice(), vT.slice()];
      cv.vW = 180;
      cv.vH = 240;
      cv.vD = 1;
      vBeat(0.1);
      vG = 36;
      vRec = m < MDN;
      vAll = true;
      try {
        viz(cv, m);
        if (m < MDN || !mdBad) b.dataset.ok = 1;
      } finally {
        vAll = false;
        [vG, vK, vRec] = o;
        vF.set(o[3]);
        vT.set(o[4]);
      }
    }
    setTimeout(egy, m < MDN ? 0 : 30);
  };
  setTimeout(egy, 60);
}

/** vgClose: A képes lista bezárása. */
function vgClose() {
  $('vg').hidden = true;
  vgN++;
  if (vgBack && vgBack.isConnected) vgBack.focus({ preventScroll: true });
}
$('vgx').onclick = vgClose;
$('vgl').onclick = (e) => {
  const b = e.target.closest('[data-vg]');
  if (!b) return;
  vgClose();
  vgCb(+b.dataset.vg);
};
$('vg').addEventListener('keydown', (e) => {
  if (e.key == 'Escape') vgClose();
  e.stopPropagation();
});

/** vWake: A teljes képernyős gombok előhozása. */
const vWake = () => {
  $('vo').classList.remove('idle');
  clearTimeout(vidle);
  vidle = setTimeout(() => $('vo').classList.add('idle'), 3200);
};
/** vmOpt: A látványok listája választóhoz. */
const vmOpt = () =>
  og(
    'Saját látványok',
    VM.slice(0, MDN).map((n, i) => [i, n]),
  ) +
  og(
    'MilkDrop',
    VM.slice(MDN).map((n, i) => [i + MDN, n]),
  );
$('vzb').onclick = () => {
  $('vo').hidden = false;
  vName();
  vWake();
  try {
    const p = $('vo').requestFullscreen && $('vo').requestFullscreen();
    p && p.catch(() => {});
  } catch (e) {}
  if (!on) vRest();
};

/** vClose: A teljes képernyős látvány bezárása. */
const vClose = () => {
  $('vo').hidden = true;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  if (!on) vRest();
};
$('vx').onclick = vClose;
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && !$('vo').hidden) $('vo').hidden = true;
});
$('vnext').onclick = () => {
  S.vm = (S.vm + 1) % VM.length;
  vWake();
  vName();
  keep();
  if (!on) vRest();
};
$('vgb').onclick = () =>
  vgOpen(S.vm, (m) => {
    S.vm = m;
    vName();
    vWake();
    keep();
    if (!on) vRest();
  });
$('vplay').onclick = () => {
  pp();
  vWake();
};
$('vc').onclick = () => {
  if ($('vo').classList.contains('idle')) vWake();
  else $('vnext').click();
};
