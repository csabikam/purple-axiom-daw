$('cmo').innerHTML = Object.entries(CMO)
  .map(([k, v]) => `<button data-cm="${k}">${v[0]}</button>`)
  .join('');
$('crh').innerHTML = CRH.map(([k, n]) => `<option value="${k}">${n}</option>`).join('') + '<option value="" hidden>Egyéni</option>';
$('cmo').onclick = (e) => {
  const m = CMO[e.target.dataset.cm];
  if (!m) return;
  const now = PD(cCur()[0].id).chords.slice(0, 4).join(),
    L = m[isMi() ? 1 : 2].filter((p) => p.join() != now),
    G = L.filter((p) => p.every(okD)),
    p = pick(G.length ? G : L);
  cSel = 0;
  setChords((C, E) =>
    C.forEach((_, i) => {
      C[i] = p[i % 4];
      E[i] = '';
    }),
  );
  toast(m[0] + ': ' + p.map(cname).join(', '));
  if (!on) $('cplay').onclick();
};
$('crh').onchange = (e) => {
  const v = e.target.value;
  if (!v) return;
  for (const p of S.parts) if (!/^(Kiállás|DJ)/.test(p.name) || S.parts.length < 2) PD(p.id).ap = v;
  S.acc = true;
  keyM = {};
  draw();
  if (!on) play(S.mode == 'song' ? (S.sec && (S.sec.find((x) => /^(Drop|Refrén|Téma)/.test(x.n)) || S.sec[0]).s) || 0 : 0);
};
$('cplay').onclick = () => {
  if (on) return toast('Most a dal szól, abban hallod az új akkordokat.');
  audio();
  pv = pv || mkbus(ac, true);
  pv.set();
  const d = PD(cCur()[0].id),
    l = 240 / S.bpm;
  d.chords.slice(0, cLen(d)).forEach((c, i) => chHit(i, ac.currentTime + 0.05 + i * l, l * 0.92));
};
/* sávonkénti lejátszógomb: zöld STOP, ha épp megy, piros PLAY, ha nem */

/** tkI: A sáv gombjának ikonja. */
const tkI = (z) => (z ? SI : PI).replace(/(PLAY|STOP)$/, ''),
  /** tkB: A sáv Play és Stop gombja. */
  tkB = (t, n) => {
    const z = !!(on && hear(t));
    return `<button data-k="mute" data-t="${t}" data-n="${n}" class="pb${z ? ' go' : ''}" aria-label="${n}: ${z ? 'stop' : 'play'}">${tkI(z)}</button>`;
  };

/** tkSync: A sávgombok frissítése lejátszás közben. */
function tkSync() {
  for (const b of $('trk').querySelectorAll('.pb')) {
    const z = !!(on && hear(b.dataset.t));
    if (b.classList.contains('go') == z) continue;
    b.classList.toggle('go', z);
    b.innerHTML = tkI(z);
    b.setAttribute('aria-label', b.dataset.n + ': ' + (z ? 'stop' : 'play'));
  }
}

/** trkView: A sávok kártyái a Kezdés oldalon. */
function trkView() {
  const src = (t) => {
    const k = (S.clips || []).find((k) => k.t == t);
    return k && PD(k.p) ? k.p : S.pid;
  };
  const oz = S.pz;
  S.pz = 84 / 8;
  const H = TR.filter(([t]) => !S.gone[t])
    .map(([t, n]) => {
      const p = src(t),
        z = !!hear(t),
        b = Math.min(8, PD(p).bars);
      return `<div class="tk${z ? '' : ' mu'}"><div class="t1"><div><b>${n}</b><small>${esc(sndName(t))}</small></div>${mini({ t, p, s: 0, l: b, o: 0 }, 84).replace(/#000/g, 'var(--note)').replace('height="20"', 'viewBox="0 0 84 20" preserveAspectRatio="none"')}${tkB(t, n)}</div><div class="t2"><button data-k="redo" data-t="${t}">${t == 'drum' || isPc(t) ? 'Más ritmus' : t == 'acc' ? 'Más akkord' : t == 'bass' ? 'Más menet' : 'Más dallam'}</button><button data-k="snd" data-t="${t}">Másik hang</button><button data-k="edit" data-t="${t}">Szerkeszt</button><button data-k="lock" data-t="${t}" class="lk${S.lock[t] ? ' on' : ''}" aria-pressed="${!!S.lock[t]}">${S.lock[t] ? 'Zárolva' : 'Zárolás'}</button><button data-k="env" data-t="${t}">Hangerő-görbe</button><button data-k="del" data-t="${t}">Törlés</button></div></div>`;
    })
    .join('');
  S.pz = oz;
  $('trk').innerHTML = H;
  const G = TR.filter(([t]) => S.gone[t]);
  $('tnew').innerHTML =
    '<option value="">+ Hangszer hozzáadása</option>' +
    (G.length
      ? '<optgroup label="Visszahozás">' +
        G.map(([t, n]) => `<option value="g:${t}">${n}</option>`).join('') +
        '</optgroup><optgroup label="Új">'
      : '') +
    Object.entries(ROLE)
      .map(([k, v]) => `<option value="${k}">${v[0]}</option>`)
      .join('') +
    (G.length ? '</optgroup>' : '');
  const E = S.sec && S.clips ? S.sec : null,
    tot = lenOf('song') / 8;
  $('secs').innerHTML = E
    ? E.map(
        (x, i) =>
          `<button data-sc="${x.s}" data-e="${x.s + x.l}" class="${/Drop|Refrén/.test(x.n) ? 'dr' : ''}" style="flex-grow:${x.l}">${x.n}</button>`,
      ).join('')
    : '';
  $('ksong').textContent =
    E || S.clips || S.seq.length > 1
      ? `${GN[genreOf(S.style)][0]}, ${nm(S.key)} ${SC[S.scale][0].toLowerCase()}, ${S.bpm} BPM, ${mmss((tot * 240) / S.bpm)}.`
      : `Most egy ${S.bars} ütemes loop van betöltve. A GENERÁLÁS gomb teljes dalt készít.`;
  $('glen').value = S.glen;
  $('GEN').textContent = S.sec ? 'ÚJ DAL GENERÁLÁSA' : 'GENERÁLÁS';
}
$('trk').onclick = (e) => {
  const { k, t } = e.target.dataset;
  if (!k) return;
  if (k == 'lock') {
    S.lock = { ...S.lock };
    if (S.lock[t]) delete S.lock[t];
    else S.lock[t] = 1;
    draw();
    toast(S.lock[t] ? 'Zárolva: új dalnál is megmarad.' : 'A zárolás feloldva.');
    return;
  }
  if (k == 'mute') {
    const z = on && hear(t);
    S.solo = [];
    S[t] = !z;
    if (!on) {
      draw();
      play(S.mode == 'song' ? cur0 : 0);
      return;
    }
  }
  if (k == 'env') {
    evT = t;
    draw();
    go('dalok');
    setTimeout(() => $('evh').scrollIntoView(), 60);
    return;
  }
  if (k == 'redo') redo1(t);
  if (k == 'snd') {
    snd1(t);
    S[t] = true;
  }
  if (k == 'edit') {
    if (t == 'drum' || isPc(t)) return go('dobok');
    if (MEL().includes(t)) {
      const c = (S.clips || []).find((k) => k.t == t);
      if (c) goPart(c.p);
      setNT(t);
      draw();
      return go('dallam');
    }
    return editSound(t);
  }
  if (k == 'del') {
    if (!sure(e.target)) return;
    if (t[0] == 'x') delTrack(t);
    else S.gone = { ...S.gone, [t]: true };
  }
  draw();
  bus && bus.set();
  if (k == 'redo' || k == 'snd') {
    if (!on) play();
  }
};
$('tnew').onchange = (e) => {
  const v = e.target.value;
  if (!v) return;
  if (v.slice(0, 2) == 'g:') {
    const t = v.slice(2);
    S.gone = { ...S.gone };
    delete S.gone[t];
    S[t] = true;
  } else {
    if (S.xt.length >= 8) {
      toast('Legfeljebb 12 hangszer lehet.');
      e.target.value = '';
      return;
    }
    const id = addTrack(v);
    if (v != 'own') setAll(id, phrase(id));
    S.sel = id;
  }
  draw();
  bus && bus.set();
  if (!on) play();
};
$('secs').onclick = (e) => {
  const s = e.target.dataset.sc;
  if (s == null) return;
  S.mode = 'song';
  cur0 = +s;
  if (on) jump(cur0 * 8);
  partBar();
  if (!on) play(cur0);
};

/** secNow: Az éppen szóló rész kiemelése. */
function secNow(G) {
  for (const b of $('secs').children) b.classList.toggle('now', G >= 0 && G / 8 >= +b.dataset.sc && G / 8 < +b.dataset.e);
}
/* görbeszerkesztő */
let evT = 'master',
  evS = -1,
  evD = null;
/** evP: A szerkesztett burkológörbe pontjai. */
const evP = () => S.env[evT] || [],
  /** evL: A dal hossza a burkológörbén. */
  evL = () => Math.max(1, lenOf('song') / 8),
  /** X: Ütemből vízszintes helyzet a rajzon. */
  X = (b) => (b / evL()) * 1000,
  /** Y: Értékből függőleges helyzet a rajzon. */
  Y = (v) => 175 - v * 1.6;

/** evView: A burkológörbe kirajzolása. */
function evView() {
  if (evT != 'master' && !TR.some((t) => t[0] == evT)) evT = 'master';
  $('evt').innerHTML = '<option value="master">Az egész dal</option>' + TR.map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
  $('evt').value = evT;
  const E = evP(),
    L = evL(),
    sec = S.sec && S.clips ? S.sec : [];
  if (evS >= E.length) evS = -1;
  const pts = E.length
    ? [[0, E[0][1]], ...E, [L, E[E.length - 1][1]]]
    : [
        [0, 100],
        [L, 100],
      ];
  $('ev').innerHTML =
    (evT == 'master'
      ? ''
      : clipsNow()
          .filter((k) => k.t == evT)
          .map((k) => `<rect x="${X(k.s)}" y="0" width="${X(k.l)}" height="190" fill="var(--tone)"/>`)
          .join('')) +
    sec.map((x) => `<path d="M${X(x.s)} 0V190" stroke="var(--l2)" vector-effect="non-scaling-stroke"/>`).join('') +
    `<polygon points="0,190 ${pts.map((p) => X(p[0]) + ',' + Y(p[1])).join(' ')} 1000,190" fill="var(--note)" fill-opacity=".18"/><polyline points="${pts.map((p) => X(p[0]) + ',' + Y(p[1])).join(' ')}" fill="none" stroke="var(--note)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>` +
    E.map(
      (p, i) =>
        `<path d="M${X(p[0])} ${Y(p[1])}h.01" stroke="${i == evS ? 'var(--c2)' : 'var(--note)'}" stroke-width="${i == evS ? 20 : 15}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`,
    ).join('') +
    '<path id="evp" d="M0 0V190" stroke="var(--c2)" stroke-width="2" vector-effect="non-scaling-stroke" opacity="0"/>';
  const p = E[evS],
    w = p && sec.find((x) => p[0] >= x.s && p[0] < x.s + x.l);
  $('evm').textContent = p
    ? `${Math.floor(p[0]) + 1}. ütem${w ? ' (' + w.n + ')' : ''}: ${Math.round(p[1])}%`
    : E.length
      ? 'Koppints egy pontra, vagy tegyél le újat.'
      : 'Most végig 100%. Koppints a görbére az első ponthoz.';
  document.querySelector('[data-ev=del]').disabled = !p;
}
{
  const G = $('ev'),
    /** at: Az ujj helye a burkológörbén. */
    at = (e) => {
      const b = G.getBoundingClientRect();
      return [
        Math.max(0, Math.min(evL(), ((e.clientX - b.left) / b.width) * evL())),
        Math.max(0, Math.min(100, (175 - ((e.clientY - b.top) / b.height) * 190) / 1.6)),
        b,
      ];
    };

  /** near: A legközelebbi pont az ujjhoz. */
  const near = (e) => {
    const b = G.getBoundingClientRect();
    let q = -1,
      d = 26;
    evP().forEach((p, i) => {
      const z = Math.hypot((X(p[0]) / 1000) * b.width + b.left - e.clientX, (Y(p[1]) / 190) * b.height + b.top - e.clientY);
      if (z < d) {
        d = z;
        q = i;
      }
    });
    return q;
  };
  G.onpointerdown = (e) => {
    G.setPointerCapture(e.pointerId);
    let i = near(e);
    if (i < 0) {
      const [b, v] = at(e),
        E = [...evP()];
      E.push([Math.round(b * 4) / 4, Math.round(v)]);
      E.sort((a, b) => a[0] - b[0]);
      S.env = { ...S.env, [evT]: E };
      i = E.findIndex((p) => p[0] == Math.round(b * 4) / 4 && p[1] == Math.round(v));
    } else S.env = { ...S.env, [evT]: evP().map((p) => [...p]) };
    evS = i;
    evD = true;
    evView();
  };
  G.onpointermove = (e) => {
    if (!evD) return;
    const [b, v] = at(e),
      E = evP(),
      lo = evS ? E[evS - 1][0] + 0.25 : 0,
      hi = evS < E.length - 1 ? E[evS + 1][0] - 0.25 : evL();
    E[evS] = [Math.max(lo, Math.min(hi, Math.round(b * 4) / 4)), Math.round(v)];
    evView();
  };
  G.onpointerup = G.onpointercancel = () => {
    if (evD) {
      evD = null;
      keep();
    }
  };
}
$('evt').onchange = (e) => {
  evT = e.target.value;
  evS = -1;
  evView();
};
document.querySelectorAll('[data-ev]').forEach(
  (b) =>
    (b.onclick = () => {
      const a = b.dataset.ev,
        L = evL();
      let E = evP().map((p) => [...p]);
      if (a == 'del') E.splice(evS, 1);
      if (a == 'flat') E = [];
      const w = Math.min(8, L / 4),
        v0 = envAt(evT, w) * 100,
        v1 = envAt(evT, L - w) * 100;
      if (a == 'in') E = [[0, 0], [w, v0], ...E.filter((p) => p[0] > w)];
      if (a == 'out') E = [...E.filter((p) => p[0] < L - w), [L - w, v1], [L, 0]];
      evS = -1;
      S.env = { ...S.env, [evT]: E };
      draw();
    }),
);
