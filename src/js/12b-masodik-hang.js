/* rétegezett hangok: egy sáv alatt egy második hangszín is szól, például zongora alatt szőnyeg */

/** l2Ok: Kaphat-e a sáv második hangot. */
const l2Ok = (t) => !(t == 'drum' || t == 'bass' || t == 'fx' || isPc(t) || vocOf(t) || (layOf(t) || {}).k == 'drum');

/** l2Pat: A második hang szintibeállításai. */
function l2Pat(v) {
  const c = v.split(':');
  if (c[0] == 'c' && BK[c[1]] && BK[c[1]][2][c[2]]) return bank(+c[1], +c[2]);
  const u = lib.find((x) => 'u:' + x.id == v);
  if (u)
    try {
      return { ...SY0, ...JSON.parse(u.json) };
    } catch (e) {}
  return SP[v] ? { ...SY0, ...SP[v][1] } : null;
}

/** tone2: Egy hang a sáv hangszerén, és alatta a második hang, ha van. */
function tone2(T, c, out, m, t, d, inst, v, trk) {
  tone(c, out, m, t, d, inst, v, trk);
  const L = (S.l2 || {})[T];
  if (!L || !L.v || !l2Ok(T)) return;
  const w = v * (L.g / 100) ** 1.3 * 1.2,
    n = m + 12 * (L.o || 0);
  if (w < 0.004) return;
  if (L.v.slice(0, 2) == 'i:') return tone(c, out, n, t, d, L.v.slice(2), w, 1);
  const Y = l2Pat(L.v);
  if (Y) synth(c, out, n, t, d, w * 0.8, Y, 3);
}

/** l2Row: A második hang sora a mixerben. */
const l2Row = (t) => {
  if (!l2Ok(t)) return '';
  return (S.l2 || {})[t]
    ? `<div class="l2" data-l2="${t}"><label>Alatta szól<select data-l="v">${sndOpts(t)}</select></label><label>Hangerő<input type="range" min="5" max="100" data-l="g"></label><div class="row"><button data-l="-">Mélyebb</button><button data-l="+">Magasabb</button><button data-l="x">Elveszem</button></div></div>`
    : `<button class="l2a" data-l2a="${t}">+ Második hang</button>`;
};

/** l2View: A második hangok állásának kiírása. */
function l2View() {
  document.querySelectorAll('#snd [data-l2]').forEach((e) => {
    const L = S.l2[e.dataset.l2];
    if (!L) return;
    const s = e.querySelector('select');
    s.value = L.v;
    if (s.selectedIndex < 0) s.value = '';
    e.querySelector('input').value = L.g;
    e.querySelector('[data-l="-"]').disabled = L.o <= -2;
    e.querySelector('[data-l="+"]').disabled = L.o >= 2;
  });
}

/** l2Set: A második hang beállítása vagy levétele, hallgatható mintával. */
function l2Set(t, o) {
  push();
  S.l2 = { ...S.l2 };
  if (o) S.l2[t] = { v: `c:${HG0 + 4}:0`, g: 55, o: 0, ...S.l2[t], ...o };
  else delete S.l2[t];
  touch(t);
  keyM = {};
  draw();
  if (!o || on) return;
  audio();
  const go = () => {
    pv = pv || mkbus(ac, true);
    pv.set();
    const i = t == 'acc' ? (S.uacc ? 'my' : S.ainst) : instOf(t);
    tone2(t, ac, pv.T[t] || pv.T.mel, 60 + (S.key % 12), ac.currentTime + 0.03, 1.6, i == 'my' ? 'my:' + t : i, t == 'acc' ? 0.25 : 0.5, t != 'mel');
  };
  const r = riNeed(t);
  r ? r.then(go) : go();
}

/** l2Ch: Választás vagy csúszka a második hang sorában. */
function l2Ch(e) {
  const t = (e.closest('[data-l2]') || { dataset: {} }).dataset.l2;
  if (!t) return false;
  l2Set(t, e.dataset.l == 'g' ? { g: +e.value } : { v: e.value });
  return true;
}

/** l2Cl: Gombok a második hang sorában. */
function l2Cl(e) {
  const a = e.dataset.l2a,
    t = (e.closest('[data-l2]') || { dataset: {} }).dataset.l2,
    k = e.dataset.l;
  if (a) l2Set(a, {});
  else if (t && k == 'x') l2Set(t, null);
  else if (t && (k == '-' || k == '+')) l2Set(t, { o: S.l2[t].o + (k == '+' ? 1 : -1) });
  return !!(a || t);
}
