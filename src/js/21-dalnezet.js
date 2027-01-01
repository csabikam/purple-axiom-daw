/* részek felülete */
const PT = {
  intro: ['Intró', 4, 1],
  verse: ['Verze', 0, 0],
  chorus: ['Refrén', 0, 4],
  bridge: ['Híd', 4, 3],
  build: ['Felépítés', 4, 0],
  drop: ['Drop', 8, 2],
  brk: ['Kiállás', 4, 1],
  outro: ['Outró', 4, 1],
};

/** goPart: Másik rész megnyitása szerkesztésre. */
function goPart(id) {
  if (id == S.pid || !PD(id)) return;
  S.parts.find((p) => p.id == S.pid).d = grab(PK);
  const p = S.parts.find((q) => q.id == id);
  S = { ...S, tr: {}, fx: '', ...clone(p.d), pid: id };
  p.d = null;
}

/** makePart: Új rész készítése egy meglévőből (kiállás, drop és hasonlók). */
function makePart(type, nm0) {
  const [n, bars, di] = PT[type],
    id = 'p' + nid(),
    Z = ST[S.style] || ST.pop,
    same = S.parts.filter((p) => p.name.startsWith(n)).length;
  const o = S;
  S = { ...S, ...grab(PK), mood: S.mood, tr: {} };
  try {
    const el = !!Z[15];
    S.fx = type == 'build' ? 'rise' : type == 'drop' ? 'boom' : '';
    S.bars = el && /intro|brk|outro/.test(type) ? 8 : bars || (S.bars >= 4 && S.bars <= 8 ? S.bars : 8);
    let pr = o.chords.slice(0, 4);
    if (/chorus|bridge|drop/.test(type)) {
      const c = Z[2].filter((x) => x.join() != pr.join());
      pr = c.length ? pick(c) : pr;
    }
    while (pr.length < 4) pr = pr.concat(pr);
    S.chords = Array.from({ length: S.bars }, (_, i) => pr[i % 4]);
    S.dv = drums5();
    S.di = di;
    S.beat = [...S.dv[di].b];
    S.kit = o.kit;
    S.dv.forEach((x) => (x.kit = o.kit));
    if (/chorus|drop/.test(type)) S.bs = bpat(el ? pick([Z[15].bk, Z[15].bk, 1, 2, 3]) : pick([1, 2, 3]));
    if (/chorus|drop/.test(type)) S.mood = Math.min(2, S.mood + 1);
    if (type == 'outro' || type == 'bridge') S.mood = 0;
    S.notes = [];
    S.xn = {};
    for (const t of MEL()) {
      let g = genFor(t);
      if (/chorus|drop/.test(type) && t == 'mel')
        g = g.map((x, i, a) => ({ ...x, r: i < a.length - 1 && x.r + 2 < rows() ? x.r + 2 : x.r }));
      if (t == S.nt) S.notes = g;
      else S.xn[t] = g;
    }
    if (type == 'build') S.tr = { bass: false };
    if (type == 'intro') S.tr = el ? { mel: false, bass: false } : { mel: false };
    if (type == 'brk') S.tr = { drum: false, bass: false };
    if (type == 'outro') S.tr = el ? { mel: false } : { drum: false };
    return { id, name: nm0 || n + (same ? ' ' + (same + 1) : ''), d: grab(PK) };
  } finally {
    S = o;
  }
}
const partO =
  '<option value="">Új minta</option>' +
  Object.entries(PT)
    .map(([k, v]) => `<option value="${k}">${v[0]}</option>`)
    .join('');
$('padd').innerHTML = partO;

/** addP: Új rész hozzáadása a gombról. */
const addP = (v) => {
  if (!v) return;
  push();
  const p = makePart(v);
  own();
  S.parts.push(p);
  brush = p.id;
  goPart(p.id);
  draw();
};
$('padd').onchange = (e) => {
  const v = e.target.value;
  e.target.value = '';
  addP(v);
};

/** pn: Egy rész neve. */
const pn = (id) => (S.parts.find((p) => p.id == id) || {}).name || '',
  /** mmss: Másodperc kiírása perc:másodperc alakban. */
  mmss = (s) => Math.floor(s / 60) + ':' + String(Math.round(s) % 60).padStart(2, '0');

/** partBar: A részek gombsora a szerkesztők tetején. */
function partBar() {
  $('pb').style.display = S.parts.length > 1 ? '' : 'none';
  $('pbar').innerHTML =
    '<span>Minta:</span>' +
    S.parts
      .map((p) => `<button data-p="${p.id}" class="${p.id == S.pid ? 'on' : ''}" aria-pressed="${p.id == S.pid}">${esc(p.name)}</button>`)
      .join('') +
    `<select id="padd2" aria-label="Új minta hozzáadása">${partO}</select><button id="mode" aria-pressed="${S.mode == 'song'}">${S.mode == 'song' ? 'Szól: teljes dal' : 'Szól: ez a minta'}</button>`;
  $('padd2').onchange = (e) => addP(e.target.value);
  $('tbar').innerHTML =
    MEL()
      .map(
        (t) =>
          `<button data-nt="${t}" class="${t == S.nt ? 'on' : ''}" aria-pressed="${t == S.nt}">${TR.find((x) => x[0] == t)[1]}</button>`,
      )
      .join('') + `<select aria-label="Új hangszer hozzáadása">${roleO}</select>`;
  $('tcount').innerHTML = [4, 5, 6, 7, 8, 9, 10, 11, 12]
    .map((n) => `<option${n == S.xt.length + 4 ? ' selected' : ''}>${n}</option>`)
    .join('');
}
$('pbar').onclick = (e) => {
  const p = e.target.dataset.p;
  if (p) {
    folSet(false);
    goPart(p);
    if (S.mode == 'part') cur0 = 0;
    draw();
    if (on && S.mode == 'part') jump(0);
  } else if (e.target.id == 'mode') {
    cur0 = 0;
    S.mode = S.mode == 'song' ? 'part' : 'song';
    const w = on;
    draw();
    if (w) play();
  }
};
/* playlist */
let brush = 'p1',
  selC = -1,
  cur0 = 0;
/** own: Saját klipelrendezésre vált, hogy szabadon szerkeszthető legyen a dal. */
const own = () => {
    if (!S.clips) S.clips = clone(clipsNow());
    return S.clips;
  },
  /** pcol: Egy rész színei. */
  pcol = (id) => {
    const i = S.parts.findIndex((p) => p.id == id),
      n = lum(th[1]) > 0.18 ? th[1] : mixC(th[1], '#ffffff', 0.45),
      c = lum(th[2]) > 0.18 ? th[2] : mixC(th[2], '#ffffff', 0.45);
    return [n, c, mixC(n, c, 0.5), mixC(n, '#ffffff', 0.5), mixC(c, '#ffffff', 0.5), mixC(n, th[0], 0.3)][(i < 0 ? 0 : i) % 6];
  };

/** LN: A dalszerkezet sorai. */
const LN = () => [...TR, ['fx', 'Effekt']],
  FXN = { rise: 'Felfutó', boom: 'Becsapódás', crash: 'Cintányér' };
/* átfedés: az új klip alól kivágja a régit */

/** place: Klip lerakása: az alatta lévőket levágja vagy kettéosztja. */
function place(k) {
  const L = [],
    e = k.s + k.l;
  for (const o of S.clips) {
    if (o == k) continue;
    const oe = o.s + o.l;
    if (o.t != k.t || oe <= k.s || o.s >= e) {
      L.push(o);
      continue;
    }
    if (o.s < k.s) L.push({ ...o, l: k.s - o.s });
    if (oe > e) L.push({ ...o, s: e, l: oe - e, o: (o.o || 0) + e - o.s });
  }
  L.push(k);
  S.clips = L;
  selC = L.length - 1;
}

/** mini: Kis előnézeti kép egy klipre. */
function mini(k, w) {
  if (k.t == 'fx') return '';
  const d = PD(k.p),
    W = d.bars * S.pz;
  let p = '';
  inPart(k.p, () => {
    if (vocOf(k.t))
      for (let X = 2; X < W - 2; X += 3) {
        const a = 2 + 6 * Math.abs(Math.sin(X * 0.7 + k.s) * Math.cos(X * 0.23));
        p += `M${X} ${(9 - a).toFixed(1)}v${(a * 2).toFixed(1)}`;
      }
    else if (layOf(k.t)) {
      const x = layOf(k.t);
      for (const e of x.E)
        for (let q = 0; q < Math.ceil((d.bars * 8) / x.L); q++) {
          const X = ((q * x.L + e[0]) / 8) * S.pz;
          if (X < W)
            p += `M${X.toFixed(1)} ${e[1] == 'n' ? Math.max(2, 17 - (e[2] - 55) * 0.5).toFixed(1) : e[1] == 'a' ? 6 + e[2] : e[1] == 'd' ? 3 + e[2] * 3 : 16}h${Math.max(1, S.pz / 12).toFixed(1)}`;
        }
    } else if (k.t == 'drum' || isPc(k.t))
      (k.t == 'drum' ? S.beat : S.pb || []).forEach((b, j) => {
        for (let q = 0; q < d.bars; q++)
          [...b].forEach((x, i) => {
            if (x > '0') p += `M${(q + i / 16) * S.pz} ${2 + j * (k.t == 'drum' ? 4 : 3.2)}h${Math.max(1, S.pz / 22)}`;
          });
      });
    else if (k.t == 'acc')
      for (let b = 0; b < d.bars; b++)
        [...S.ap].forEach((x, i) => {
          if (+x) p += `M${(b + i / 8) * S.pz} 6h${(Math.min(8 - i, x) / 8) * S.pz - 1}m0 6h${(-Math.min(8 - i, x) / 8) * S.pz + 1}`;
        });
    else if (k.t == 'bass') {
      if (S.bg.on)
        for (let b = 0; b < d.bars; b++)
          [...S.bs.n].forEach((x, i) => {
            if (x != '.') p += `M${(b + i / 16) * S.pz} ${17 - x * 3.6}h${S.pz / 18}`;
          });
      else
        for (let b = 0; b < d.bars; b++)
          [...S.bp].forEach((x, i) => {
            if (+x) p += `M${(b + i / 8) * S.pz} 12h${(x / 9) * S.pz}`;
          });
    } else {
      const R = rows();
      notesOf(k.t).forEach((x) => {
        if (x.s < d.bars * 8) p += `M${(x.s / 8) * S.pz} ${(18 - (x.r / R) * 17).toFixed(1)}h${Math.max(1, (x.l / 8) * S.pz - 1)}`;
      });
    }
  });
  let o = '';
  for (let x = -((k.o || 0) % d.bars) * S.pz; x < w; x += W)
    o += `<g transform="translate(${x} 0)"><path d="${p}" stroke="#000" stroke-width="2" fill="none"/>${x > 0 ? '<path d="M0-20V22" stroke="#0007" stroke-width="2"/>' : ''}</g>`;
  return `<svg width="${w}" height="20" aria-hidden="true">${o}</svg>`;
}

/** songView: A dalszerkezet kirajzolása. */
function songView() {
  const C = clipsNow(),
    L = LN(),
    n = Math.max(16, ...C.map((k) => k.s + k.l)) + 8,
    Z = S.pz,
    w = $('pw'),
    sx = w.scrollLeft,
    sy = w.scrollTop;
  if (!FXN[brush] && !S.parts.some((p) => p.id == brush)) brush = S.pid;
  if (selC >= C.length) selC = -1;
  $('brush').innerHTML = S.parts
    .map((p) => [p.id, p.name])
    .concat(Object.entries(FXN))
    .map(
      ([k, nm]) =>
        `<button data-br="${k}" class="${k == brush ? 'on' : ''}" aria-pressed="${k == brush}" style="${k == brush ? 'background:' + pcol(k) : 'border-color:' + (FXN[k] ? 'var(--l3)' : pcol(k))}">${esc(nm)}</button>`,
    )
    .join('');
  $('ph').innerHTML =
    '<div></div>' +
    L.map(([t, nm]) =>
      t == 'fx'
        ? `<button disabled style="opacity:1">${nm}</button>`
        : `<button data-m="${t}" class="${hear(t) ? '' : 'off'}" aria-pressed="${!S[t]}" aria-label="${nm} némítása">${nm}</button>`,
    ).join('');
  const H = 26 + L.length * 44,
    step = Z < 14 ? 8 : 4;
  let h = '<div id="pr">';
  for (let b = 0; b < n; b += step) h += `<span style="left:${b * Z}px">${b + 1}</span>`;
  h += '</div>';
  $('pg').style.cssText =
    `width:${n * Z}px;height:${H}px;background:repeating-linear-gradient(90deg,var(--l2) 0 1px,transparent 1px ${4 * Z}px),repeating-linear-gradient(90deg,var(--line) 0 1px,transparent 1px ${Z}px),repeating-linear-gradient(var(--line) 0 1px,transparent 1px 44px) 0 26px`;
  h += C.map((k, i) => {
    const y = L.findIndex((t) => t[0] == k.t);
    if (y < 0) return '';
    const W = k.l * Z - 1,
      nm = k.t == 'fx' ? FXN[k.p] : pn(k.p);
    return `<div class="cp${i == selC ? ' sel' : ''}${k.t != 'fx' && !hear(k.t) ? ' off' : ''}" data-c="${i}" style="left:${k.s * Z}px;top:${26 + y * 44 + 3}px;width:${W}px;background:${k.t == 'fx' ? 'var(--mut)' : pcol(k.p)}">${esc(nm)}${{ open: ' ↗', close: ' ↘', in: ' ◢', out: ' ◣' }[k.au] || ''}${mini(k, W)}</div>`;
  }).join('');
  $('pg').innerHTML = h + `<div id="pc0" style="transform:translateX(${cur0 * Z}px)"></div><div id="pch"></div>`;
  w.scrollLeft = sx;
  w.scrollTop = sy;
  const b = C.length ? Math.max(...C.map((k) => k.s + k.l)) : 0,
    k = C[selC];
  $('tlm').textContent = !b
    ? 'A playlist üres. Válassz mintát, és koppints egy sorba.'
    : `A dal hossza ${mmss((b * 240) / S.bpm)}, ${b} ütem. ` +
      (k
        ? `Kijelölve: ${k.t == 'fx' ? FXN[k.p] : pn(k.p)}, ${k.s + 1}. ütemtől ${k.l} ütem.`
        : `Jelölő: ${cur0 + 1}. ütem. A számokra koppintva teszed át.`);
  $('aut').disabled = !k || k.t == 'fx';
  $('aut').value = (k && k.au) || '';
  for (const x of document.querySelectorAll('#tlb button'))
    x.disabled =
      /edit|copy|loop|split|del/.test(x.dataset.tl) &&
      (!k || (x.dataset.tl == 'edit' && k.t == 'fx') || (x.dataset.tl == 'split' && !(cur0 > k.s && cur0 < k.s + k.l)));
  if (!$('pl').contains(document.activeElement) || document.activeElement.type != 'text')
    $('pl').innerHTML = S.parts
      .map((p) => {
        const d = PD(p.id) || S;
        return `<li><div class="row"><input type="text" maxlength="24" data-nm="${p.id}" value="${esc(p.name)}" aria-label="A minta neve" style="flex:1 1 120px"><button data-a="open" data-p="${p.id}">Szerkesztés</button><button data-a="seq" data-p="${p.id}">Teljes minta a dal végére</button></div><div class="row" role="group" aria-label="Mi szóljon benne">${TR.map(
          ([t, n]) => {
            const z = (d.tr || {})[t] !== false;
            return `<button data-a="tr" data-t="${t}" data-p="${p.id}" class="${z ? 'on' : ''}" aria-pressed="${z}">${n}</button>`;
          },
        ).join(
          '',
        )}</div><div class="row"><button data-a="fx" data-t="rise" data-p="${p.id}" class="${d.fx == 'rise' ? 'on' : ''}" aria-pressed="${d.fx == 'rise'}">Felfutó effekt</button><button data-a="fx" data-t="boom" data-p="${p.id}" class="${d.fx == 'boom' ? 'on' : ''}" aria-pressed="${d.fx == 'boom'}">Becsapódás</button><button data-a="copy" data-p="${p.id}">Másolat</button>${S.parts.length > 1 ? `<button data-a="del" data-p="${p.id}">Minta törlése</button>` : ''}</div></li>`;
      })
      .join('');
}
$('aut').onchange = (e) => {
  const k = own()[selC];
  if (k && k.t != 'fx') {
    k.au = e.target.value;
    draw();
  }
};
$('brush').onclick = (e) => {
  const b = e.target.dataset.br;
  if (b) {
    brush = b;
    songView();
  }
};
$('ph').onclick = (e) => {
  const t = e.target.dataset.m;
  if (t) {
    S[t] = !S[t];
    draw();
    bus && bus.set();
  }
};
{
  let d = null,
    mv = false;
  const P = $('pg');
  P.onpointerdown = (e) => {
    mv = false;
    const el = e.target.closest('.cp');
    if (!el) return;
    const i = +el.dataset.c,
      k = clipsNow()[i],
      b = el.getBoundingClientRect();
    d = { el, i, s: k.s, l: k.l, s0: k.s, l0: k.l, x: e.clientX, rz: e.clientX > b.right - Math.max(12, Math.min(22, b.width * 0.35)) };
    P.setPointerCapture(e.pointerId);
    $('pw').dataset.hold = '1';
  };
  P.onpointermove = (e) => {
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!mv && Math.abs(dx) < 6) return;
    mv = true;
    const q = Math.round(dx / S.pz);
    if (d.rz) d.l = Math.max(1, d.l0 + q);
    else d.s = Math.max(0, d.s0 + q);
    d.el.style.left = d.s * S.pz + 'px';
    d.el.style.width = d.l * S.pz - 1 + 'px';
    d.el.style.zIndex = 1;
  };
  P.onpointerup = () => {
    $('pw').dataset.hold = '';
    if (d && mv && (d.s != d.s0 || d.l != d.l0)) {
      push();
      const k = { ...own()[d.i], s: d.s, l: d.l };
      S.clips.splice(d.i, 1);
      place(k);
      draw();
    } else if (d && mv) songView();
    d = null;
  };
  P.onpointercancel = () => {
    $('pw').dataset.hold = '';
    d = null;
    songView();
  };
  P.onclick = (e) => {
    if (mv) {
      mv = false;
      return;
    }
    const g = P.getBoundingClientRect(),
      b = Math.max(0, Math.floor((e.clientX - g.left) / S.pz));
    if (e.target.closest('#pr')) {
      cur0 = b;
      if (on && S.mode == 'song') jump(b * 8);
      return songView();
    }
    const el =
      e.target.closest('.cp') || document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.classList && x.classList.contains('cp'));
    if (el) {
      selC = +el.dataset.c == selC ? -1 : +el.dataset.c;
      return songView();
    }
    const t = LN()[Math.floor((e.clientY - g.top - 26) / 44)];
    if (!t) return;
    const fx = t[0] == 'fx';
    if (fx != !!FXN[brush]) {
      $('tlm').textContent = fx
        ? 'Az Effekt sorba a Felfutó vagy a Becsapódás kerülhet. Válaszd ki fent.'
        : 'Hangszersorba mintát tegyél. Válassz egyet fent.';
      return;
    }
    push();
    own();
    const l = fx ? (brush == 'rise' ? 4 : 1) : PD(brush).bars,
      nx = Math.min(...S.clips.filter((k) => k.t == t[0] && k.s > b).map((k) => k.s), 1e9);
    place({ t: t[0], p: brush, s: b, l: Math.min(l, nx - b), o: 0 });
    draw();
  };
}
$('tlb').onclick = (e) => {
  const a = e.target.dataset.tl;
  if (!a) return;
  if (a == 'play') {
    S.mode = 'song';
    partBar();
    return play(cur0);
  }
  if (a == 'in' || a == 'out') {
    S.pz = Math.max(7, Math.min(80, Math.round(S.pz * (a == 'in' ? 1.4 : 1 / 1.4))));
    return draw();
  }
  if (a == 'clear') {
    if (!sure(e.target)) return;
    push();
    S.clips = [];
    selC = -1;
    return draw();
  }
  const k0 = clipsNow()[selC];
  if (!k0) return;
  if (a == 'edit') {
    folSet(false);
    goPart(k0.p);
    if (MEL().includes(k0.t)) setNT(k0.t);
    draw();
    return go(k0.t == 'drum' || isPc(k0.t) ? 'dobok' : k0.t == 'bass' ? 'basszus' : 'dallam');
  }
  push();
  const k = own()[selC];
  if (a == 'del') {
    S.clips.splice(selC, 1);
    selC = -1;
  }
  if (a == 'copy') place({ ...k, s: k.s + k.l });
  if (a == 'loop') {
    const nx = Math.min(...S.clips.filter((o) => o.t == k.t && o.s > k.s).map((o) => o.s), 1e9),
      end = Math.max(...S.clips.map((o) => o.s + o.l));
    k.l = Math.max(k.l, Math.min(nx, end) - k.s);
  }
  if (a == 'split' && cur0 > k.s && cur0 < k.s + k.l) {
    const l = cur0 - k.s;
    S.clips.push({ ...k, s: cur0, l: k.l - l, o: (k.o || 0) + l });
    k.l = l;
  }
  draw();
};
$('pl').onchange = (e) => {
  const p = S.parts.find((x) => x.id == e.target.dataset.nm);
  if (p) {
    push();
    S.parts.find((x) => x.id == p.id).name = e.target.value.trim() || p.name;
    e.target.blur();
    draw();
  }
};
$('pl').onclick = (e) => {
  const { a, p: id, t } = e.target.dataset;
  if (!a) return;
  if (a == 'open') {
    folSet(false);
    goPart(id);
    draw();
    return go('dallam');
  }
  if (a == 'del' && !sure(e.target)) return;
  push();
  const p = S.parts.find((x) => x.id == id);
  if (a == 'seq') {
    const e = own().length ? Math.max(...S.clips.map((k) => k.s + k.l)) : 0;
    S.clips.push(...partClips(id, e));
  }
  if (a == 'tr') {
    const d = PD(id);
    d.tr = { ...d.tr, [t]: (d.tr || {})[t] === false };
  }
  if (a == 'fx') {
    const d = PD(id);
    d.fx = d.fx == t ? '' : t;
  }
  if (a == 'copy') {
    const c = { id: 'p' + nid(), name: (p.name + ' 2').slice(0, 24), d: id == S.pid ? grab(PK) : clone(p.d) };
    S.parts.splice(S.parts.indexOf(p) + 1, 0, c);
  }
  if (a == 'del') {
    if (id == S.pid) goPart(S.parts.find((x) => x.id != id).id);
    S.parts = S.parts.filter((x) => x.id != id);
    S.seq = S.seq.filter((x) => x != id);
    if (S.clips) S.clips = S.clips.filter((k) => k.p != id);
  }
  draw();
};
$('auto').onclick = () => {
  keyM = {};
  S.clips = null;
  S.sec = null;
  S.env = {};
  selC = -1;
  cur0 = 0;
  const v = S.pid,
    me = S.parts.find((p) => p.id == v);
  S.parts = [me];
  me.name = 'Verze';
  S.tr = {};
  const el = EL.includes(S.style),
    M = Object.fromEntries(
      (el ? ['intro', 'build', 'drop', 'brk', 'outro'] : ['intro', 'chorus', 'bridge', 'outro']).map((k) => [k, makePart(k)]),
    );
  if (el) {
    S.parts = [M.intro, me, M.build, M.drop, M.brk, M.outro];
    const [i, b, d, k, o] = [M.intro.id, M.build.id, M.drop.id, M.brk.id, M.outro.id];
    S.seq = [i, v, v, b, d, d, k, b, d, d, o];
  } else {
    S.parts = [M.intro, me, M.chorus, M.bridge, M.outro];
    const c = M.chorus.id;
    S.seq = [M.intro.id, v, c, v, c, M.bridge.id, c, M.outro.id];
  }
  S.mode = 'song';
  brush = v;
  S.pz = Math.max(7, Math.min(22, S.pz));
  draw();
  play();
};
