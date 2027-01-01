/* sávok: négy alapsáv és tetszőleges új hangszerek */
const T4 = [...TR],
  /** isPc: Ütősök sáv-e. */
  isPc = (t) => (S.xt.find((x) => x.id == t) || {}).role == 'perc',
  /** pcId: Az ütősök sáv azonosítója, ha van. */
  pcId = () => (S.xt.find((x) => x.role == 'perc') || {}).id,
  /** MEL: A dallamot játszó sávok listája. */
  MEL = () => ['mel', ...S.xt.filter((x) => x.role != 'perc' && x.role != 'lay').map((x) => x.id)],
  /** notesOf: Egy sáv hangjai. */
  notesOf = (t) => (t == S.nt ? S.notes : S.xn[t] || []),
  /** octOf: Egy sáv oktávja. */
  octOf = (t) => (t == S.nt ? S.oct : S.xo[t] || 0),
  /** midT: Rácssorból hangmagasság az adott sáv oktávjával. */
  midT = (r, t) => midi(r) + 12 * (octOf(t) - S.oct),
  /** instOf: Egy sáv hangszere. */
  instOf = (t) => (t == 'mel' ? S.inst : S.xi[t] || 'piano'),
  /** here: Szól-e a sáv a megnyitott részben. */
  here = (t) => S.tr[t] !== false;
let trKey = '';

/** syncTR: A sávlista és a mixer csatornáinak frissítése, ha hangszer jött vagy ment. */
function syncTR() {
  for (const x of S.xt) {
    if (S.mix[x.id] == null) S.mix[x.id] = 50;
    if (!S.ch[x.id]) S.ch[x.id] = { pan: 0, lo: 0, mid: 0, hi: 0, rs: 100, es: 50 };
    if (S[x.id] == null) S[x.id] = true;
    if (!CH0[x.id]) CH0[x.id] = { pan: 0, lo: 0, mid: 0, hi: 0, rs: 100, es: 50 };
  }
  const key = JSON.stringify(S.xt.map((x) => [x.id, x.name]));
  if (key == trKey) return;
  trKey = key;
  TR.splice(0, 99, T4[0], ...S.xt.map((x) => [x.id, esc(x.name)]), ...T4.slice(1));
  const has = (t) => TR.some((x) => x[0] == t);
  if (!has(S.sel) && S.sel != 'master') S.sel = 'mel';
  if (!has(S.et)) {
    S.sys[S.et] = S.sy;
    S.et = 'mel';
    S.sy = S.sys.mel || { ...SY0 };
    S.sn = S.sns.mel || '';
  }
  S.solo = S.solo.filter(has);
  $('mix').innerHTML = [...TR, ['master', 'Fő']]
    .map(
      ([k, n], i) =>
        `<div class="st" id="st${k}"><i class="tn"${k == 'master' ? ' aria-hidden="true">Σ' : `>${i + 1}`}</i>${k == 'master' ? `<button class="nm" id="nmaster">${n}</button>` : `<button class="nm" id="n${k}">${n}</button>`}<div class="fd"><input type="range" id="v${k}" min="0" max="100" aria-label="${n} hangereje"><div class="mt"><b id="m${k}"></b></div></div><output id="o${k}"></output>${k == 'master' ? '<button id="mreset">Alap</button>' : `<button id="${k}">Némít</button><button id="s${k}">Szóló</button>`}<button data-fxb="${k}">FX</button></div>`,
    )
    .join('');
  for (const [k] of TR) {
    $(k).onclick = () => {
      S[k] = !S[k];
      draw();
      bus && bus.set();
    };
    $('v' + k).oninput = (e) => {
      S.mix[k] = +e.target.value;
      if (dkT() == k) $('dvol').value = $('dvo').textContent = S.mix[k];
      $('o' + k).textContent = S.mix[k];
      bus && bus.set();
    };
    $('v' + k).onchange = draw;
    $('n' + k).onclick = () => {
      S.sel = k;
      editSound(k);
    };
    $('s' + k).onclick = () => {
      S.solo = S.solo.includes(k) ? S.solo.filter((x) => x != k) : [...S.solo, k];
      draw();
      bus && bus.set();
    };
  }
  $('nmaster').onclick = () => {
    S.sel = 'master';
    draw();
  };
  $('mix').onclick = (e) => {
    const t = e.target.dataset.fxb;
    if (t) {
      S.sel = t;
      draw();
      $('fxp').scrollIntoView({ block: 'start' });
    }
  };
  $('vmaster').oninput = (e) => {
    S.master = +e.target.value;
    $('omaster').textContent = S.master;
    bus && bus.set();
  };
  $('vmaster').onchange = draw;
  $('mreset').onclick = () => {
    S.master = 85;
    draw();
    bus && bus.set();
  };
  sndKey = null;
  pv = null;
  if (on) rebus();
}

/** hear: Hallható-e a sáv a némítás és a szóló alapján. */
const hear = (t) => S[t] && !S.gone[t] && (!S.solo.length || S.solo.includes(t)),
  /** ev: EQ- és panorámaérték kiírása. */
  ev = (k, v) =>
    k == 'pan' ? (v ? (v < 0 ? 'B ' : 'J ') + Math.abs(v) : 'Közép') : k.length < 4 && !/s$/.test(k) ? (v > 0 ? '+' : '') + v + ' dB' : v;

/** trn: Egy sáv neve. */
const trn = (t) => (t == 'master' ? 'Fő kimenet' : (TR.find((x) => x[0] == t) || ['', ''])[1]);

/** fxView: Az effektlánc megjelenítése a mixerben. */
function fxView() {
  const t = S.sel,
    A = S.fxc[t] || [];
  document.querySelectorAll('[data-fxb]').forEach((b) => {
    const n = (S.fxc[b.dataset.fxb] || []).length;
    b.textContent = n ? 'FX ' + n : 'FX';
    b.classList.toggle('on', b.dataset.fxb == t && n > 0);
  });
  $('stmaster').classList.toggle('sel', t == 'master');
  $('fxp').innerHTML =
    `<h3 style="font-size:18px;margin:0 0 8px">Effektek: ${trn(t)}</h3><div class="row" style="margin-bottom:12px"><select id="fxadd" aria-label="Effekt hozzáadása" style="flex:1 1 150px;width:auto"><option value="">Effekt hozzáadása</option>${Object.entries(
      FD,
    )
      .map(([k, v]) => `<option value="${k}">${v[0]}</option>`)
      .join(
        '',
      )}</select><select id="fxch" aria-label="Kész effektlánc" style="flex:1 1 150px;width:auto"><option value="">Kész lánc betöltése</option>${Object.entries(
      FCH,
    )
      .map(([k, v]) => `<option value="${k}">${v[0]}</option>`)
      .join('')}</select></div>` +
    (A.length
      ? A.map(
          (f, i) =>
            `<div class="fxs${f.on ? '' : ' byp'}"><div class="row"><h4>${i + 1}. ${FD[f.t][0]}</h4><button data-f="${i}" data-x="on" class="${f.on ? 'on' : ''}" aria-pressed="${f.on}">${f.on ? 'Be' : 'Ki'}</button><button data-f="${i}" data-x="up"${i ? '' : ' disabled'}>Fel</button><button data-f="${i}" data-x="dn"${i < A.length - 1 ? '' : ' disabled'}>Le</button><button data-f="${i}" data-x="del">Törlés</button></div><p class="hlp">${FH[f.t]}</p>` +
            FD[f.t][1]
              .map((d) => {
                const v = f.p[d[0]] == null ? d[d.length - 1] : f.p[d[0]],
                  id = `fz${i}_${d[0]}`;
                return `<div class="tr" style="grid-template-columns:118px minmax(0,1fr) 44px"><label for="${id}">${d[1]}</label>${Array.isArray(d[2]) ? `<select id="${id}" data-f="${i}" data-k="${d[0]}">${d[2].map((o) => `<option value="${o}"${o == v ? ' selected' : ''}>${o.replace('P', ' pontozott').replace('T', ' triola')}</option>`).join('')}</select>` : `<input type="range" id="${id}" data-f="${i}" data-k="${d[0]}" min="${d[2]}" max="${d[3]}" value="${v}"><output>${v}</output>`}</div>`;
              })
              .join('') +
            '</div>',
        ).join('')
      : '<p style="font-size:15px;margin:0">Még nincs effekt ezen a sávon. A hang fentről lefelé halad át rajtuk, a sorrend is számít.</p>');
}

/** rewire: Egy sáv effektláncának újrakötése lejátszás közben. */
const rewire = (t) => {
  if (bus) bus.wire(t);
  if (pv) pv.wire(t);
};
$('fxp').onchange = (e) => {
  const t = S.sel,
    v = e.target.value;
  if (e.target.id == 'fxadd' || e.target.id == 'fxch') {
    if (!v) return;
    const L = S.fxc[t] || [],
      add = e.target.id == 'fxadd' ? [[v, {}]] : FCH[v][1];
    push();
    S.fxc[t] = (e.target.id == 'fxadd' ? L : [])
      .concat(add.map(([k, p]) => ({ id: nid(), t: k, on: true, p: { ...FC0(k), ...p } })))
      .slice(0, 10);
    draw();
    rewire(t);
    return;
  }
  const f = (S.fxc[t] || [])[e.target.dataset.f];
  if (!f) return;
  if (e.target.tagName == 'SELECT') f.p[e.target.dataset.k] = v;
  bus && bus.tune(t, f);
  pv && pv.tune(t, f);
  keep();
};
$('fxp').oninput = (e) => {
  const x = e.target;
  if (x.type != 'range') return;
  const f = S.fxc[S.sel][x.dataset.f];
  f.p[x.dataset.k] = +x.value;
  x.nextElementSibling.textContent = x.value;
  if (f.t == 'rev' && x.dataset.k == 'size') return;
  bus && bus.tune(S.sel, f);
  pv && pv.tune(S.sel, f);
};
$('fxp').onclick = (e) => {
  const { f: i0, x } = e.target.dataset;
  if (!x) return;
  const t = S.sel,
    i = +i0;
  push();
  const A = S.fxc[t];
  if (x == 'on') A[i].on = !A[i].on;
  if (x == 'del') A.splice(i, 1);
  if (x == 'up') [A[i - 1], A[i]] = [A[i], A[i - 1]];
  if (x == 'dn') [A[i + 1], A[i]] = [A[i], A[i + 1]];
  draw();
  rewire(t);
};

/** detail: A kiválasztott mixercsatorna részletei. */
function detail() {
  fxView();
  if (S.sel == 'master') {
    $('det').innerHTML = '';
    return;
  }
  $('det').innerHTML =
    `<h3>${TR.find((t) => t[0] == S.sel)[1]} sáv</h3><p class="hlp">Panoráma: balra vagy jobbra szóljon. Mély, Közép, Magas: hangszín. Zengésbe és Visszhangba: mennyit kapjon a közös zengésből és visszhangból.</p>` +
    EQ.map(
      ([k, n, a, b]) =>
        `<div class="tr" style="grid-template-columns:104px minmax(0,1fr) 56px"><label for="e${k}">${n}</label><input type="range" id="e${k}" data-e="${k}" min="${a}" max="${b}" value="${S.ch[S.sel][k]}"><output id="x${k}">${ev(k, S.ch[S.sel][k])}</output></div>`,
    ).join('') +
    '<div class="row"><button id="creset">Sáv alaphelyzetbe</button>' +
    (S.sel[0] == 'x'
      ? `<input type="text" id="tname" maxlength="24" aria-label="Hangszer neve" value="${TR.find((t) => t[0] == S.sel)[1]}"><button id="tdel">Hangszer törlése</button>`
      : '') +
    '</div>';
}
/* fentről lefelé nézet: az idő lefelé telik, a hangmagasság jobbra nő, így az egész minta elfér egy képernyőn */
let vt = false,
  PU = RH;
