try {
  vt = localStorage.getItem('axiom-fuggo') == '1';
} catch (e) {}

/** gBox: Egy hang vagy cella helye a dallamrácson, mindkét nézetben. */
const gBox = (s, l, r, a, b, c, d) => {
  const t = s * cw + a,
    w = l * cw - b,
    p = (vt ? r : rows() - 1 - r) * PU + c,
    q = PU - d;
  return vt ? `top:${t}px;height:${w}px;left:${p}px;width:${q}px` : `left:${t}px;width:${w}px;top:${p}px;height:${q}px`;
};

/** nBox: Egy szerkeszthető hang helye a dallamrácson. */
const nBox = (x) => (vt ? gBox(x.s, x.l, x.r, 0.5, 1, 1, 2) : gBox(x.s, x.l, x.r, 2, 3, 2, 3));
$('vtb').onclick = () => {
  vt = !vt;
  S.zoom = 1;
  try {
    localStorage.setItem('axiom-fuggo', vt ? 1 : 0);
  } catch (e) {}
  draw();
  if (vt) scrollTo(0, scrollY + $('sc').getBoundingClientRect().top - $('topb').offsetHeight);
};
/* lépésrács: telefonon a két félütem egymás alatt van, így görgetés nélkül látszik az egész ütem */

/** blk: Lépésrács HTML-je a dobhoz és a basszushoz; telefonon két sorban. */
const blk = (rows) =>
  (innerWidth < 700
    ? [
        [0, 8],
        [8, 16],
      ]
    : [[0, 16]]
  )
    .map(
      ([a, b]) =>
        `<section class="bl" data-a="${a}" data-n="${b - a}">${rows.map(([n, c, f]) => `<div class="${c}${b - a == 8 ? ' w8' : ''}"><span>${n}</span>${Array.from({ length: b - a }, (_, q) => f(a + q)).join('')}</div>`).join('')}<i class="gh"></i></section>`,
    )
    .join('');
/* dobrács fentről lefelé: a sorok az ütem tizenhatodai (1, 1.2, 1.3, 1.4, 2...), az oszlopok a dobok */
let vd = false;
try {
  vd = localStorage.getItem('axiom-fuggo-dob') == '1';
} catch (e) {}

/** drumV: A dobrács fentről lefelé nézete: függőlegesen az idő, vízszintesen a dobok. */
function drumV(cell, N) {
  const a = $('bot').getBoundingClientRect().top - $('topb').offsetHeight;
  $('dobok').style.setProperty('--dvh', Math.max(22, Math.min(44, Math.floor((a - 26 - 3 - 18 - 16 * 3 - 10) / 16))) + 'px');
  return `<section class="bl n${N.length}" data-a="0" data-n="16"><div class="dh"><span></span>${N.map((n) => `<span>${n}</span>`).join('')}</div>${Array.from({ length: 16 }, (_, j) => `<div class="dv${j % 4 ? '' : ' q'}"><span class="${j % 4 ? '' : 'q'}">${(j >> 2) + 1}${j % 4 ? '.' + ((j % 4) + 1) : ''}</span>${N.map((_, i) => cell(i, j)).join('')}</div>`).join('')}<i class="gh y"></i></section>`;
}
const KKN = [
    ['d', 'Mélység'],
    ['l', 'Hossz'],
    ['c', 'Csattanás'],
    ['f', 'Teltség'],
  ],
  KKP = {
    Feszes: { d: 40, l: 22, c: 64, f: 52 },
    'Mély techno': { d: 72, l: 62, c: 38, f: 66 },
    Kemény: { d: 50, l: 44, c: 82, f: 92 },
    'Hosszú, 808-as': { d: 78, l: 96, c: 26, f: 58 },
    Puha: { d: 58, l: 46, c: 10, f: 24 },
  };
$('kkr').innerHTML = KKN.map(
  ([k, n]) =>
    `<div class="tr"><label for="kk_${k}">${n}</label><input type="range" id="kk_${k}" data-kk="${k}" min="0" max="100"><output id="ko_${k}"></output></div>`,
).join('');
$('kkp').innerHTML = Object.keys(KKP)
  .map((n) => `<button data-kp="${n}">${n}</button>`)
  .join('');

/** kickView: A lábdob-műhely tekerői és hullámképe. */
function kickView() {
  const v = { ...KK0, ...S.kk },
    J = JSON.stringify(v);
  for (const [k] of KKN) {
    $('kk_' + k).value = v[k];
    $('ko_' + k).textContent = (v[k] > 50 ? '+' : v[k] < 50 ? '−' : '') + Math.abs(v[k] - 50);
  }
  for (const b of $('kkp').children) {
    const z = JSON.stringify(KKP[b.dataset.kp]) == J;
    b.classList.toggle('on', z);
    b.setAttribute('aria-pressed', z);
  }
  const x = drumBuf(S.kit, 0).getChannelData(0),
    W = 320,
    sp = (0.6 * 44100) / W;
  let p = '';
  for (let i = 0; i < W; i++) {
    let a = 0,
      b = 0;
    for (let q = (i * sp) | 0; q < (i + 1) * sp && q < x.length; q += 3) {
      a = Math.max(a, x[q]);
      b = Math.min(b, x[q]);
    }
    p += `M${i} ${(30 - a * 27).toFixed(1)}V${(30.6 - b * 27).toFixed(1)}`;
  }
  $('kks').innerHTML = `<path d="${p}" stroke="var(--note)" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`;
  $('kkm').textContent = smpOf((S.smp || {})[0]) ? 'Most a saját lábdob-mintád szól, ezért itt nem hallasz változást.' : '';
}

/** kickPlay: A lábdob meghallgatása. */
const kickPlay = () => {
  if (on) return;
  audio();
  pv = pv || mkbus(ac, true);
  pv.set();
  hit(ac, pv.T.drum, ac.currentTime + 0.03, 0);
};
$('kkr').oninput = (e) => {
  const k = e.target.dataset.kk;
  if (!k) return;
  S.kk = { ...KK0, ...S.kk, [k]: +e.target.value };
  keyM = {};
  touch('drum');
  kickView();
};
$('kkr').onchange = () => {
  draw();
  kickPlay();
};
$('kkp').onclick = (e) => {
  const p = KKP[e.target.dataset.kp];
  if (!p) return;
  S.kk = { ...p };
  touch('drum');
  draw();
  kickPlay();
};
$('kkz').onclick = () => {
  S.kk = null;
  touch('drum');
  draw();
  kickPlay();
};
$('kkt').onclick = () => {
  if (on) toast('Szól a dal, ott hallod a változást.');
  else kickPlay();
};
$('cab').onclick = () => {
  S.ca = S.ca ? 0 : 1;
  touch('drum');
  draw();
};
$('pcr').onclick = (e) => {
  const { i, j } = e.target.dataset;
  if (j == null) return;
  S.pb = [...S.pb];
  const a = [...S.pb[i]];
  a[j] = a[j] == '1' ? '2' : a[j] == '2' ? '0' : '1';
  S.pb[i] = a.join('');
  touch(pcId());
  draw();
  $('pcr').querySelector(`[data-i="${i}"][data-j="${j}"]`).focus({ preventScroll: true });
};
$('pcnew').onclick = () => {
  redo1(pcId());
  draw();
  if (!on) replay();
};
$('pcsnd').onclick = () => {
  snd1(pcId());
  touch(pcId());
  draw();
  if (!on) replay();
};
$('pcadd').onclick = () => {
  if (!addTrack('perc')) return hint('Legfeljebb 12 hangszer lehet.');
  draw();
  if (!on) replay();
};
$('lz').oninput = (e) => {
  S.lz = +e.target.value;
  touch('drum');
  keyM = {};
};
$('lz').onchange = () => draw();
$('vdb').onclick = () => {
  vd = !vd;
  try {
    localStorage.setItem('axiom-fuggo-dob', vd ? 1 : 0);
  } catch (e) {}
  draw();
  if (vd) scrollTo(0, scrollY + $('dr').getBoundingClientRect().top - $('topb').offsetHeight);
};

/** ghMove: A lejátszótű mozgatása a lépésrácson. */
function ghMove(id, G, vis) {
  if (id != 'bsq' && vd) {
    const b = $(id).firstElementChild,
      g = b && b.lastElementChild;
    if (!b || !b.offsetParent) return;
    g.style.opacity = vis ? 1 : 0;
    if (vis) {
      const j = (G * 2) % 16,
        q = Math.floor(j),
        R = b.children,
        A = R[q + 1],
        y = A.offsetTop,
        y2 = q < 15 ? R[q + 2].offsetTop : y + A.offsetHeight + 3;
      g.style.transform = `translateY(${y + (j - q) * (y2 - y)}px)`;
    }
    return;
  }
  const L = $(id).querySelectorAll('.bl');
  if (!L.length || !L[0].offsetParent) return;
  const j = (G * 2) % 16;
  for (const b of L) {
    const a = +b.dataset.a,
      n = +b.dataset.n,
      g = b.lastElementChild,
      z = vis && j >= a && j < a + n;
    g.style.opacity = z ? 1 : 0;
    if (z) {
      const c = b.firstElementChild.children,
        x = c[1].offsetLeft,
        w = c[2].offsetLeft - x;
      g.style.transform = `translateX(${x + (j - a) * w}px)`;
      const s = $(id),
        X = x + (j - a) * w;
      if (foll && s.scrollWidth > s.clientWidth + 4 && (X - x < s.scrollLeft - 2 || X > s.scrollLeft + s.clientWidth - 10))
        s.scrollLeft = X - x;
    }
  }
}

/** draw: A teljes felület újrarajzolása az állapotból, a végén ment. */
function draw() {
  syncTR();
  while (S.beat.length < 5) S.beat.push('0'.repeat(16));
  fix();
  const n = S.bars * 8,
    R = rows(),
    W = $('sc').clientWidth;
  $('sc').classList.toggle('vt', vt);
  $('vtb').classList.toggle('on', vt);
  $('vtb').setAttribute('aria-pressed', vt);
  if (vt) {
    PU = (W - 80) / R;
    const a = $('bot').getBoundingClientRect().top - $('topb').offsetHeight - 34;
    cw = Math.max(6, a / n) * S.zoom;
  } else {
    PU = RH;
    cw = Math.round(Math.max(30, Math.floor((W - 44) / n)) * S.zoom);
  }
  $('lab').innerHTML = Array.from({ length: R }, (_, i) => {
    const r = R - 1 - i;
    return `<div class="${r % sc().length ? '' : 't'}"${vt ? ` style="width:${PU}px"` : ''}>${nm(midi(r))}</div>`;
  }).join('');
  $('side').style.width = vt ? '' : n * cw + 'px';
  $('ch').style.height = vt ? n * cw + 'px' : ''; /* időegységek: ütem és ütés, nagyításnál a nyolcadok is (+) */
  if (vt) {
    const e = cw >= 13 ? 1 : cw * 2 >= 12 ? 2 : 4;
    let t = '';
    for (let s = 0; s < n; s += e)
      t += `<span class="${s % 8 ? '' : 'q'}" style="top:${s * cw + (s % 8 ? 1 : 2)}px">${(s >> 3) + 1}${s % 8 ? '.' + (((s % 8) >> 1) + 1) + (s % 2 ? '+' : '') : ''}</span>`;
    $('tim').innerHTML = t;
  } else $('tim').innerHTML = '';
  $('ch').innerHTML = S.chords
    .map(
      (c, b) =>
        `<div><select id="c${b}" aria-label="${b + 1}. ütem akkordja">${ROM.map((_, d) => `<option value="${d}"${d == c ? ' selected' : ''}>${cname(d)}</option>`).join('')}</select></div>`,
    )
    .join('');
  let h = '';
  for (let b = 0; b < S.bars; b++)
    for (let r = 0; r < R; r++) if (fits(r, b)) h += `<i class="ct" style="${gBox(b * 8, 8, r, 0, 0, 0, 0)}"></i>`;
  for (let r = 1; r < R; r++)
    h += `<i style="${vt ? `top:0;bottom:0;left:${r * PU}px;width:1px` : `left:0;right:0;top:${r * RH}px;height:1px`};background:var(--line)"></i>`;
  for (let s = 1; s < n; s++)
    if (!vt || (s % 2 == 0 && cw * 2 > 11) || s % 8 == 0)
      h += `<i style="${vt ? `left:0;right:0;top:${s * cw}px;height:${s % 8 ? 1 : 2}px` : `top:0;bottom:0;left:${s * cw}px;width:${s % 8 ? 1 : 2}px`};background:${s % 8 ? 'var(--line)' : 'var(--l3)'}"></i>`;
  for (const t of MEL())
    if (t != S.nt && here(t))
      h += notesOf(t)
        .filter((x) => x.s < n && x.r < R)
        .map(
          (x) =>
            `<i style="${vt ? gBox(x.s, x.l, x.r, 1, 2, PU * 0.32, PU * 0.64) : gBox(x.s, x.l, x.r, 2, 3, 9, 17)};border-radius:3px;background:var(--l3)"></i>`,
        )
        .join('');
  h += S.notes.map((x, i) => `<i class="nt" data-i="${i}" style="${nBox(x)}"></i>`).join('');
  cur.r = cl(cur.r);
  cur.s = Math.min(cur.s, n - 1);
  $('roll').style.height = (vt ? n * cw : R * RH) + 'px';
  $('roll').style.width = vt ? R * PU + 'px' : '';
  $('roll').innerHTML = h + `<i id="cur" style="${gBox(cur.s, 1, cur.r, 0, 0, 0, 0)}"></i><i id="head"></i>`;
  topSc();
  $('strict').classList.toggle('on', S.strict);
  $('strict').setAttribute('aria-pressed', S.strict);
  $('sknote').textContent =
    'Hangjai: ' +
    sc()
      .map((x) => nm(S.key + x))
      .join(' ') +
    (S.strict
      ? '. A dallam, az akkord és a basszus is csak ezeket használja.'
      : '. A stílusváltás átállíthatja, és a kíséretben más hang is lehet.');
  $('bars').innerHTML = [1, 2, 4, 8, 16, 32]
    .map((b) => `<option value="${b}">${b} ütem (${Math.max(1, Math.round((b * 240) / S.bpm))} mp)</option>`)
    .join('');
  for (const k of ['key', 'scale', 'inst', 'bars', 'mood', 'bpm']) $(k).value = S[k];
  $('inst').value = instOf(S.nt);
  document.querySelectorAll('#bq button').forEach((b) => b.classList.toggle('on', b.dataset.bp == S.bpm));
  $('bv').textContent = S.bpm;
  $('prog').innerHTML =
    '<option value="-1">Saját</option>' + PR.map((p, i) => `<option value="${i}">${p.map(cname).join(' – ')}</option>`).join('');
  $('prog').value = PR.findIndex((p) => S.chords.every((c, i) => c == p[i % 4]));
  {
    const x = $('sty').scrollLeft;
    styBar();
    $('sty').scrollLeft = x;
  }
  document.querySelectorAll('#sty [data-s]').forEach((b) => {
    const z = b.dataset.s == S.style;
    b.classList.toggle('on', z);
    b.setAttribute('aria-pressed', z);
  });
  S.dv = S.dv || ((S.di = -1), drums5());
  $('dv').innerHTML =
    DN.map((n, i) => `<button data-v="${i}" class="${i == S.di ? 'on' : ''}" aria-pressed="${i == S.di}">${n}</button>`).join('') +
    '<button id="dnew">Másik öt</button>';
  $('kit').value = S.kit;
  document.querySelectorAll('.ov').forEach((x) => (x.textContent = (S.oct > 0 ? '+' : '') + S.oct));
  document.querySelectorAll('[data-oct]').forEach((b) => (b.disabled = S.oct == +b.dataset.oct * 2));
  if (document.activeElement != $('sname')) $('sname').value = S.nm;
  if (synReady) {
    kView();
    piano();
    dockView();
    partBar();
    songView();
    synView();
    basView();
    sndView();
    trkView();
    chordView();
    tstView();
    evView();
    stView();
    ghView();
    dlmView();
    $('qzs').value = S.qz;
    mqView();
    smpView();
    if (!on) {
      vRest();
      if (cur0 >= lenOf(S.mode) / 8) cur0 = 0;
      skView(cur0 * 8);
    }
    $('ksnd').textContent = 'Most ez szól: ' + sndName('mel');
  }
  $('loop').textContent = S.loop ? 'Loop' : 'Egyszer';
  if (document.activeElement != $('nbpm')) $('nbpm').value = S.bpm;
  $('stb').textContent = 'Stílus tempója: ' + (ST[S.style] || ST.pop)[3];
  detail();
  $('vmaster').value = S.master;
  $('omaster').textContent = S.master;
  for (const [k] of TR) {
    $('st' + k).classList.toggle('sel', k == S.sel);
    $('n' + k).setAttribute('aria-pressed', k == S.sel);
    const z = S.solo.includes(k);
    $('s' + k).classList.toggle('on', z);
    $('s' + k).setAttribute('aria-pressed', z);
    $('v' + k).value = S.mix[k];
    $('o' + k).textContent = S.mix[k];
  }
  for (const [k] of FX) {
    $(k).value = S[k];
    $('o' + k).textContent = S[k];
  }
  {
    const N = ['Lábdob', 'Pergő', 'Cin', 'Taps', 'Nyitott cin'],
      cell = (i, j) => {
        const x = S.beat[i][j];
        return `<button data-i="${i}" data-j="${j}" class="${x == '1' ? 'on ' : x == '2' ? 'so ' : x == '3' ? 'r2 ' : x == '4' ? 'r3 ' : ''}${j % 4 ? '' : 'b'}" aria-pressed="${x > '0'}" aria-label="${N[i]}, ${j + 1}. lépés${x == '2' ? ', halk' : x > '2' ? ', pörgés, ' + (x - 1) + ' ütés' : ''}"></button>`;
      };
    $('lz').value = S.lz || 0;
    $('vdb').classList.toggle('on', vd);
    $('vdb').setAttribute('aria-pressed', vd);
    $('dr').innerHTML = vd
      ? drumV(cell, ['Lábdob', 'Pergő', 'Cin', 'Taps', 'Nyitott'])
      : blk(N.map((n, i) => [n, '', (j) => cell(i, j)]));
    $('cab').classList.toggle('on', !!S.ca);
    $('cab').setAttribute('aria-pressed', !!S.ca);
    if (synReady) {
      nuView();
      if ($('vrg').offsetParent) vrView();
    }
    if (synReady && $('dr').offsetParent) kickView();
    const P = pcId();
    $('pcadd').hidden = !!P;
    $('pcr').hidden = $('pcnew').parentNode.hidden = !P;
    if (P) {
      if (!S.pb) S.pb = Array(6).fill('0'.repeat(16));
      const pc = (i, j) => {
        const x = S.pb[i][j];
        return `<button data-i="${i}" data-j="${j}" class="${x == '1' ? 'on ' : x == '2' ? 'so ' : ''}${j % 4 ? '' : 'b'}" aria-pressed="${x > '0'}" aria-label="${PN[i]}, ${j + 1}. lépés${x == '2' ? ', halk' : ''}"></button>`;
      };
      $('pcr').innerHTML = vd
        ? drumV(pc, ['Shaker', 'Csörgő', 'Konga', 'Mély k.', 'Kolomp', 'Tam'])
        : blk(PN.map((n, i) => [n, '', (j) => pc(i, j)]));
    }
  }
  for (const k of [...TR.map((t) => t[0]), 'loop']) {
    const z = k == 'loop' ? S[k] : !S[k];
    $(k).classList.toggle('on', z);
    $(k).setAttribute('aria-pressed', z);
  }
  document.querySelectorAll('#lens button').forEach((b) => {
    b.classList.toggle('on', b.dataset.l == S.len);
    b.setAttribute('aria-pressed', b.dataset.l == S.len);
  });
  urView();
  $('tips').innerHTML = tips()
    .map((t) => `<li class="${t[0] ? 'ok' : ''}">${t[1]}</li>`)
    .join('');
  if (loaded) keep();
  vocCheck();
}
