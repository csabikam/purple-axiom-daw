/* felvétel: amit a zongorán játszol, nyolcadra igazítva a szerkesztett sáv rácsára kerül */
let rec = false,
  rn = null;
/** jm: Üzenet a jammelésnél. */
const jm = (t) => {
  $('kjm').textContent = t;
};

/** recSet: Felvétel be- és kikapcsolása. */
function recSet(z) {
  rec = z;
  recIn = false;
  $('rec').classList.toggle('on', z);
  $('rec').setAttribute('aria-pressed', z);
  if (!z) return jm('');
  push();
  if (location.hash == '#v-szinti' && MEL().includes(S.et)) setNT(S.et);
  S[S.nt] = true;
  S.tr = { ...S.tr, [S.nt]: true };
  if (!on || S.mode == 'song') {
    S.mode = 'part';
    draw();
    play();
  } else draw();
  jm('Felvétel megy, játssz a zongorán. Újabb koppintás leállítja, a visszanyíl törli az egészet.');
}
$('rec').onclick = () => recSet(!rec);

/** recNote: A zongorán játszott hang felvétele a rácsra. */
function recNote(m) {
  capLog(m);
  if (!rec || !on || S.mode == 'song' || !q.length) return;
  const n = S.bars * 8;
  let a = q[0];
  for (const y of q) if (y[1] <= ac.currentTime) a = y;
  const s = Math.round(a[0] + Math.max(0, (qTime() - a[1]) / st())) % n;
  let r = 0,
    d = 99;
  for (let i = 0; i < rows(); i++) {
    const z = Math.abs(midi(i) - m) + ((midi(i) - m) % 12 ? 0 : -30);
    if (z < d) {
      d = z;
      r = i;
    }
  }
  if ((midi(r) - m) % 12) {
    d = 99;
    for (let i = 0; i < rows(); i++) {
      const z = Math.abs(midi(i) - m);
      if (z < d) {
        d = z;
        r = i;
      }
    }
  }
  const o = S.notes.find((x) => x.s < s && s < x.s + x.l);
  if (o) o.l = s - o.s;
  S.notes = S.notes.filter((x) => x.s != s);
  const x = { s, r, l: 1 };
  if ((((s - pos) % n) + n) % n < 3) x.sk = 1;
  S.notes.push(x);
  rn = { x, t: ac.currentTime };
  draw();
}
addEventListener('pointerup', () => {
  if (rn) {
    rn.x.l = Math.max(1, Math.min(8, Math.round((ac.currentTime - rn.t) / st())));
    const x = rn.x;
    rn = null;
    if (S.notes.includes(x)) draw();
  }
});
$('kjam').onclick = () => {
  push();
  setNT('mel');
  S.solo = [];
  S.notes = [];
  for (const [t] of TR) S[t] = t == 'drum' || t == 'mel';
  S.tr = { ...S.tr, drum: true, mel: true };
  S.mode = 'part';
  S.loop = true;
  draw();
  if (on) bus.set();
  else play();
  jm('Szól a dob. Játssz a zongorán, és nyomd meg a Felv. gombot, ha meg akarod tartani. Az előző dallamot a visszanyíl hozza vissza.');
};
$('kall').onclick = () => {
  S.solo = [];
  for (const [t] of TR) S[t] = true;
  draw();
  bus && bus.set();
  if (!on) play();
  jm('');
};
$('pno').onpointerdown = (e) => {
  const n = e.target.dataset.n;
  if (n != null) {
    e.target.releasePointerCapture && e.target.hasPointerCapture(e.pointerId) && e.target.releasePointerCapture(e.pointerId);
    ln = n;
    hitK(+n);
  }
};
$('pno').onpointermove = (e) => {
  if (ln == null || !e.buttons) return;
  const x = document.elementFromPoint(e.clientX, e.clientY),
    n = x && x.closest('#pno') && x.dataset.n;
  if (n != null && n !== false && n !== ln) {
    ln = n;
    hitK(+n);
  }
};
addEventListener('pointerup', () => (ln = null));
$('pno').onclick = (e) => {
  if (e.detail == 0 && e.target.dataset.n) hitK(+e.target.dataset.n);
};
/* basszusgép felület */
$('bch').innerHTML = Object.entries(BC)
  .map(([k, v]) => `<button data-b="${k}">${v[0]}</button>`)
  .join('');
$('bpt').innerHTML = BP.map((n, i) => `<button data-p="${i}">${n}</button>`).join('');
$('bk').innerHTML =
  '<div class="ks">' +
  BKN.map(
    ([k, n, lo, hi]) =>
      `<label class="kn" data-k="${k}"><i></i>${n}<output id="bo_${k}"></output><input type="range" id="b_${k}" min="${lo}" max="${hi}" aria-label="${n}"></label>`,
  ).join('') +
  '</div>';
const BR = [
  ['4', 'Oktáv'],
  ['3', 'Szeptim'],
  ['2', 'Kvint'],
  ['1', 'Terc'],
  ['0', 'Alaphang'],
];
$('bk').insertAdjacentHTML(
  'beforebegin',
  '<p class="hlp">Vágás, Rezonancia, Burkoló: a hang nyílása. Lecsengés: milyen gyorsan hal el. Torzítás és Hajtogatás: karcosság. Csúszás: átmenet két hang között. Szub: mély alap.</p>',
);

/** basKnobs: A basszusgép tekerői. */
function basKnobs() {
  const P = S.bg.p;
  for (const [k, , lo, hi] of BKN) {
    $('b_' + k).value = P[k];
    $('b_' + k).parentNode.style.setProperty('--v', (P[k] - lo) / (hi - lo));
    $('bo_' + k).textContent = P[k];
  }
  const b = $('xy').querySelector('b');
  b.style.left = P.cut + '%';
  b.style.top = 100 - P.mov + '%';
}
