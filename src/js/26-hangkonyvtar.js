let lib = [];
/** esc: Szöveg biztonságossá tétele HTML-hez. */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');

/** spList: A saját és kész hangok listája. */
const spList = () => {
  const M = lib.filter((x) => x.k == 'synth');
  $('sp').innerHTML =
    '<option value="">Mentetlen hang</option>' +
    (M.length
      ? '<optgroup label="Saját hangjaim">' +
        M.map((x) => `<option value="u:${esc(x.id)}">${esc(x.name)}</option>`).join('') +
        '</optgroup>'
      : '') +
    '<optgroup label="Kész hangok">' +
    Object.entries(SP)
      .map(([k, v]) => `<option value="${k}">${v[0]}</option>`)
      .join('') +
    '</optgroup>' +
    BK.map(
      (c, i) => `<optgroup label="${c[0]}">${c[2].map((x, j) => `<option value="c:${i}:${j}">${x[0]}</option>`).join('')}</optgroup>`,
    ).join('');
};
spList();
$('cats').innerHTML = BK.map((c, i) => `<button data-c="${i}">${c[0]}</button>`).join('');

/** bankView: A beépített hangszínek listája. */
const bankView = () => {
  document.querySelectorAll('#cats button').forEach((b, i) => {
    b.classList.toggle('on', i == S.cat);
    b.setAttribute('aria-pressed', i == S.cat);
  });
  $('bank').innerHTML = BK[S.cat][2]
    .map((x, j) => {
      const z = S.sn == `c:${S.cat}:${j}`;
      return `<button data-j="${j}" class="${z ? 'on' : ''}" aria-pressed="${z}">${x[0]}</button>`;
    })
    .join('');
};

/** useB: Beépített hangszín kipróbálása a szintin. */
const useB = (c, j) => {
  S.sy = bank(c, j);
  S.sn = `c:${c}:${j}`;
  S.cat = c;
  useT();
  draw();
  demo();
};
$('cats').onclick = (e) => {
  if (e.target.dataset.c) {
    S.cat = +e.target.dataset.c;
    bankView();
    keep();
  }
};
$('bank').onclick = (e) => {
  const j = e.target.dataset.j;
  if (j != null) {
    useB(S.cat, +j);
    $('bank').children[j].focus({ preventScroll: true });
  }
};
const TB = {},
  /** line: Egy hullámforma rajzpontjai. */
  line = ([R, I]) => {
    const o = [];
    for (let i = 0; i <= 80; i++) {
      let y = 0;
      for (let n = 1; n <= 32; n++) y += R[n] * Math.cos((n * i * Math.PI) / 40) + I[n] * Math.sin((n * i * Math.PI) / 40);
      o.push(y);
    }
    const m = Math.max(...o.map(Math.abs)) || 1;
    return o.map((y) => y / m);
  };

/** poly: Vonal rajzolása a pontokból. */
const poly = (o, x0, y0, c, w) =>
  `<polyline points="${o.map((y, i) => (x0 + i * 2.5).toFixed(1) + ',' + (y0 - y * 20).toFixed(1)).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" vector-effect="non-scaling-stroke"/>`;
let oc;
/** synView: A szintetizátor felületének frissítése. */
function synView(all) {
  const Y = S.sy;
  for (const i of [1, 2]) {
    const t = Y['t' + i],
      T = (TB[t] = TB[t] || Array.from({ length: 14 }, (_, j) => line(spec(t, (j / 13) * 100)))),
      q = Y['p' + i] / 100;
    $('w' + i).innerHTML =
      T.map((o, j) => poly(o, 10 + j * 6, 104 - j * 5.8, 'var(--l2)', 1))
        .reverse()
        .join('') + poly(line(spec(t, Y['p' + i])), 10 + q * 78, 104 - q * 75.4, 'var(--note)', 2.5);
  }
  try {
    oc = oc || new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100);
    const F = oc.createBiquadFilter(),
      n = 100,
      f = Float32Array.from({ length: n }, (_, i) => 20 * 2 ** ((i / n) * 9.9)),
      m = new Float32Array(n),
      ph = new Float32Array(n);
    F.type = Y.ft;
    F.frequency.value = Math.min(17000, 40 * 2 ** ((Y.fc / 100) * 8.7));
    F.Q.value = Y.ft == 'bandpass' ? 0.5 + Y.fr / 12 : Y.fr / 4.5;
    F.getFrequencyResponse(f, m, ph);
    const P = [...m]
      .map((v, i) => `${i * 3.03},${Math.max(3, Math.min(130, 58 - 20 * Math.log10(v + 1e-5) * 1.9)).toFixed(1)}`)
      .join(' ');
    $('wf').innerHTML =
      `<polygon points="0,130 ${P} 300,130" fill="var(--note)" fill-opacity=".15"/><polyline points="${P}" fill="none" stroke="var(--note)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>`;
  } catch (e) {}
  const a = 5 + Y.a * 0.7,
    d = a + 8 + Y.d * 0.7,
    u = 120 - Y.s * 1.05,
    e = Math.min(292, 220 + 5 + Y.r * 0.67),
    P = `5,120 ${a},15 ${d},${u} 220,${u} ${e},120`;
  $('we').innerHTML =
    `<polygon points="${P}" fill="var(--note)" fill-opacity=".15"/><polyline points="${P}" fill="none" stroke="var(--note)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>`;
  for (const k in KA) {
    const [, , lo, hi] = KA[k],
      l = $('y_' + k);
    l.value = Y[k];
    l.parentNode.style.setProperty('--v', (Y[k] - lo) / (hi - lo));
    $('k_' + k).textContent = (lo < 0 && Y[k] > 0 ? '+' : '') + Y[k];
  }
  document.querySelectorAll('[data-z]').forEach((e) => (e.value = Y[e.dataset.z]));
  $('sp').value = S.sn;
  if ($('sp').selectedIndex < 0) $('sp').value = '';
  bankView();
  $('pdel').hidden = !lib.some((x) => 'u:' + x.id == S.sn);
  $('et').innerHTML = TR.filter((t) => t[0] != 'drum')
    .map(([t, n]) => `<button data-t="${t}">${n}</button>`)
    .join('');
  document.querySelectorAll('#et button').forEach((b) => {
    const z = b.dataset.t == S.et;
    b.classList.toggle('on', z);
    b.setAttribute('aria-pressed', z);
  });
}

/** edit: Melyik sáv hangját szerkeszti a szinti. */
function edit(t) {
  if (t == S.et) return;
  S.sys[S.et] = S.sy;
  S.sns[S.et] = S.sn;
  S.et = t;
  S.sy = S.sys[t] || { ...SY0 };
  S.sn = S.sys[t] ? S.sns[t] || '' : 'alap';
}

/** useT: A szerkesztett szintihang bekapcsolása a sávon. */
const useT = () => {
  if (S.et == 'mel') S.inst = 'my';
  else if (S.et[0] == 'x') S.xi[S.et] = 'my';
  else if (S.et == 'acc') {
    S.uacc = true;
    S.acc = true;
  } else {
    S.ubass = true;
    S.bg.on = false;
    S.bass = true;
  }
};
/* mixer: betöltött hangok */
const INS = [
  ['piano', 'Zongora'],
  ['synth', 'Szintetizátor'],
  ['bell', 'Csengő'],
  ['flute', 'Fuvola'],
  ['pluck', 'Pengetős'],
  ['organ', 'Orgona'],
  ['chip', '8 bites játék'],
];

/** og: Csoport egy legördülő listában. */
const og = (l, o) =>
  o.length ? `<optgroup label="${l}">${o.map(([v, n]) => `<option value="${esc(v)}">${esc(n)}</option>`).join('')}</optgroup>` : '';

/** synO: A választható szintihangok listája. */
const synO = () =>
  '<option value="" hidden>Egyéni szintihang</option>' +
  og(
    'Saját hangjaim',
    lib.filter((x) => x.k == 'synth').map((x) => ['u:' + x.id, x.name]),
  ) +
  og(
    'Kész hangok',
    Object.entries(SP).map(([k, v]) => [k, v[0]]),
  ) +
  BK.map((c, i) =>
    og(
      c[0],
      c[2].map((x, j) => [`c:${i}:${j}`, x[0]]),
    ),
  ).join('');

/** sndNow: Melyik hangot használja most egy sáv. */
const sndNow = (t) =>
  vocOf(t)
    ? 'l:0'
    : layOf(t) && layOf(t).k == 'drum'
      ? 'l:0'
      : isPc(t)
        ? 'p:' + (S.pk || 0)
        : t == 'drum'
          ? S.kit
          : t == 'bass' && S.bg.on
            ? 'm:' + S.bg.ch
            : inUse(t)
              ? t == S.et
                ? S.sn
                : S.sns[t] || ''
              : 'i:' + (t == 'acc' ? S.ainst : t == 'bass' ? 'bass' : instOf(t));
let sndKey = '';
/** sndOpts: Egy sáv választható hangjai listaként. */
const sndOpts = (t) =>
  vocOf(t)
            ? `<option value="l:0">${vocOf(t).lp ? 'Betöltött loop' : 'A saját hangod'}</option>`
            : (layOf(t) || {}).k == 'drum'
              ? '<option value="l:0">A dobkészlet hangja</option>'
              : isPc(t)
                ? PKN.map((n, i) => `<option value="p:${i}">${n} ütősök</option>`).join('')
                : t == 'drum'
                  ? $('kit').innerHTML
                  : (t == 'bass'
                      ? og('Alap', [['i:bass', 'Egyszerű basszus']]) +
                        og(
                          'Basszusgép',
                          Object.entries(BC).map(([k, v]) => ['m:' + k, v[0]]),
                        )
                      : og(
                          'Igazi hangszerek',
                          RIG.map(([k, v]) => ['i:' + k, v]),
                        ) +
                        og(
                          'Hangszerek',
                          (t == 'acc' ? [['pad', 'Lágy kíséret']] : []).concat(INS).map(([k, v]) => ['i:' + k, v]),
                        ) +
                        og(
                          'Saját mintáim',
                          Object.entries(SMP).map(([i, x]) => ['i:smp_' + i, x.name]),
                        )) + synO();

/** sndView: A mixer hangválasztóinak frissítése. */
function sndView() {
  clnView();
  const key =
    S.xt
      .filter((x) => x.role == 'lay')
      .map((x) => x.id + x.k)
      .join() +
    lib
      .filter((x) => x.k == 'synth')
      .map((x) => x.id + x.name)
      .join() +
    Object.keys(SMP).join() +
    Object.keys(S.l2 || {}).join();
  if (key != sndKey || !$('snd').children.length) {
    sndKey = key;
    $('snd').innerHTML = TR.map(
      ([t, n], i) =>
        `<div class="sr"><label for="q${t}">${i + 1}. ${n}</label><select id="q${t}" data-t="${t}">${sndOpts(t)}</select><button data-ed="${t}">Szerkesztés</button></div>${l2Row(t)}`,
    ).join('');
  }
  for (const [t] of TR) {
    const q = $('q' + t);
    q.value = sndNow(t);
    if (q.selectedIndex < 0) q.value = '';
  }
  l2View();
}

/** setSound: Hang cseréje egy sávon. */
function setSound(t, v) {
  const [k, x] = v.split(':');
  if (k == 'p') S.pk = +x;
  else if (t == 'drum') {
    S.kit = v;
    if (S.di >= 0) S.dv[S.di].kit = v;
  } else if (k == 'i') {
    if (t == 'mel') S.inst = x;
    else if (t[0] == 'x') S.xi[t] = x;
    else if (t == 'acc') {
      S.uacc = false;
      S.ainst = x;
    } else {
      S.ubass = false;
      S.bg.on = false;
    }
  } else if (k == 'm') {
    S.bg.on = true;
    S.bg.ch = x;
    S.bg.p = { ...BC[x][1] };
  } else {
    edit(t);
    const u = lib.find((y) => 'u:' + y.id == v),
      c = v.split(':');
    if (k == 'c') S.sy = bank(+c[1], +c[2]);
    else if (u)
      try {
        S.sy = { ...SY0, ...JSON.parse(u.json) };
      } catch (e) {
        return;
      }
    else S.sy = { ...SY0, ...SP[v][1] };
    S.sn = v;
    if (k == 'c') S.cat = +c[1];
    useT();
  }
  S.sel = t;
  S[t] = true;
  draw();
  bus && bus.set();
  if (t != 'drum' && k != 'i' && k != 'm') demo();
  else if (k == 'm') bdemo();
  else if (t == S.nt) peek(4);
}
$('snd').onchange = (e) => {
  if (l2Ch(e.target)) return;
  const t = e.target.dataset.t;
  if (t) setSound(t, e.target.value);
};
$('snd').onclick = (e) => {
  if (l2Cl(e.target)) return;
  if (e.target.dataset.ed) editSound(e.target.dataset.ed);
};

/** editSound: A sáv hangjának szerkesztőjére ugrik. */
function editSound(t) {
  if (vocOf(t)) return vocEd(t);
  if (t == 'drum' || isPc(t) || (layOf(t) || {}).k == 'drum') return go('dobok');
  if ((t == 'bass' && !S.ubass) || (t == 'bass' && S.bg.on)) return go('basszus');
  edit(t);
  draw();
  go('szinti');
}
/* nézetek */
const VW = ['kezdes', 'dallam', 'mixer', 'dobok', 'szinti', 'basszus', 'dalok'];

/** view: A kiválasztott fül megjelenítése. */
function view() {
  const m = location.hash.replace('#v-', ''),
    v = VW.includes(m) ? m : 'kezdes';
  document.querySelectorAll('[data-v]').forEach((e) => {
    if (!e.closest('#dv')) e.hidden = !e.dataset.v.split(' ').includes(v);
  });
  document
    .querySelectorAll('#tabs a')
    .forEach((a) => (a.dataset.tab == v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  scrollTo(0, 0);
  if (loaded) draw();
}

/** go: Váltás egy fülre. */
const go = (v) => {
  location.hash = 'v-' + v;
};
addEventListener('hashchange', () => {
  dkt = null;
  view();
});

/** canon: Az állapot egységes alakja, ebből látszik, változott-e a zene. */
const canon = () => {
  const o = JSON.parse(JSON.stringify(S, (k, v) => (k == 'sk' ? undefined : v))),
    srt = (x) => Object.fromEntries(Object.entries(x || {}).sort((a, b) => (a[0] < b[0] ? -1 : 1))),
    nx = (d) => {
      d.xn = srt({ ...d.xn, [o.nt]: d.notes });
      delete d.notes;
      return d;
    };
  const cur = {};
  for (const k of PK) {
    cur[k] = o[k];
    delete o[k];
  }
  o.parts = o.parts.map((p) => ({ ...p, d: nx(p.id == o.pid ? cur : p.d || {}) }));
  o.sys = srt({ ...o.sys, [o.et]: o.sy });
  o.sns = srt({ ...o.sns, [o.et]: o.sn });
  o.xo = srt({ ...o.xo, [o.nt]: o.oct });
  for (const k of [
    'sy',
    'sn',
    'oct',
    'et',
    'nt',
    'pid',
    'sel',
    'pz',
    'zoom',
    'cat',
    'len',
    'mode',
    'loop',
    'more',
    'nm',
    'sid',
    'glen',
    'vm',
    'vm2',
    'qz',
    'gid',
    'lock',
  ])
    delete o[k];
  return JSON.stringify(o);
};
