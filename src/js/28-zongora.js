$('pshow').onclick = () => {
  pnSet(true);
  (vt || vd) && draw();
};
/* dokk: hangindító és hangerő a kiválasztott sávhoz (alapból az éppen szerkesztett) */
let dkt = null;
/** dkT: Melyik sávon szól az alsó zongora. */
const dkT = () => {
  if (dkt && (dkt == 'master' || TR.some((t) => t[0] == dkt))) return dkt;
  const v = location.hash.slice(3);
  return v == 'szinti' ? S.et : v == 'basszus' ? 'bass' : v == 'dobok' ? 'drum' : v == 'mixer' ? S.sel : S.nt;
};

/** vget: Egy sáv hangereje. */
const vget = (t) => (t == 'master' ? S.master : S.mix[t]);

/** dockView: Az alsó sáv frissítése. */
function dockView() {
  const t = dkT();
  $('dtr').innerHTML = TR.map(([k, n]) => `<option value="${k}">${n}</option>`).join('') + '<option value="master">Fő hangerő</option>';
  $('dtr').value = t;
  $('dvol').value = vget(t);
  $('dvo').textContent = vget(t);
}
$('dtr').onchange = (e) => {
  dkt = e.target.value;
  dockView();
};
$('dvol').oninput = (e) => {
  const t = dkT(),
    v = +e.target.value;
  if (t == 'master') S.master = v;
  else S.mix[t] = v;
  $('v' + t).value = v;
  $('o' + t).textContent = $('dvo').textContent = v;
  bus && bus.set();
  pv && pv.set();
};
$('dvol').onchange = () => keep();
$('dhit').onclick = () => {
  audio();
  pv = pv || mkbus(ac, true);
  pv.set();
  const t = dkT(),
    z = qTime();
  if (t == 'drum') {
    [0, 3].forEach((x, i) => hit(ac, pv.T.drum, z + i * st(), x));
    return;
  }
  if (t == 'acc') {
    voic(S.chords[0], cxo(0))
      .slice(1)
      .forEach((m) => tone(ac, pv.T.acc, m, z, 1, S.uacc ? 'my:acc' : S.ainst, S.uacc || S.ainst == 'pad' ? 0.16 : 0.2, 1));
    return;
  }
  if (t == 'bass') {
    if (S.bg.on && location.hash != '#v-szinti') bvoice(ac, pv.T.bass, { m: bnote(0, '0'), pr: null, e: 6, acc: true }, z);
    else tone(ac, pv.T.bass, 36 + pcs(S.chords[0])[0], z, 0.8, S.ubass || S.et == 'bass' ? 'my:bass' : 'bass', 0.5);
    return;
  }
  const k = t == 'master' ? S.nt : t,
    q = instOf(k);
  tone(
    ac,
    pv.T[k],
    60 + (S.key % 12) + 12 * octOf(k),
    z,
    0.9,
    q == 'my' || location.hash == '#v-szinti' ? 'my:' + k : q,
    0.5,
    k != 'mel',
  );
};
