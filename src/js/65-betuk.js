/* a nagyon széles betű szétfeszítené a gombokat, ezért az csak a címekre kerül */

/** fapply: Betűtípus alkalmazása. */
async function fapply(n, mode, quiet) {
  const R = document.documentElement,
    B = document.body,
    f = n && ffind(n);
  if (!f) {
    R.style.removeProperty('--ff');
    R.style.removeProperty('--fh');
    B.classList.remove('fadj', 'hadj');
    B.style.fontSynthesis = '';
    fnow = null;
    if (!quiet) fmsg('Az eredeti betű van beállítva.');
    return;
  }
  try {
    await css('b' + n, [f], 1);
    await Promise.all([document.fonts.load(`400 16px '${n}'`, 'aőű'), f[1] ? document.fonts.load(`700 16px '${n}'`, 'aőű') : 0]);
  } catch (e) {
    if (!quiet) fmsg('Ez a betű most nem tölthető be.');
    return;
  }
  let m = mode,
    note = '';
  if (m == 'all') {
    const w = (x) => {
      const s = document.createElement('span');
      s.textContent = 'Lejátszás Szerkesztés Basszus Mixer';
      s.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:500 16px ${x}`;
      if (x != 'sans-serif') s.style.fontSizeAdjust = '.5';
      B.append(s);
      const q = s.offsetWidth;
      s.remove();
      return q;
    };
    if (w(fam(n)) > w("'Chakra Petch',sans-serif") * 1.3) {
      m = 'head';
      note = ' Ez túl széles a gombokhoz, ezért csak a címekben jelenik meg.';
    }
  }
  R.style.setProperty('--fh', fam(n));
  if (m == 'all') R.style.setProperty('--ff', fam(n));
  else R.style.removeProperty('--ff');
  B.classList.toggle('fadj', m == 'all');
  B.classList.toggle('hadj', m != 'all');
  B.style.fontSynthesis = f[1] ? '' : 'none';
  fnow = { n, mode };
  if (!quiet) fmsg('Beállítva: ' + n + '.' + note);
}

/** fsave: A betűtípus mentése. */
const fsave = () => {
  try {
    fnow ? localStorage.setItem('axiom-betu', JSON.stringify(fnow)) : localStorage.removeItem('axiom-betu');
  } catch (e) {}
};
$('fbt').onclick = () => {
  const z = $('fpan').hidden;
  $('fpan').hidden = !z;
  $('fbt').setAttribute('aria-expanded', z);
  if (z) {
    const c = fnow ? FT.findIndex((c) => c[1].some((f) => f[0] == fnow.n)) : 0;
    fcat = Math.max(0, c);
    fprev(fnow ? ffind(fnow.n) : FT[0][1][0]);
  }
};
$('fc').onclick = (e) => {
  if (e.target.dataset.fc) {
    const x = $('fc').scrollLeft;
    fcat = +e.target.dataset.fc;
    fontList();
    $('fc').scrollLeft = x;
  }
};
$('fl').onclick = (e) => {
  const n = e.target.dataset.fn;
  if (n) {
    fprev(ffind(n));
    const b = [...$('fl').children].find((x) => x.dataset.fn == n);
    b && b.focus({ preventScroll: true });
  }
};
$('fall').onclick = async () => {
  if (fsel) {
    await fapply(fsel[0], 'all');
    fsave();
  }
};
$('fhead').onclick = async () => {
  if (fsel) {
    await fapply(fsel[0], 'head');
    fsave();
  }
};
$('forig').onclick = () => {
  fapply(null);
  fsave();
};
try {
  const v = JSON.parse(localStorage.getItem('axiom-betu'));
  if (v && ffind(v.n)) fapply(v.n, v.mode == 'head' ? 'head' : 'all', true);
} catch (e) {}
/* súgó ki-be */

/** hlp: A leírások ki- és bekapcsolása. */
const hlp = (z) => {
  document.body.classList.toggle('nohlp', !z);
  $('hbt').textContent = 'Súgó: ' + (z ? 'be' : 'ki');
  $('hbt').setAttribute('aria-pressed', z);
};
{
  let z = true;
  try {
    z = localStorage.getItem('axiom-sugo') != '0';
  } catch (e) {}
  hlp(z);
}
$('hbt').onclick = () => {
  const z = document.body.classList.contains('nohlp');
  hlp(z);
  try {
    localStorage.setItem('axiom-sugo', z ? 1 : 0);
  } catch (e) {}
};
/* szövegstílus: körvonal (tized képpont), háttér és áttetszőség */
const TS0 = { w: 0, c: '#b45cff', b: '#ff5ad9', a: 0, s: 'head' };
let tst = { ...TS0 };

/** tsView: A betűk körvonalának és hátterének beállítása. */
function tsView() {
  const B = document.body,
    st = B.style,
    [x, y, z] = rgb(tst.b);
  st.setProperty('--tw', tst.w / 10 + 'px');
  st.setProperty('--tc', tst.c);
  st.setProperty('--tbg', `rgba(${x},${y},${z},${tst.a / 100})`);
  B.classList.toggle('ts', tst.w > 0);
  B.classList.toggle('tsa', tst.w > 0 && tst.s == 'all');
  B.classList.toggle('tb', tst.a > 0);
  $('t_w').value = tst.w;
  $('to_w').textContent = (tst.w / 10).toFixed(1).replace('.', ',');
  $('t_a').value = tst.a;
  $('to_a').textContent = tst.a + '%';
  $('t_c').value = tst.c;
  $('t_b').value = tst.b;
  $('t_s').value = tst.s;
}
try {
  const v = JSON.parse(localStorage.getItem('axiom-szoveg'));
  if (v && [v.c, v.b].every((c) => /^#[0-9a-f]{6}$/i.test(c))) tst = { ...TS0, ...v, w: +v.w || 0, a: +v.a || 0 };
} catch (e) {}
tsView();

/** tsSave: A szövegstílus mentése. */
const tsSave = () => {
  tsView();
  try {
    localStorage.setItem('axiom-szoveg', JSON.stringify(tst));
  } catch (e) {}
};
$('fst').oninput = (e) => {
  const k = e.target.id.slice(2);
  if (!(k in tst)) return;
  tst[k] = /[wa]/.test(k) ? +e.target.value : e.target.value;
  if (k == 'b' && !tst.a) tst.a = 60;
  if (k == 'c' && !tst.w) tst.w = 10;
  tsSave();
};
$('t_r').onclick = () => {
  tst = { ...tst, w: 0, a: 0 };
  tsSave();
};
/* könyvtár: felhasználónként saját, privát adat */
let col = null,
  db = null;
/** lm: Üzenet a mentett daloknál. */
const lm = (t) => {
    $('lm').textContent = t;
  },
  /** pmsg: Üzenet a mentett hangoknál. */
  pmsg = (t) => {
    $('pm').textContent = t;
  };

/** lock: A mentés gombjainak tiltása, amíg nem kész a tároló. */
const lock = (z) => {
  for (const i of ['ssave', 'snew', 'psave']) $(i).disabled = z;
};
lock(true);

/** when: Dátum kiírása. */
const when = (t) =>
  new Date(t).toLocaleDateString('hu-HU', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

/** songs: A mentett dalok listája. */
function songs() {
  const L = lib.filter((x) => x.k == 'song').sort((a, b) => b.t - a.t);
  $('dl').innerHTML = L.map(
    (x) =>
      `<li class="${x.id == S.sid ? 'cur' : ''}"><span>${esc(x.name)}<small>${esc(when(x.t))}</small></span><button data-open="${esc(x.id)}">Megnyitás</button><button data-del="${esc(x.id)}">Törlés</button></li>`,
  ).join('');
  $('ssave').textContent = L.some((x) => x.id == S.sid) ? 'Mentés (felülírás)' : 'Mentés';
  return L.length;
}

/** put: Mentés a saját tárolóba. */
async function put(id, o) {
  await db.doc(col + '/' + id).set(o);
}

/** saveSong: A dal mentése. */
async function saveSong(fresh) {
  const old = !fresh && lib.find((x) => x.id == S.sid && x.k == 'song'),
    id = old ? S.sid : nid(),
    name = $('sname').value.trim() || 'Névtelen dal';
  lock(true);
  try {
    const o = { ...S, sid: id, nm: name };
    await put(id, { k: 'song', name, t: Date.now(), json: JSON.stringify(o) });
    S.sid = id;
    S.nm = name;
    $('sname').value = name;
    keep();
    songs();
    lm('Elmentve: ' + name);
  } catch (e) {
    lm('Nem sikerült menteni. Próbáld újra.');
  }
  lock(false);
}
$('ssave').onclick = () => saveSong(false);
$('snew').onclick = () => saveSong(true);
$('sname').oninput = (e) => {
  S.nm = e.target.value;
  keep();
};

/** sure: Törlés előtt második koppintást kér. */
const sure = (b) => {
  if (b.dataset.y) return true;
  const t = b.textContent;
  b.dataset.y = 1;
  b.textContent = 'Biztos?';
  setTimeout(() => {
    delete b.dataset.y;
    b.textContent = t;
  }, 3000);
  return false;
};
$('dl').onclick = async (e) => {
  const { open: o, del: d } = e.target.dataset;
  if (o) {
    const x = lib.find((y) => y.id == o);
    let v;
    try {
      v = JSON.parse(x.json);
    } catch (e) {}
    if (!valid(v)) return lm('Ezt a dalt nem lehet megnyitni.');
    stop();
    pv = null;
    push(Object.keys(S));
    S = { ...JSON.parse(DEF), sc: 0, ...v, sid: o, nm: x.name };
    if (S.ubass && !v.sys) S.sys.bass = { ...S.sy };
    $('sname').value = S.nm;
    draw();
    songs();
    lm('Megnyitva: ' + x.name + '. Az előző munkádat a fenti visszanyíl hozza vissza.');
  }
  if (d && sure(e.target))
    try {
      await db.doc(col + '/' + d).delete();
      lm('Törölve.');
    } catch (e) {
      lm('Nem sikerült törölni.');
    }
};
$('psave').onclick = async () => {
  const name = $('pname').value.trim();
  if (!name) return pmsg('Adj nevet a hangnak.');
  lock(true);
  const id = nid();
  try {
    await put(id, { k: 'synth', name, t: Date.now(), json: JSON.stringify(S.sy) });
    S.sn = 'u:' + id;
    $('pname').value = '';
    keep();
    spList();
    synView();
    pmsg('Elmentve: ' + name + '. A hanglista elején találod.');
  } catch (e) {
    pmsg('Nem sikerült menteni. Próbáld újra.');
  }
  lock(false);
};
$('pdel').onclick = async (e) => {
  if (sure(e.target))
    try {
      await db.doc(col + '/' + S.sn.slice(2)).delete();
      S.sn = '';
      synView();
      pmsg('A hang törölve.');
    } catch (x) {
      pmsg('Nem sikerült törölni.');
    }
};
const NO =
  'A mentés itt most nem érhető el.' +
  (window.claude ? ' Nyisd meg az appot a saját Claude-fiókodban.' : ' Privát böngészőablakban a dalok nem menthetők.');
