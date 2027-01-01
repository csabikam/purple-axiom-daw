/* előhallgatás */
let brNd = null;
/** brStop: Az előhallgatás leállítása. */
function brStop() {
  clearTimeout(brG);
  if (brNd) {
    try {
      brNd.disconnect();
    } catch (e) {}
    brNd = null;
  }
  brLast = null;
  document.querySelectorAll('.bi.on').forEach((x) => {
    x.classList.remove('on');
    const b = x.querySelector('.bp');
    b.textContent = '▶';
    b.setAttribute('aria-label', 'Meghallgat');
  });
}

/** brHear: Előhallgatás: a dal változtatása nélkül szól. */
async function brHear(id) {
  if (brLast == id) return brStop();
  brStop();
  if (on) stop();
  audio();
  const r = document.querySelector(`.bi[data-id="${CSS.escape(id)}"]`);
  if (r) {
    r.classList.add('on');
    const b = r.querySelector('.bp');
    b.textContent = '■';
    b.setAttribute('aria-label', 'Megállít');
  }
  brLast = id;
  const G = ac.createGain();
  brNd = G;
  G.gain.value = 0.8;
  G.connect(ac.destination);
  const [k, a, b] = id.split('~'),
    t0 = ac.currentTime + 0.08;
  let end = 2;
  const kit0 = S.kit,
    smp0 = S.smp,
    gyx = k == 'm' && (pkAll()[+a] || {}).gy ? pkAll()[+a] : null,
    gm = gyx && GYM[gyx.k];
  if (k == 'm') {
    const x = pkAll()[+a];
    if (!x) return;
    const fit = !x.gy && !lbO,
      nt = fit ? x.T.filter((t) => t.N.some((z) => z.c != 9) && x.g.some((g) => /mel|acc|bass/.test(g))).flatMap((t) => t.N) : [],
      sh = nt.length ? lbShift(x, nt) : 0,
      q = 60 / (fit ? S.bpm : x.b || S.bpm),
      mx = Math.min(16, Math.max(4, Math.ceil((Math.max(...x.T.flatMap((t) => t.N.map((n) => n.t))) + 0.01) / 4) * 4)),
      rep = mx <= 4 ? 2 : 1;
    end = mx * rep * q + 0.6;
    const L = x.T.map((t) => ({
      k:
        x.T.length == 1 && /^(bass|mel|acc)$/.test(x.g[0])
          ? x.g[0]
          : midiKind(
              x.T.length > 1 && t.name
                ? t.name
                : x.n + ' ' + ['', 'kick', 'snare', 'hihat', 'clap'][{ ritmus: 0, kick: 1, pergo: 2, cin: 3, taps: 4 }[x.g[0]] || 0],
              t.N,
            ),
      N: t.N,
    }));
    let c = 0;
    if (gm && x.g[0] != 'bass') {
      S.kit = gm[2];
      S.smp = {};
    }
    const o = S.bg;
    if (gm && x.g[0] == 'bass') S.bg = { on: true, ch: gm[3], rate: '1/4', p: { ...BC[gm[3]][1] } };
    let pm = 36;
    try {
      for (const t of L)
        for (const z of t.N) {
          if (z.t >= mx || c++ > 900) continue;
          const v = 0.35 + (z.v / 127) * 0.65,
            row = typeof t.k == 'number' ? t.k : t.k == 'gm' ? GMR[z.m] : null;
          for (let u = 0; u < rep; u++) {
            const T = t0 + (z.t + u * mx) * q;
            if (row != null) hit(ac, G, T, row, v);
            else if (gm && t.k == 'bass') {
              const m = z.m + 12 * S.bg.p.oct;
              bvoice(ac, G, { m, pr: pm, e: ((Math.max(0.6, z.l * 4) * q) / 0.25 / (60 / S.bpm)) * 0.25, acc: z.v > 110 }, T);
              pm = m;
            } else if (gm) synth(ac, G, z.m, T, z.l * q, v * (t.k == 'acc' ? 0.2 : 0.45), bank(...gm[t.k == 'acc' ? 5 : 4]), 2);
            else if (t.k != 'gm')
              tone(
                ac,
                G,
                z.m + sh - (t.k == 'bass' && z.m > 50 ? 24 : 0),
                T,
                Math.max(0.1, z.l * q),
                t.k == 'bass' ? 'bass' : t.k == 'acc' ? 'piano' : 'pluck',
                v * (t.k == 'acc' ? 0.22 : 0.45),
              );
          }
        }
    } finally {
      S.kit = kit0;
      S.smp = smp0;
      S.bg = o;
    }
  }
  if (k == 'w') {
    const x = PKW[+a],
      u = await ac.decodeAudioData(await x.a.arrayBuffer());
    if (brLast != id) return;
    const s = ac.createBufferSource();
    s.buffer = u;
    s.connect(G);
    s.start();
    end = Math.min(6, u.duration);
  }
  if (k == 's') {
    const [c, i] = [+a, +b],
      y = bank(c, i),
      B = c == 0 || y.o1 < -0,
      ch = [5, HG0 + 1, HG0 + 4, HG0 + 7].includes(c),
      P = ch
        ? [[0, [0, 3, 7], 3]]
        : B
          ? [
              [0, [0], 1],
              [1.5, [0], 0.5],
              [2, [3], 1],
              [3, [7], 1],
            ]
          : [
              [0, [0], 0.5],
              [0.5, [3], 0.5],
              [1, [7], 0.5],
              [1.5, [12], 1],
              [2.5, [10], 0.5],
              [3, [7], 1],
            ],
      q = 0.26,
      R = (B ? 36 : 60) + (S.key % 12);
    for (const [t, N, l] of P) N.forEach((n) => synth(ac, G, R + n, t0 + t * q * 2, l * q * 2 * 0.95, ch ? 0.2 : 0.42, y, 2));
    end = 2.6;
  }
  if (k == 'b') {
    const o = S.bg;
    S.bg = { on: true, ch: a, rate: '1/4', p: { ...BC[a][1] } };
    try {
      const R = 36 + (S.key % 12);
      [
        [0, 0],
        [3, 0],
        [6, 3],
        [8, 0],
        [11, 7],
        [14, 0],
      ].forEach(([s, n], i) => bvoice(ac, G, { m: R + n + 12 * S.bg.p.oct, pr: R + 12 * S.bg.p.oct, e: 2, acc: !i }, t0 + s * 0.12));
    } finally {
      S.bg = o;
    }
    end = 2.4;
  }
  if (k == 'k') {
    const o = S.kit,
      sm = S.smp;
    S.kit = a;
    S.smp = {};
    try {
      [
        [0, 0],
        [2, 2],
        [4, 1],
        [4, 3],
        [6, 4],
        [7, 0],
        [8, 0],
        [10, 2],
        [12, 1],
        [14, 4],
      ].forEach(([s, d]) => hit(ac, G, t0 + s * 0.12, d, 0.8));
    } finally {
      S.kit = o;
      S.smp = sm;
    }
    end = 2.2;
  }
  if (k == 'r') {
    await riLoad(a);
    if (brLast != id) return;
    const R = 60 + (S.key % 12),
      t1 = ac.currentTime + 0.05;
    [
      [0, 0, 0.5],
      [0.5, 7, 0.5],
      [1, 12, 0.5],
      [1.5, 15, 0.5],
      [2, 12, 1.5],
    ].forEach(([s, n, l]) => tone(ac, G, R + n, t1 + s * 0.55, l * 0.55, a, 0.6, 1));
    end = 3;
  }
  if (k == 'u') {
    const u = smpOf('smp_' + a);
    if (u) sampler(ac, G, u, u.root, t0, Math.min(6, u.buf.duration), 0.6);
    end = Math.min(6, u ? u.buf.duration + 0.2 : 1);
  }
  brG = setTimeout(brStop, end * 1000 + 200);
}

/** KNK: A dobkészletek kódjai. */
const KNK = () => Object.keys(KN);

/** sndUse: Kész hang ráadása egy sávra. */
function sndUse(t, v) {
  const w = on;
  setSound(t, v);
  touch(t);
  keyM = {};
  if (!w) brStop();
}
/* csomagból vett ritmus: csak a benne lévő sorokat cseréli, a többit üríti */

/** pkPut: A csomag egy mintájának betétele a dalba. */
function pkPut(x, full) {
  const O = S.parts.map((p) => PD(p.id).beat.slice()),
    had = S.parts.map((p, i) => /[12]/.test(O[i][0]) || p.id == S.pid);
  const T = x.T.length == 1 ? [{ ...x.T[0], name: '' }] : x.T,
    k1 = x.T.length == 1 && { kick: 0, pergo: 1, cin: 2, taps: 3 }[x.g[0]];
  if (k1 !== false && k1 != null) {
    const nb = Math.max(1, Math.ceil((Math.max(...T[0].N.map((z) => z.t)) + 0.01) / 4)),
      b = mBar % nb,
      row = /open/i.test(x.n) && k1 == 2 ? 4 : k1,
      s = midiRow(T[0].N, b, row);
    S.parts.forEach((p, i) => {
      if (had[i]) {
        const d = PD(p.id);
        d.beat = [...d.beat];
        d.beat[row] = s;
      }
    });
    S.di = -1;
    S.drum = true;
    return [['dob', nb]];
  }
  if (full)
    S.parts.forEach((p, i) => {
      if (had[i]) PD(p.id).beat = Array(5).fill('0'.repeat(16));
    });
  S.parts.forEach((p, i) => {
    if (had[i] && full) PD(p.id).beat = ['1' + '0'.repeat(15), ...PD(p.id).beat.slice(1)];
  });
  mKey = x.gy ? 0 : null;
  mTon = !x.gy && x.ky != null ? x : null;
  let r;
  try {
    r = midiPut(T, x.n, x.T.length == 1 && /^(bass|mel|acc)$/.test(x.g[0]) ? x.g[0] : '');
  } finally {
    mKey = null;
    mTon = null;
  }
  if (x.gy && x.g[0] == 'mel')
    eachP((d) => {
      const o = S;
      S = { ...S, ...d };
      const f = (a) =>
        a.forEach((z) => {
          if (z.s % 8 == 0 && z.l > 1 && z.s < S.bars * 8) z.r = snap(z.r, z.s >> 3);
        });
      f(notesOf('mel'));
      S = o;
    });
  if (r.some((z) => z[0] == 'akkordok')) {
    if (x.ap) for (const p of S.parts) if (!/^(Kiállás|DJ)/.test(p.name) || S.parts.length < 2) PD(p.id).ap = x.ap;
    S.acc = true;
    delete S.gone.acc;
    eachP((d) => {
      if (!/[1-8]/.test(d.ap || '')) d.ap = '80000000';
    });
  }
  if (full)
    S.parts.forEach((p, i) => {
      if (had[i] && !x.T.some((t) => midiKind(t.name || x.n, t.N) === 0 || t.N.some((z) => GMR[z.m] === 0 && z.c == 9)))
        PD(p.id).beat = [O[i][0], ...PD(p.id).beat.slice(1)];
    });
  return r;
}

/** pkGen: Generáláskor dobritmus a betöltött csomagból. */
function pkGen() {
  if (!pkOn || S.lock.drum) return;
  const ge = genreOf(S.style),
    gk = ge == 'hip' ? S.style : { melh: 'house' }[ge] || ge,
    F = (
      PKL.some((x) => x.g[0] == 'ritmus' && x.T.length > 1)
        ? PKL
        : PKF.filter((x) => x.k == gk || (ge == 'sajat' && /^(house|prog|minim|boom)$/.test(x.k)))
    ).filter(
      (x) =>
        x.g[0] == 'ritmus' && x.T.length > 1 && x.b && Math.min(...[1, 2, 0.5].map((k) => Math.abs(x.b * k - S.bpm))) <= S.bpm * 0.07,
    );
  if (!F.length) return;
  const x = pick(F),
    T = x.T.filter((t) => typeof midiKind(t.name || x.n, t.N) == 'number');
  if (T.length < 2) return;
  mBar = 0;
  const h0 = S.parts.map((p) => PD(p.id).beat[2]);
  pkPut({ ...x, T }, 1);
  S.parts.forEach((p, i) => {
    const d = PD(p.id);
    if (!/[1-4]/.test(d.beat[2])) d.beat = [d.beat[0], d.beat[1], h0[i], d.beat[3], d.beat[4]];
  });
  if (genreOf(S.style) == 'hip')
    eachP((d) => {
      if (/1/.test(d.beat[0]) && d.bs && !S.lock.bass)
        d.bs = /^(boom|lofih|afrob|jazz|neo|regg)$/.test(S.style) ? bBass(d.beat, 2, S.style) : bass808(d.beat, S.style);
    });
  keyM = {};
}

/** brUse: A kiválasztott minta vagy hang betöltése a dalba. */
async function brUse(id, b) {
  const [k, a, c] = id.split('~');
  brStop();
  let t = ($('brt') || {}).value;
  if ((k == 'w' || k == 'u') && !/^[0-4]$/.test(t || '')) {
    const n = k == 'w' ? PKW[+a].n + ' ' + PKW[+a].d : a.slice(0, 3) == 'gy_' ? gyN(a) : SMP[a].name,
      z = midiKind(n.replace(/([a-z])([A-Z0-9])/g, '$1 $2'), [{ t: 0, m: 60, l: 1, c: 0 }]);
    t = typeof z == 'number' ? z : 3;
  }
  if (k == 'm') {
    let x = pkAll()[+a];
    if (!x) return;
    if (!x.gy && x.T.length > 1 && x.g[0] != 'ritmus' && /^(bass|mel|acc)$/.test(brK)) {
      const T = x.T.filter((t) => midiKind(t.name || x.n, t.N) == brK);
      if (T.length) x = { ...x, T: T.slice(0, 1), g: [brK] };
    }
    if (lbO && !x.gy) {
      push();
      lbOrig(x);
    }
    mBar = 0;
    mLast = { T: x.T, name: x.n + (x.gy ? ' ' + ({ bass: 'bass', mel: 'melo', acc: 'chord' }[x.g[0]] || '') : '') };
    const d = pkPut(x, x.g[0] == 'ritmus');
    keyM = {};
    if (bus && bus.cov) bus.cut();
    draw();
    $('brm').textContent = d.length
      ? `Betöltve: ${x.ti || x.n.replace(/_/g, ' ')} (${d.map((z) => z[0]).join(', ')}). A Vissza gomb visszahozza az előzőt.`
      : 'Ebben nincs használható hang.';
    if (d.length && !on) play(S.mode == 'song' ? (S.sec && (S.sec.find((x) => /^(Drop|Refrén|Téma)/.test(x.n)) || S.sec[0]).s) || 0 : 0);
    return;
  }
  if (k == 'w') {
    const x = PKW[+a],
      i = nid();
    try {
      await addSmp(i, x.n, x.a);
      try {
        await sdo('readwrite', (s) => s.put({ id: i, name: x.n, blob: x.a }));
      } catch (e) {}
      S.smp = { ...S.smp, [t]: 'smp_' + i };
      touch('drum');
      keyM = {};
      draw();
      hit(ac, (pv = pv || mkbus(ac, true)).T.drum, ac.currentTime + 0.05, +t);
    } catch (e) {
      return ($('brm').textContent = 'Ezt a mintát nem tudtam betölteni.');
    }
  } else if (k == 'u') {
    S.smp = { ...S.smp, [t]: 'smp_' + a };
    touch('drum');
    keyM = {};
    draw();
  } else
    sndUse(
      k == 's' || k == 'r' ? t : k == 'b' ? 'bass' : 'drum',
      k == 'r' ? 'i:' + a : k == 's' ? `c:${a}:${c}` : k == 'b' ? 'm:' + a : a,
    );
  $('brm').textContent =
    'Beállítva: ' +
    (b || '') +
    (k == 'w' || k == 'u' ? ' (' + ['lábdob', 'pergő', 'cin', 'taps', 'nyitott cin'][t] + ')' : '') +
    '. A Vissza gomb visszahozza az előzőt.';
}
/* lista */

/** brCats: A böngésző kategóriái. */
const brCats = () =>
  brT == 'midi'
    ? PKC.filter(([k]) => !k || (k == 'fav' ? pkAll().some((x) => brFav['m:' + x.n]) : pkAll().some((x) => x.g.includes(k))))
    : [
        ['', 'Mind'],
        ['fav', 'Csillagos'],
        ['r', 'Igazi hangszerek'],
        ...BK.map((c, i) => ['s' + i, c[0]]),
        ['b', 'Basszusgép'],
        ['k', 'Dobkészlet'],
        ['w', 'Dobhangok'],
      ];

/** brItems: A böngésző találatai a kategória és a keresés szerint. */
function brItems() {
  const q = brS.toLowerCase(),
    o = [];
  if (brT == 'midi')
    pkAll().forEach(
      (x, i) =>
        (!brM || (brM == 'sajat' ? !x.gy : brM[0] == 'x' && brM[1] == ':' ? x.ge == brM.slice(2) : x.k == brM)) &&
        (x.gy ? !lbH && !lbT : lbOk(x)) &&
        o.push([
          'm~' + i,
          x.ti || x.n.replace(/_/g, ' '),
          [
            x.ky != null && !x.gy ? (x.q ? 'kb. ' : '') + LBNN[x.ky] + (x.mi ? ' moll' : ' dúr') : '',
            x.g.map((g) => (PKC.find((c) => c[0] == g) || [])[1]).join(', '),
            x.b ? x.b + ' BPM' : '',
            x.gy ? x.d : x.p || '',
          ]
            .filter(Boolean)
            .join(' · '),
          x.g,
          'm:' + x.n,
        ]),
    );
  else {
    RIG.forEach(([k, n]) => o.push(['r~' + k, n, 'Igazi hangszer', ['r'], 'r:' + k]));
    BK.forEach((c, i) => c[2].forEach((x, j) => o.push([`s~${i}~${j}`, x[0], c[0], ['s' + i], `s:${i}:${j}`])));
    Object.entries(BC).forEach(([k, v]) => o.push(['b~' + k, v[0], 'Basszusgép', ['b'], 'b:' + k]));
    KNK().forEach((k) => o.push(['k~' + k, KN[k], 'Dobkészlet', ['k'], 'k:' + k]));
    PKW.forEach((x, i) => o.push(['w~' + i, x.n, 'Dobminta · ' + x.d, ['w'], 'w:' + x.n]));
    for (const k of gyL()) o.push(['u~' + k, gyN(k), 'Gyári dobhang', ['w'], 'u:' + k]);
    Object.entries(SMP).forEach(([k, x]) => {
      if (!PKW.some((p) => p.n == x.name)) o.push(['u~' + k, x.name, 'Saját minta', ['w'], 'u:' + k]);
    });
  }
  return o.filter(
    (x) =>
      (!brK || (brK == 'fav' ? brFav[x[4]] : x[3].includes(brK))) &&
      (!q || x[1].toLowerCase().includes(q) || x[2].toLowerCase().includes(q)),
  );
}

/** brShow: A böngésző listájának kirajzolása. */
function brShow() {
  document.querySelectorAll('[data-bt]').forEach((b) => {
    const z = b.dataset.bt == brT;
    b.classList.toggle('on', z);
    b.setAttribute('aria-pressed', z);
  });
  const C = brCats();
  if (!C.some((c) => c[0] == brK)) brK = '';
  $('brc').innerHTML =
    C.length > 2 || brT == 'snd'
      ? C.map(([k, n]) => `<button data-bk="${k}" class="${k == brK ? 'on' : ''}" aria-pressed="${k == brK}">${n}</button>`).join('')
      : '';
  const old = ($('brt') || {}).value,
    w = brK == 'w';
  $('brs').innerHTML =
    brT == 'midi'
      ? lbHead()
      : /^[bk]$/.test(brK)
        ? ''
        : `<label style="margin-bottom:8px">${w ? 'Melyik dobra' : 'Melyik hangszerre'}<select id="brt">${(w
            ? ['Lábdob', 'Pergő', 'Cin', 'Taps', 'Nyitott cin']
                .map((n, i) => [i, n])
                .concat([['', 'Név alapján']])
                .reverse()
                .sort((a, b) => (a[0] === '' ? -1 : b[0] === '' ? 1 : a[0] - b[0]))
            : TR.filter(([t]) => t != 'drum' && !isPc(t))
          )
            .map(([v, n]) => `<option value="${v}">${n}</option>`)
            .join('')}</select></label>`;
  if ($('brt')) {
    if (old != null && [...$('brt').options].some((o) => o.value == old)) $('brt').value = old;
    else if (!w) $('brt').value = /^s(0|15)$/.test(brK) ? 'bass' : /^s(5|10|13|16)$/.test(brK) ? 'acc' : S.et == 'bass' ? 'mel' : S.et;
  }
  if ($('brgn'))
    $('brgn').onchange = (e) => {
      brM = e.target.value;
      brStop();
      brShow();
      $('brl').scrollTop = 0;
    };
  if ($('brg'))
    $('brg').onclick = () => {
      pkOn = !pkOn;
      pkSave().catch(() => {});
      brShow();
      $('brm').textContent = pkOn ? 'A következő dalok dobja innen jön, ha van a műfajhoz illő ritmus.' : '';
    };
  lbBind();
  const L = brItems();
  if (lbR) {
    const i = L.findIndex((x) => x[0] == lbR);
    if (i > 0) L.unshift(L.splice(i, 1)[0]);
  }
  const mx = L.slice(0, lbN);
  $('brq').placeholder = `Keresés ${L.length} ${brT == 'midi' ? 'minta' : 'hang'} között`;
  $('brl').innerHTML =
    mx
      .map(
        ([id, n, s, g, f]) =>
          `<div class="bi" data-id="${esc(id)}"><button class="bp" aria-label="Meghallgat">▶</button><div><b>${esc(n)}</b><small>${esc(s)}</small></div><div class="row" style="flex-wrap:nowrap;margin:0"><button class="fv${brFav[f] ? ' on' : ''}" data-f="${esc(f)}" aria-label="Csillag" aria-pressed="${!!brFav[f]}">${brFav[f] ? '★' : '☆'}</button><button class="bu">Betölt</button></div></div>`,
      )
      .join('') +
    (L.length > lbN ? `<button id="lbm" style="width:100%;margin:10px 0">Továbbiak (még ${L.length - lbN})</button>` : '') +
    (!L.length
      ? `<p class="hlp" style="margin-top:12px">${brT == 'midi' && !PKL.length ? 'Itt jelennek meg a csomagod ritmusai, basszusai, dallamai és akkordjai. Bármelyiket meghallgathatod, mielőtt a dalba teszed. A csomagot csak te látod.' : 'Nincs találat.'}</p>`
      : '');
}
/* a MIDI-lap fejléce: szűrők, mód, véletlen, csomagok */
let lbR = null;
/** lbHead: A MIDI-lap szűrői és gombjai. */
function lbHead() {
  const ge = new Set(PKL.map((x) => x.ge)),
    P = Object.entries(lbPk()),
    O = (a, v) => a.map(([k, n]) => `<option value="${k}"${k == v ? ' selected' : ''}>${n}</option>`).join('');
  return `<div class="lbf"><label>Műfaj<select id="brgn"><option value="">${PKL.length ? 'Mind' : 'Minden műfaj'}</option>${PKL.length ? `<optgroup label="Saját könyvtár">${O([...LBG.filter((g) => ge.has(g[0])).map((g) => ['x:' + g[0], g[1]]), ['sajat', 'Az összes sajátom']], brM)}</optgroup>` : ''}<optgroup label="Gyári csomag">${O(
    Object.entries(GYM).map(([k, v]) => [k, v[0]]),
    brM,
  )}</optgroup></select></label>${
    PKL.length
      ? `<label>Hangnem<select id="lbh">${O(
          [
            ['', 'Mind'],
            ['1', 'Illik a dalomhoz'],
            ['2', 'Pontosan illik'],
          ],
          lbH,
        )}</select></label><label>Tempó<select id="lbt">${O(LBT, lbT)}</select></label>`
      : ''
  }</div><div class="row lbb"><button id="lbr">Véletlen</button>${PKL.length ? `<button id="lbo" class="${lbO ? 'on' : ''}" aria-pressed="${lbO}">${lbO ? 'Eredeti hangnem, tempó' : 'A dalomhoz igazítva'}</button>` : ''}<button id="lbp" aria-expanded="${lbPo}">${PKL.length ? 'Csomagjaim' : 'Csomag betöltése'}</button></div><div id="lbx"${lbPo ? '' : ' hidden'}><label class="hmf">ZIP vagy MIDI-fájlok kiválasztása<input type="file" id="brf" multiple accept=".zip,.mid,.midi,application/zip,audio/midi"></label><p class="hlp" style="margin:6px 0">Több zip és sok .mid egyszerre is mehet, az ismétlődőket kihagyom. Csak te látod.</p>${P.map(([k, n]) => `<div class="lbi"><span>${esc(k)}<small>${n} minta</small></span><button data-lbd="${esc(k)}">Törlés</button></div>`).join('')}${PKW.length ? `<div class="lbi"><span>Dobhangok<small>${PKW.length} hang</small></span><button data-lbd="~w">Törlés</button></div>` : ''}<button id="brg" class="${pkOn ? 'on' : ''}" aria-pressed="${pkOn}" style="width:100%;margin-top:6px">Generálásnál a dob is innen: ${pkOn ? 'be' : 'ki'}</button></div>`;
}
let lbPo = false;
/** lbSay: Üzenet a böngészőben. */
const lbSay = (t) => ($('brm').textContent = t);

/** lbBind: A szűrők és gombok bekötése. */
function lbBind() {
  const B = (id, f) => {
    if ($(id))
      $(id).onchange = (e) => {
        f(e.target.value);
        brStop();
        lbN = 150;
        lbR = null;
        brShow();
        $('brl').scrollTop = 0;
      };
  };
  B('lbh', (v) => (lbH = v));
  B('lbt', (v) => (lbT = v));
  if ($('lbo'))
    $('lbo').onclick = () => {
      lbO = !lbO;
      brStop();
      brShow();
      lbSay(
        lbO
          ? 'Meghallgatásnál és betöltésnél a minta saját hangneme és tempója él.'
          : 'Meghallgatásnál és betöltésnél a dalod hangneme és tempója él.',
      );
    };
  if ($('lbp'))
    $('lbp').onclick = () => {
      lbPo = !lbPo;
      brShow();
    };
  if ($('lbr'))
    $('lbr').onclick = () => {
      const L = brItems();
      if (!L.length) return;
      lbR = pick(L)[0];
      brShow();
      $('brl').scrollTop = 0;
      brHear(lbR);
    };
  document.querySelectorAll('[data-lbd]').forEach(
    (b) =>
      (b.onclick = async () => {
        if (!sure(b)) return;
        const k = b.dataset.lbd;
        brStop();
        if (k == '~w') PKW = [];
        else PKL = PKL.filter((x) => (x.p || 'Korábbi csomag') != k);
        if (!PKL.length) {
          lbH = lbT = '';
          lbO = false;
        }
        brM = '';
        brK = '';
        lbR = null;
        try {
          await pkSave(true);
        } catch (e) {}
        brShow();
        lbSay('Töröltem a könyvtáradból.');
      }),
  );
  if ($('brf'))
    $('brf').onchange = async (e) => {
      const F = [...e.target.files];
      e.target.value = '';
      if (!F.length) return;
      brStop();
      $('brf').disabled = true;
      try {
        const x = await pkLoad(F, lbSay);
        brK = '';
        brM = x.n ? 'sajat' : '';
        lbH = lbT = '';
        lbR = null;
        lbN = 150;
        lbPo = false;
        brShow();
        lbSay(
          !x.n && !x.w
            ? x.bad && !PKL.length
              ? 'Ezeket a fájlokat nem tudtam beolvasni.'
              : 'Ezek már mind a könyvtáradban vannak.'
            : `${x.n} új tétel került a könyvtárba (${x.all} MIDI-fájlból${x.pair ? `, ebből ${x.pair} akkord és dallam együtt` : ''})${x.w ? `, és ${x.w} dobhang` : ''}.${x.bad ? ` ${x.bad} fájl hibás volt.` : ''}${x.ok ? '' : ' Megőrizni nem tudtam, csak most használható.'}${x.cl ? ' A fiókodhoz is elmentettem.' + (x.w ? ' A dobhangok csak ezen az eszközön maradnak meg.' : '') : ''}`,
        );
      } catch (x) {
        if ($('brf')) $('brf').disabled = false;
        lbSay(x && x.message == 'none' ? 'Ebben nincs MIDI-fájl.' : 'Ezt a fájlt nem tudtam beolvasni. ZIP vagy .mid fájl kell.');
      }
    };
}
let brF = null;
/** brOpen: A böngésző megnyitása. */
function brOpen(t) {
  brF = document.activeElement;
  if (t) brT = t;
  $('brm').textContent = '';
  $('br').hidden = false;
  document.body.style.overflow = 'hidden';
  brShow();
  $('brx').focus();
}

/** brClose: A böngésző bezárása. */
const brClose = () => {
  brStop();
  $('br').hidden = true;
  document.body.style.overflow = '';
  if (brF && brF.focus) brF.focus();
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-br]');
  if (b) brOpen(b.dataset.br);
});
$('brx').onclick = brClose;
$('br').addEventListener('keydown', (e) => {
  if (e.key == 'Escape') brClose();
  e.stopPropagation();
});
$('brh').addEventListener('click', (e) => {
  const t = e.target.dataset;
  if (t.bt) {
    brStop();
    brT = t.bt;
    brK = '';
    brS = '';
    lbR = null;
    lbN = 150;
    $('brq').value = '';
    $('brm').textContent = '';
    brShow();
  }
  if (t.bk != null) {
    brStop();
    brK = t.bk;
    lbR = null;
    lbN = 150;
    if ($('brt')) $('brt').remove();
    const x = $('brc').scrollLeft;
    brShow();
    $('brc').scrollLeft = x;
    $('brl').scrollTop = 0;
  }
});
$('brq').oninput = (e) => {
  lbR = null;
  lbN = 150;
  brS = e.target.value.trim();
  brStop();
  brShow();
};
$('brl').onclick = (e) => {
  if (e.target.id == 'lbm') {
    lbN += 150;
    const y = $('brl').scrollTop;
    brShow();
    $('brl').scrollTop = y;
    return;
  }
  const r = e.target.closest('.bi');
  if (!r) return;
  const id = r.dataset.id,
    f = e.target.dataset.f;
  if (f) {
    if (brFav[f]) delete brFav[f];
    else brFav[f] = 1;
    try {
      localStorage.setItem('axiom-bongeszo', JSON.stringify(brFav));
    } catch (x) {}
    e.target.textContent = brFav[f] ? '★' : '☆';
    e.target.classList.toggle('on', !!brFav[f]);
    e.target.setAttribute('aria-pressed', !!brFav[f]);
  } else if (e.target.closest('.bu')) brUse(id, r.querySelector('b').textContent);
  else brHear(id);
};
(async () => {
  try {
    const x = await pkDo('readonly', (s) => s.get('csomag'));
    if (x) {
      PKL = lbOld(x.PKL || [], x.pkN);
      PKW = x.PKW || [];
      pkN = x.pkN || '';
      pkOn = !!x.pkOn;
    }
  } catch (e) {}
})();
