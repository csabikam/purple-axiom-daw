/* a csomag és a tanult karakterek a Claude-fiókhoz is mentődnek, darabokban; csak a tulajdonosuk látja */

/** cldP: Privát tárhely útvonala. */
const cldP = (n) => col + '/lists/' + n,
  /** cldOn: Van-e fiókhoz kötött tárhely. */
  cldOn = () => !!(window.claude && db && col);

/** cldPut: Adat mentése a fiókhoz, darabokban. */
async function cldPut(n, o) {
  if (!cldOn()) return false;
  const j = JSON.stringify(o),
    v = Date.now(),
    N = Math.ceil(j.length / 150000);
  for (let i = 0; i < N; i++) await db.doc(cldP(n) + '/c' + i).set({ i, N, v, j: j.slice(i * 150000, (i + 1) * 150000) });
  try {
    localStorage.setItem('axiom-felho-' + n, v);
  } catch (e) {}
  return true;
}

/** cldGet: A fiókhoz mentett újabb adat betöltése. */
async function cldGet(n) {
  if (!cldOn()) return null;
  const s = await db.collection(cldP(n)).get(),
    L = s.docs.map((d) => d.data()).filter((d) => d && typeof d.j == 'string');
  if (!L.length) return null;
  const v = Math.max(...L.map((d) => d.v)),
    P = L.filter((d) => d.v == v).sort((a, b) => a.i - b.i);
  if (P.length != P[0].N) return null;
  let old = 0;
  try {
    old = +localStorage.getItem('axiom-felho-' + n) || 0;
  } catch (e) {}
  if (v <= old) return null;
  const o = JSON.parse(P.map((d) => d.j).join(''));
  try {
    localStorage.setItem('axiom-felho-' + n, v);
  } catch (e) {}
  return o;
}

/** cldSync: A csomag és a tanult karakterek egyeztetése a fiókkal. */
async function cldSync() {
  if (!cldOn()) return;
  try {
    const x = await cldGet('csomag');
    if (x && Array.isArray(x.L || x.L2)) {
      PKL = lbOld(x.L || lbDec(x.L2), x.n);
      pkN = x.n || '';
      pkDo('readwrite', (s) => s.put({ PKL, PKW, pkN, pkOn }, 'csomag')).catch(() => {});
      if (!$('br').hidden) brShow();
    } else if (PKL.length && !localStorage.getItem('axiom-felho-csomag')) await cldPut('csomag', { L2: lbEnc(PKL), n: pkN });
  } catch (e) {}
  try {
    const x = await cldGet('otlet');
    if (Array.isArray(x)) {
      const s = new Set(x.map((y) => y.id));
      akI = [...x.filter((y) => y && Array.isArray(y.C) && y.id), ...akI.filter((y) => !s.has(y.id))].slice(0, 300);
      try {
        localStorage.setItem(AKK, JSON.stringify(akI));
      } catch (e) {}
      akView();
    } else if (akI.length && !localStorage.getItem('axiom-felho-otlet')) await cldPut('otlet', akI);
  } catch (e) {}
  try {
    const x = await cldGet('tanult');
    if (Array.isArray(x)) {
      for (const c of TNL) delete CHR[c.id];
      TNL = x.filter((c) => c && /^my_\w+$/.test(c.id));
      TNL.forEach((c) => (CHR[c.id] = c));
      const v = $('gch').value;
      try {
        localStorage.setItem(TNK, JSON.stringify(TNL));
      } catch (e) {}
      chList(CHR[v] ? v : '');
      chV();
    } else if (TNL.length && !localStorage.getItem('axiom-felho-tanult')) await cldPut('tanult', TNL);
  } catch (e) {}
}
/* ütőpárnák: teljes képernyős jam, dobbal, akkorddal vagy a skála hangjaival; alul az előadó effektek */
let jpM = 'drum',
  chM = false,
  jpR = false;
try {
  chM = localStorage.getItem('axiom-akkordujj') == '1';
} catch (e) {}
const JPD = [
  ['Lábdob', 0],
  ['Pergő', 1],
  ['Taps', 3],
  ['Cin', 2],
  ['Nyitott cin', 4],
  ['Halk pergő', 'g'],
  ['Pergés', 'r'],
  ['Cintányér', 'c'],
  ['Shaker', 'p0'],
  ['Csörgő', 'p1'],
  ['Konga', 'p2'],
  ['Mély konga', 'p3'],
  ['Kolomp', 'p4'],
  ['Tam', 'p5'],
  ['Basszus', 'b'],
  ['Robbanás', 'x'],
];
