/* változatok: a generált dalok listája, csillaggal */
let GH = [];
try {
  GH = JSON.parse(localStorage.getItem('axiom-dalok')) || [];
} catch (e) {}

/** ghSave: A korábbi dalok listájának mentése. */
const ghSave = () => {
  while (GH.filter((x) => !x.st).length > 8)
    GH.splice(
      GH.findIndex((x) => !x.st && x.id != S.gid),
      1,
    );
  for (;;)
    try {
      localStorage.setItem('axiom-dalok', JSON.stringify(GH));
      break;
    } catch (e) {
      const i = GH.findIndex((x) => !x.st && x.id != S.gid);
      if (i < 0) break;
      GH.splice(i, 1);
    }
};

/** ghKeep: A mostani dal állapotának frissítése a listában. */
const ghKeep = () => {
  const x = GH.find((x) => x.id == S.gid);
  if (x) x.j = JSON.stringify(S, (k, v) => (k == 'sk' ? undefined : v));
};

/** ghAdd: Új dal felvétele a listába. */
function ghAdd() {
  S.gid = nid();
  const no = GH.reduce((a, x) => Math.max(a, x.no || 0), 0) + 1,
    Z = ST[S.style] || ['Dal'];
  GH.push({
    id: S.gid,
    no,
    n: CHR[S.chr] ? CHR[S.chr].n : genreOf(S.style) == 'sajat' ? Z[0].split(',')[0] : Z[0],
    i: nm(S.key) + ' ' + SC[S.scale][0].toLowerCase().split(' ')[0] + ', ' + S.bpm,
    st: 0,
  });
  ghKeep();
  ghSave();
}

/** ghView: A korábbi dalok gombjai. */
function ghView() {
  const c = GH.find((x) => x.id == S.gid),
    b = $('ghs'),
    x = b.scrollLeft;
  b.innerHTML =
    GH.slice()
      .reverse()
      .map(
        (v) =>
          `<button data-gh="${v.id}" class="${v.id == S.gid ? 'on' : ''}" aria-pressed="${v.id == S.gid}">${v.st ? '★ ' : ''}${v.no}. ${esc(v.n)}<small>${esc(v.i)}</small></button>`,
      )
      .join('') || '<span>Még nincs generált dal.</span>';
  b.scrollLeft = x;
  $('gstar').hidden = !c;
  $('gstar').textContent = c && c.st ? '★ Megőrizve' : '☆ Ezt megőrzöm';
  $('gstar').classList.toggle('on', !!(c && c.st));
}

/** ghLoad: Korábbi dal betöltése ugyanarról a pontról. */
function ghLoad(id) {
  const v = GH.find((x) => x.id == id);
  if (!v || id == S.gid) return;
  let o;
  try {
    o = JSON.parse(v.j);
  } catch (e) {}
  if (!valid(o)) return;
  ghKeep();
  nuSave();
  const P = on ? pos / lenOf(S.mode) : 0,
    vm = S.vm;
  S = { ...JSON.parse(DEF), ...o, gid: id, vm };
  keyM = {};
  pv = null;
  selC = -1;
  draw();
  if (on) {
    const n = Math.floor((P * lenOf(S.mode)) / 16) * 2;
    play(n);
  } else cur0 = 0;
  ghSave();
  ghView();
}
$('ghs').onclick = (e) => {
  const b = e.target.closest('[data-gh]');
  if (b) ghLoad(b.dataset.gh);
};
$('gstar').onclick = () => {
  const c = GH.find((x) => x.id == S.gid);
  if (c) {
    c.st = c.st ? 0 : 1;
    ghKeep();
    ghSave();
    ghView();
  }
};
$('gen3').onclick = () => {
  ghKeep();
  const F = [];
  for (let i = 0; i < 3; i++) {
    genBest();
    ghAdd();
    mIdeas(true);
    ghKeep();
    ghSave();
    F.push(S.gid);
  }
  draw();
  ghView();
  play();
  toast('Három új dal készült. A ' + GH.find((x) => x.id == S.gid).no + '. szól, a másik kettőt lent választhatod.');
};
/* hangulat: a sávok hangját, a dobot és az effekteket együtt tolja el */

/** cl1: Szám két határ közé szorítása. */
const cl1 = (v, a, b) => Math.max(a, Math.min(b, v)),
  /** eachSy: Művelet minden sáv szintihangján. */
  eachSy = (fn) => {
    for (const t of TR.map((x) => x[0]))
      if (t != 'drum' && inUse(t)) {
        const y = clone(patch(t));
        fn(y, t);
        if (t == S.et) {
          S.sy = y;
          S.sn = S.sn;
        } else S.sys = { ...S.sys, [t]: y };
      }
  };

/** fxP: Egy sáv effektjének módosítása, szükség esetén létrehozása. */
const fxP = (t, ty, fn, mk) => {
  const A = (S.fxc[t] = [...(S.fxc[t] || [])]);
  let f = A.find((x) => x.t == ty && x.on);
  if (!f) {
    if (!mk) return;
    f = { id: nid(), t: ty, on: true, p: { ...FC0(ty), ...mk } };
    A.push(f);
  } else f.p = { ...FC0(ty), ...f.p };
  fn(f.p);
};
const MD = {
  dark: [
    'Sötétebb',
    () => {
      eachSy((y) => {
        y.fc = cl1(y.fc - 6, 18, 100);
        y.noi = Math.max(0, y.noi - 3);
      });
      S.bg.p.cut = cl1(S.bg.p.cut - 5, 14, 100);
      fxP('master', 'eq', (p) => (p.hi = cl1(p.hi - 1.5, -9, 9)), {});
    },
  ],
  lite: [
    'Világosabb',
    () => {
      eachSy((y) => (y.fc = cl1(y.fc + 6, 18, 100)));
      S.bg.p.cut = cl1(S.bg.p.cut + 5, 14, 100);
      fxP('master', 'eq', (p) => (p.hi = cl1(p.hi + 1.5, -9, 9)), {});
    },
  ],
  up: [
    'Több energia',
    () => {
      S.mix.drum = cl1(S.mix.drum + 4, 0, 100);
      S.mix.bass = cl1(S.mix.bass + 2, 0, 100);
      S.sc = cl1(S.sc + 7, 0, 100);
      S.parts.forEach((p) => {
        const d = PD(p.id);
        if (/Drop|Refrén|Téma|Groove|Verze/.test(p.name) && /1/.test(d.beat[0])) {
          const n = (d.beat[2].match(/1/g) || []).length;
          d.beat = [...d.beat];
          d.beat[2] = n < 8 ? '1010101010101010' : n < 12 ? '1011101110111011' : '1111111111111111';
          if (!/1/.test(d.beat[4] || '')) d.beat[4] = '0010001000100010';
        }
      });
    },
  ],
  down: [
    'Nyugodtabb',
    () => {
      S.mix.drum = cl1(S.mix.drum - 4, 0, 100);
      S.sc = cl1(S.sc - 7, 0, 100);
      S.parts.forEach((p) => {
        const d = PD(p.id);
        const n = (d.beat[2].match(/1/g) || []).length;
        if (n) {
          d.beat = [...d.beat];
          d.beat[2] = n > 12 ? '1011101110111011' : n > 8 ? '1010101010101010' : '0010001000100010';
        }
      });
      eachSy((y) => {
        y.a = cl1(y.a + 3, 0, 70);
        y.fe = cl1(y.fe - 5, -60, 100);
      });
    },
  ],
  air: [
    'Levegősebb',
    () => {
      for (const t of ['mel', 'acc', ...S.xt.map((x) => x.id)])
        fxP(
          t,
          'rev',
          (p) => {
            p.mix = cl1(p.mix + 7, 0, 70);
            p.size = cl1(p.size + 5, 0, 95);
          },
          t == 'mel' || t == 'acc' ? { mix: 14, size: 50 } : null,
        );
      S.rev = cl1(S.rev + 6, 0, 80);
      S.bg.p.len = cl1(S.bg.p.len - 7, 25, 100);
      S.mix.acc = cl1(S.mix.acc - 2, 0, 100);
    },
  ],
  dry: [
    'Szárazabb, közelebb',
    () => {
      for (const t of TR.map((x) => x[0])) for (const k of ['rev', 'delay']) fxP(t, k, (p) => (p.mix = cl1(p.mix - 7, 0, 100)));
      S.rev = cl1(S.rev - 6, 0, 80);
      S.echo = cl1(S.echo - 5, 0, 80);
    },
  ],
  hard: [
    'Keményebb',
    () => {
      S.bg.p.drv = cl1(S.bg.p.drv + 9, 0, 90);
      fxP(
        'drum',
        'dist',
        (p) => {
          p.drv = cl1(p.drv + 7, 0, 70);
          p.mix = cl1(p.mix + 6, 0, 80);
        },
        { drv: 8, tone: 75, mix: 20 },
      );
      eachSy((y, t) => {
        if (t == 'mel') y.drv = cl1(y.drv + 8, 0, 70);
      });
      if (S.kit != 'ind' && !/1/.test(S.mh || '')) {
        S.kit = 'ind';
        eachP((d) => {
          d.kit = 'ind';
          d.dv = (d.dv || []).map((v) => ({ ...v, kit: 'ind' }));
        });
      }
    },
  ],
  soft: [
    'Lágyabb',
    () => {
      S.bg.p.drv = cl1(S.bg.p.drv - 9, 0, 90);
      fxP('drum', 'dist', (p) => {
        p.drv = cl1(p.drv - 7, 0, 70);
        p.mix = cl1(p.mix - 8, 0, 80);
      });
      eachSy((y) => {
        y.drv = cl1(y.drv - 9, 0, 70);
        y.fr = cl1(y.fr - 4, 0, 100);
      });
      if (S.kit == 'ind') {
        S.kit = 'deep';
        eachP((d) => {
          d.kit = 'deep';
          d.dv = (d.dv || []).map((v) => ({ ...v, kit: 'deep' }));
        });
      }
    },
  ],
};
/* csupaszítás: egy koppintásra egy kevésbé fontos sáv elhallgat, a zengés csökken, a dallam előrébb jön */

/** bare: Csupaszítás: elhallgattat egy kevésbé fontos sávot, és visszavesz a zengésből. */
function bare() {
  const im = { ctr: 0, par: 1, riff: 2, perc: 2.5, arp: 3 },
    can = [
      ...S.xt
        .filter((x) => x.role in im)
        .sort((a, b) => im[a.role] - im[b.role])
        .map((x) => x.id),
      'acc',
    ].filter((t) => hear(t) && !S.lock[t] && !S.gone[t] && clipsNow().some((k) => k.t == t)),
    t = can[0];
  if (t) S[t] = false;
  for (const q of TR.map((x) => x[0]))
    for (const k of ['rev', 'delay']) fxP(q, k, (p) => (p.mix = cl1(p.mix - (q == 'mel' ? 3 : 8), 0, 100)));
  S.rev = cl1(S.rev - 7, 0, 80);
  S.echo = cl1(S.echo - 4, 0, 80);
  S.mix.mel = cl1(S.mix.mel + 3, 0, 100);
  return t
    ? 'Elhallgatott: ' + new DOMParser().parseFromString(trn(t), 'text/html').body.textContent + '. A sávoknál visszakapcsolhatod.'
    : 'Nincs több elvehető sáv, a zengésből vettem vissza.';
}
MD.bare = ['Csupaszítás', bare];
/* színpad: a sávok helye balra-jobbra (panoráma) és közel-távol (hangerő, magasak, zengés) */
const DEP0 = { mel: 16, bass: 34, drum: 52, acc: 70 },
  /** depOf: Milyen messze áll egy sáv a színpadon (0 közel, 100 távol). */
  depOf = (t) =>
    S.dep && S.dep[t] != null
      ? S.dep[t]
      : DEP0[t] != null
        ? DEP0[t]
        : { arp: 44, ctr: 86, par: 26, riff: 40, perc: 60 }[(S.xt.find((x) => x.id == t) || {}).role] || 60;

/** stY: Távolságból függőleges hely a színpadon. */
const stY = (d) => 84 - d * 0.72,
  /** plain: HTML-jelölés eltávolítása egy névből. */
  plain = (s) => new DOMParser().parseFromString(s, 'text/html').body.textContent;

/** stPos: Egy hangszer helye és mérete a színpadon. */
function stPos(b, t) {
  const d = depOf(t);
  b.style.left = 50 + S.ch[t].pan * 0.35 + '%';
  b.style.top = stY(d) + '%';
  b.style.fontSize = 17 - d * 0.045 + 'px';
  b.style.zIndex = 100 - Math.round(d);
}

/** stView: A színpad kirajzolása. */
function stView() {
  const cur = S.sel == 'master' ? 'mel' : S.sel;
  $('stp').innerHTML = TR.map(([t, n]) => {
    const c = t == 'drum' ? th[2] : tcol(t);
    return `<button data-st="${t}" class="${t == cur ? 'on' : ''}${hear(t) ? '' : ' off'}" aria-pressed="${t == cur}" style="--sc:${c};--sk:${lum(c) > 0.18 ? '#000' : '#fff'}">${n}</button>`;
  }).join('');
  for (const b of $('stp').children) {
    stPos(b, b.dataset.st);
    stLab(b);
  }
  $('stn').innerHTML = 'Hangszín: <b>' + trn(cur) + '</b>. Koppints egy hangszerre, és itt állítod a hangját.';
}

/** stLab: A hangszer helyének szöveges leírása képernyőolvasóhoz. */
const stLab = (b) => {
  const t = b.dataset.st,
    p = S.ch[t].pan,
    d = depOf(t);
  b.setAttribute(
    'aria-label',
    `${plain(trn(t))}, ${p < -8 ? 'bal oldalt' : p > 8 ? 'jobb oldalt' : 'középen'}, ${d < 30 ? 'közel' : d < 65 ? 'középen hátrébb' : 'távol'}`,
  );
};
