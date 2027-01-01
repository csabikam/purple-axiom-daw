/* hangnembe illő akkord egy fokra, közeli fekvésben */

/** chNotes: Egy fok akkordjának hangjai. */
const chNotes = (d, x) => {
  const P = par(),
    N = [0, 2, 4, ...(x ? [6] : [])].map((k) => (S.key + P[(d + k) % 7]) % 12);
  return [
    ...new Set(
      N.map((p) => {
        let m = 48 + p;
        while (m < 57) m += 12;
        return m;
      }),
    ),
  ].sort((a, b) => a - b);
};

/** chPlay: Akkord megszólaltatása egy ujjal. */
function chPlay(d, x, t) {
  audio();
  pv = pv || mkbus(ac, true);
  pv.set();
  const N = chNotes(d, x),
    V = S.uacc || S.ainst == 'pad' ? 0.17 : 0.21;
  N.forEach((m) => tone(ac, pv.T.acc, m, t, 0.9, S.uacc ? 'my:acc' : S.ainst, V, 1));
  const r = 36 + ((S.key + par()[d % 7]) % 12);
  tone(ac, pv.T.acc, r + 12, t, 0.9, S.uacc ? 'my:acc' : S.ainst, V * 0.8, 1);
  return N;
}

/** ch7: Négyeshangzat neve. */
const ch7 = (d) => {
  const P = par(),
    a = (P[(d + 6) % 7] - P[d] + 12) % 12,
    n = cname(d);
  return /dim/.test(n) ? n.replace(/dim/, a == 9 ? 'dim7' : 'm7b5') : n + (a == 11 ? 'maj7' : '7');
};

/** jpT: A párna indulási ideje az ütemhez igazítva. */
const jpT = (u) => {
  const o = S.qz;
  if (o != 'off') S.qz = u;
  const t = qTime();
  S.qz = o;
  return t;
};

/** jpDrum: Dobpárna hangja. */
function jpDrum(k) {
  audio();
  pv = pv || mkbus(ac, true);
  pv.set();
  const t = jpT('1/16'),
    D = pv.T.drum;
  if (typeof k == 'number') {
    hit(ac, D, t, k);
    return jpRec(k, t);
  }
  if (k == 'g') hit(ac, D, t, 1, 0.35);
  if (k == 'r') for (let i = 0; i < 4; i++) hit(ac, D, t + (i * st()) / 2, 1, 0.4 + i * 0.16);
  if (k == 'c') crash(ac, D, t, 0.24);
  if (k == 'x') {
    sweep(ac, D, t, 1.8, 7000, 900, 0.3, 0.001);
    crash(ac, D, t, 0.26);
    hit(ac, D, t, 0);
  }
  if (k[0] == 'p') phit(ac, D, t, +k[1], 1.4);
  if (k == 'b') {
    if (S.bg.on) bvoice(ac, pv.T.bass, { m: 36 + (S.key % 12) + (S.bg.p.oct || 0) * 12, pr: null, e: 4, acc: true }, t);
    else tone(ac, pv.T.bass, 36 + (S.key % 12), t, 0.5, S.ubass ? 'my:bass' : 'bass', 0.5, 1);
  }
}
/* dobfelvétel a loopba, tizenhatodra igazítva */

/** jpRec: Dobpárna felvétele a loopba. */
function jpRec(k, t) {
  capHit(k, t);
  if (!rec || !on || S.mode == 'song' || !q.length) return;
  let a = q[0];
  for (const y of q) if (y[1] <= ac.currentTime) a = y;
  const s = ((Math.round((a[0] + Math.max(0, (t - a[1]) / st())) * 2) % 16) + 16) % 16;
  S.beat = [...S.beat];
  const r = [...(S.beat[k] || '0'.repeat(16))];
  if (r[s] == '0') {
    r[s] = '1';
    S.beat[k] = r.join('');
    S.di = -1;
    S.drum = true;
    touch('drum');
    keyM = {};
    draw();
  }
}

/** jpView: A párnák kirajzolása. */
function jpView() {
  document.querySelectorAll('#jpt [data-jm]').forEach((b) => {
    const z = b.dataset.jm == jpM;
    b.classList.toggle('on', z);
    b.setAttribute('aria-pressed', z);
  });
  $('jpg').classList.toggle('sc', jpM == 'sc');
  const L =
    jpM == 'sc'
      ? JSC.slice(0, 8).map((x, i) => [x[0], 's' + i])
      : jpM == 'drum'
        ? JPD.map((x) => [x[0], 'd' + x[1]])
        : jpM == 'acc'
          ? [
              ...Array.from({ length: 7 }, (_, i) => [cname(i), 'a' + i + '0']),
              ...Array.from({ length: 7 }, (_, i) => [ch7(i), 'a' + i + '1']),
              ['Basszus', 'db'],
              ['Cintányér', 'dc'],
            ]
          : Array.from({ length: 16 }, (_, i) => [nm(jpN(i)), 'n' + i]);
  $('jpg').innerHTML = L.map(
    ([n, k], i) =>
      `<button data-jp="${k}"${(jpM == 'mel' && i % sc().length == 0) || (jpM == 'acc' && k == 'a00') ? ' class="ro"' : ''}>${n}</button>`,
  ).join('');
  {
    const z = jpM == 'drum' ? dbOn() : jpM == 'mel' ? cqOn : chM;
    $('jpc').hidden = jpM == 'sc';
    $('jpc').textContent =
      jpM == 'drum'
        ? 'Csak dob alap: ' + (dbOn() ? 'be' : 'ki')
        : jpM == 'mel'
          ? 'Kérdezz-felelek: ' + (z ? 'be' : 'ki')
          : 'A lenti zongora is akkordot játsszon: ' + (z ? 'be' : 'ki');
    $('jpc').setAttribute('aria-pressed', z);
    $('jpc').classList.toggle('on', z);
  }
  capView();
  jpSync();
}

/** jpN: A skálapárna hangmagassága. */
const jpN = (i) => {
  const s = sc();
  return base() + s[i % s.length] + 12 * Math.floor(i / s.length) - (s.length < 6 ? 0 : 0);
};

/** jpHit: Egy párna leütése. */
function jpHit(k) {
  if (k[0] == 's') return scGo(+k[1]);
  audio();
  {
    const t = jpT(k[0] == 'a' ? '1/8' : '1/16');
    lpLog(k, t);
    if (k[0] == 'n') cqNote(+k.slice(1), t);
  }
  if (k[0] == 'd') {
    const v = k.slice(1);
    jpDrum(/^\d$/.test(v) ? +v : v);
  } else if (k[0] == 'a') chPlay(+k[1], k[2] == '1', jpT('1/8'));
  else {
    audio();
    pv = pv || mkbus(ac, true);
    pv.set();
    const m = jpN(+k.slice(1)),
      q = instOf('mel');
    tone2('mel', ac, pv.T.mel, m, jpT('1/16'), 0.5, q == 'my' ? 'my:mel' : q, 0.5, false);
    recNote(m);
  }
}

/** jpOpen: A jam felület megnyitása. */
function jpOpen() {
  $('jp').hidden = false;
  document.body.style.overflow = 'hidden';
  if (!MEL().includes(S.nt) || S.nt != 'mel') {
    setNT('mel');
    draw();
  }
  jpView();
  jpSync();
  $('jpx').focus();
}

/** jpClose: A jam felület bezárása. */
function jpClose() {
  if (rec) recSet(false);
  if (LPR) lpEnd(true);
  if (cqOn) cqSet(false);
  jpFx('');
  $('jp').hidden = true;
  document.body.style.overflow = '';
  $('jpo').focus();
}

/** jpSync: A jam felület állapotának frissítése. */
const jpSync = () => {
  if ($('jp').hidden) return;
  $('jpp').textContent = on ? 'STOP' : 'PLAY';
  $('jpp').style.background = on ? '#ff4a5a' : '#2bdc5c';
  $('jpr').classList.toggle('on', rec);
  $('jpr').setAttribute('aria-pressed', rec);
  if (LPR && ac && ac.currentTime > LPR.t0 + LPR.L * st() - 0.02) lpEnd();
  lpView();
  $('jpq').style.visibility = LPR ? 'hidden' : '';
  const g = cqOn ? cqG() : 0,
    w = LPR && (ac.currentTime - LPR.t0) / st();
  $('jps').textContent = LPR
    ? w < 0
      ? 'Kezdés: ' + Math.max(1, Math.ceil(-w / 2))
      : `Felvétel: ${Math.min(LPR.L / 8, (w >> 3) + 1)}. ütem a ${LPR.L / 8}-ből`
    : cqOn
      ? g < 16
        ? 'Te jössz, játssz két ütemet'
        : 'Most én válaszolok'
      : scQ >= 0 || scN >= 0
        ? (scN >= 0 ? 'Szól: ' + JSC[scN][0] : '') + (scQ >= 0 ? (scN >= 0 ? ', ' : '') + 'jön: ' + JSC[scQ][0] : '')
        : on
          ? S.mode == 'song'
            ? 'Szól a dal'
            : 'Szól a loop'
          : 'Indítsd el a zenét, és játssz rá';
  $('jps').classList.toggle('hot', !!LPR || (cqOn && g < 16));
  if (jpM == 'sc')
    document.querySelectorAll('#jpg [data-jp]').forEach((b, i) => {
      b.classList.toggle('cur', i == scN);
      b.classList.toggle('nxt', i == scQ);
      b.setAttribute('aria-pressed', i == scN);
    });
  if (jpM == 'sc' || cqOn || cqL) capView();
};
setInterval(jpSync, 250);
$('jpo').onclick = jpOpen;
$('jpx').onclick = jpClose;
$('jpp').onclick = () => {
  $('play2').click();
  jpSync();
};
$('jpr').onclick = () => {
  recSet(!rec);
  jpSync();
};
$('jpt').onclick = (e) => {
  const m = e.target.dataset.jm;
  if (m) {
    if (rec) recSet(false);
    jpM = m;
    jpView();
  }
};
$('jpc').onclick = () => {
  if (jpM == 'drum') return dbGo();
  if (jpM == 'mel') return cqSet(!cqOn);
  chM = !chM;
  try {
    localStorage.setItem('axiom-akkordujj', chM ? 1 : 0);
  } catch (e) {}
  jpView();
};
$('jpg').onpointerdown = (e) => {
  const b = e.target.closest('[data-jp]');
  if (!b) return;
  e.preventDefault();
  jpHit(b.dataset.jp);
  b.classList.add('dn');
  setTimeout(() => b.classList.remove('dn'), 140);
};
$('jpg').onclick = (e) => {
  const b = e.target.closest('[data-jp]');
  if (b && e.detail == 0) jpHit(b.dataset.jp);
};
$('jp').addEventListener('keydown', (e) => {
  if (e.key == 'Escape') jpClose();
});
/* előadó effektek: amíg nyomod, hat; elengedve visszaáll */
let fxN = '',
  bdT = 0;

/** jpFx: Előadó effekt be- és kikapcsolása. */
function jpFx(k) {
  if (k == fxN) return;
  const B = bus && bus.px,
    old = fxN;
  fxN = k;
  clearTimeout(bdT);
  document.querySelectorAll('[data-pf]').forEach((b) => {
    const z = b.dataset.pf == k;
    b.classList.toggle('on', z);
    b.setAttribute('aria-pressed', z);
  });
  if (!B) return;
  const t = ac.currentTime + 0.005;
  if (old) B.off(old, t);
  if (k) B.on(k, t);
  if (old == 'bd') {
    sweep(ac, bus.T.drum, t, 1.8, 7000, 900, 0.3, 0.001);
    crash(ac, bus.T.drum, t, 0.26);
  }
  if (k == 'bd') {
    const t0 = performance.now(),
      go = () => {
        if (fxN != 'bd' || !on || !bus) return;
        const p = Math.min(1, (performance.now() - t0) / (st() * 16e3));
        hit(ac, bus.T.drum, ac.currentTime + 0.01, 1, 0.25 + 0.55 * p);
        bdT = setTimeout(go, (st() * 1e3) / (p < 0.35 ? 1 : p < 0.75 ? 2 : 4));
      };
    go();
  }
}
document.querySelectorAll('[data-pf]').forEach((b) => {
  const up = () => {
    if (fxN == b.dataset.pf) jpFx('');
  };
  b.onpointerdown = (e) => {
    e.preventDefault();
    if (!on) {
      toast('Előbb indítsd el a zenét.');
      return;
    }
    try {
      b.setPointerCapture(e.pointerId);
    } catch (x) {}
    jpFx(b.dataset.pf);
  };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = up;
  b.oncontextmenu = (e) => e.preventDefault();
  b.onkeydown = (e) => {
    if ((e.key == ' ' || e.key == 'Enter') && !e.repeat) {
      e.preventDefault();
      if (on) jpFx(b.dataset.pf);
    }
  };
  b.onkeyup = (e) => {
    if (e.key == ' ' || e.key == 'Enter') up();
  };
  b.onblur = up;
});
/* borítókép: a dal színeiből és dallamából rajzolt, minden dalnál más kép */
let cvS = 0,
  cvK = 0;
/** coverDraw: Borítókép rajzolása a dalból. */
function coverDraw() {
  const c = $('cvc'),
    W = 1400,
    x = c.getContext('2d');
  c.width = c.height = W;
  let sd = 1 + cvS * 7919 + S.bpm * 31 + S.key * 977 + ((S.chords || []).reduce((a, v) => a * 7 + v, 3) % 99991);
  const R = () => {
      sd = (sd * 16807) % 2147483647;
      return sd / 2147483647;
    },
    g0 = getComputedStyle(document.body),
    cs = (k) => g0.getPropertyValue(k).trim() || getComputedStyle(document.documentElement).getPropertyValue(k).trim(),
    A = th[0],
    B = th[1],
    C = th[2],
    N = inPart((S.parts.find((p) => /^(Drop|Refrén)/.test(p.name)) || { id: S.pid }).id, () => notesOf('mel').map((n) => ({ ...n }))),
    n8 = Math.max(8, ...N.map((n) => n.s + n.l)),
    mxr = Math.max(1, ...N.map((n) => n.r)),
    g = x.createLinearGradient(0, 0, W * (0.3 + R() * 0.7), W);
  g.addColorStop(0, A);
  g.addColorStop(1, mixC(A, cvK % 2 ? C : B, 0.28));
  x.fillStyle = g;
  x.fillRect(0, 0, W, W);
  const my = W * 0.4,
    D = N.length ? N : Array.from({ length: 16 }, (_, i) => ({ s: i * 2, r: Math.floor(R() * 8), l: 1 + R() * 2 })),
    m1 = N.length ? n8 : 32,
    m2 = N.length ? mxr : 8;
  if (cvK == 0) {
    const r0 = W * 0.115,
      rot = R() * 6.28;
    D.forEach((n) => {
      const a = rot + (n.s / m1) * 6.283,
        b = (n.l / m1) * 6.283 * 0.86,
        h = W * (0.03 + (0.17 * (n.r + 1)) / (m2 + 1));
      x.fillStyle = n.r % 2 ? C : B;
      x.beginPath();
      x.arc(W / 2, my, r0 + h, a, a + b);
      x.arc(W / 2, my, r0, a + b, a, true);
      x.fill();
    });
    [...(S.beat[0] || '').padEnd(16, '0')].forEach((v, i) => {
      const a = rot + (i / 16) * 6.283;
      x.fillStyle = v == '0' ? mixC(A, B, 0.35) : B;
      x.beginPath();
      x.arc(W / 2 + Math.cos(a) * r0 * 0.68, my + Math.sin(a) * r0 * 0.68, v == '0' ? 7 : 15, 0, 7);
      x.fill();
    });
  } else if (cvK == 1) {
    const n = 5,
      m = W * 0.1,
      z = (W - 2 * m) / n;
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < n; i++) {
        const q = D[(j * n + i) % D.length],
          X = m + i * z,
          Y = m + j * z,
          k = Math.floor(R() * 4),
          big = q.l > 2;
        x.fillStyle = mixC(A, B, 0.12 + 0.2 * R());
        x.fillRect(X + 5, Y + 5, z - 10, z - 10);
        x.save();
        x.beginPath();
        x.rect(X + 5, Y + 5, z - 10, z - 10);
        x.clip();
        x.fillStyle = q.r % 3 ? B : C;
        x.beginPath();
        x.moveTo(X + 5 + (k % 2) * (z - 10), Y + 5 + (k > 1) * (z - 10));
        x.arc(X + 5 + (k % 2) * (z - 10), Y + 5 + (k > 1) * (z - 10), (z - 10) * (big ? 0.98 : 0.35 + (0.5 * q.r) / m2), 0, 7);
        x.fill();
        x.restore();
      }
  } else {
    const Q = D.slice(0, 18),
      q0 = Math.min(...Q.map((n) => n.r)),
      q1 = Math.max(q0 + 1, ...Q.map((n) => n.r));
    Q.forEach((n, i) => {
      x.globalAlpha = 0.2 + 0.35 * R();
      x.fillStyle = i % 3 ? B : C;
      x.beginPath();
      x.arc(
        W * (0.1 + (0.8 * i) / Math.max(1, Q.length - 1)),
        W * (0.64 - (0.48 * (n.r - q0)) / (q1 - q0)),
        W * (0.05 + 0.045 * n.l + 0.05 * R()),
        0,
        7,
      );
      x.fill();
    });
    x.globalAlpha = 1;
  }
  const F = g0.fontFamily,
    T = ($('cvt').value.trim() || S.nm || 'Névtelen dal').slice(0, 60),
    fg = lum(A) < 0.35 ? '#ffffff' : '#000000';
  x.fillStyle = fg;
  x.textAlign = 'left';
  let fs = 112;
  const wr = () => {
    x.font = `700 ${fs}px ${F}`;
    const o = [];
    let l = '';
    for (const w of T.split(/\s+/)) {
      if (l && x.measureText(l + ' ' + w).width > W * 0.86) {
        o.push(l);
        l = w;
      } else l = l ? l + ' ' + w : w;
    }
    o.push(l);
    return o;
  };
  let L = wr();
  while ((L.length > 2 || L.some((l) => x.measureText(l).width > W * 0.86)) && fs > 44) {
    fs -= 6;
    L = wr();
  }
  L.slice(0, 2).forEach((l, i) => x.fillText(l, W * 0.07, W * 0.9 - (Math.min(2, L.length) - 1 - i) * fs * 1.08));
  x.font = `500 38px ${F}`;
  x.globalAlpha = 0.8;
  x.fillText($('cva').value.trim().slice(0, 50) || 'Purple Axiom', W * 0.07, W * 0.95);
  x.globalAlpha = 1;
}
$('cvo').ontoggle = () => {
  if ($('cvo').open) coverDraw();
};
$('cvt').oninput = $('cva').oninput = () => coverDraw();
$('cvn').onclick = () => {
  cvS++;
  cvK = (cvK + 1) % 3;
  coverDraw();
};
$('cvd').onclick = () => {
  coverDraw();
  $('cvc').toBlob(
    (b) => b && save('Borito ' + (($('cvt').value || S.nm || 'dal').replace(/[^\p{L}\d ._-]/gu, '').slice(0, 40) || 'dal') + '.png', b),
    'image/png',
  );
};
