$('undo').onclick = () => step(past, fut, 'Visszavonva');
$('redo').onclick = () => step(fut, past, 'Újra megcsinálva');
$('clear').onclick = () => {
  push();
  S.notes = [];
  draw();
};
$('lens').onclick = (e) => {
  const l = e.target.dataset.l;
  if (l) {
    S.len = +l;
    draw();
  }
};
$('ch').onchange = (e) => {
  push();
  S.chords[+e.target.id.slice(1)] = +e.target.value;
  draw();
};
$('prog').onchange = (e) => {
  const p = PR[e.target.value];
  if (p) {
    push();
    S.chords = S.chords.map((_, i) => p[i % 4]);
    draw();
  }
};
$('strict').onclick = () => {
  push();
  S.strict = !S.strict;
  draw();
};
$('key').onchange = (e) => {
  push();
  S.strict = true;
  S.key = +e.target.value;
  draw();
};
$('scale').onchange = (e) => {
  push();
  S.strict = true;
  chScale(e.target.value);
  draw();
};
/* alaphang és skála a felső sávban: a választás rögzül, az új dalok is ebben készülnek */
$('tkey').onchange = (e) => {
  S.strict = true;
  S.key = +e.target.value;
  keyM = {};
  draw();
  toast('Alaphang: ' + nm(S.key) + '. Az új dalok is ebben készülnek.');
};
$('tsc').onchange = (e) => {
  const v = e.target.value;
  if (v == '-') {
    S.strict = false;
    draw();
    toast('Feloldva: új dalnál az app választ skálát.');
    return;
  }
  S.strict = true;
  chScale(v);
  keyM = {};
  draw();
  toast('Skála: ' + SC[v][0] + '. Az új dalok is ebben készülnek.');
};

/** topSc: A felső sáv alaphang- és skálaválasztója. */
function topSc() {
  $('tkey').value = S.key;
  const f = $('tsc').lastElementChild;
  if (f) f.hidden = f.disabled = !S.strict;
  $('tsc').value = S.scale;
  for (const i of ['tkey', 'tsc']) $(i).classList.toggle('on', S.strict);
}
$('bars').onchange = (e) => {
  push();
  const was = S.bars;
  const n = +e.target.value,
    o = S.chords;
  S.chords = Array.from({ length: n }, (_, i) => o[i % o.length]);
  S.bars = n;
  draw();
  hint(
    n > was && S.notes.length
      ? 'Az új ütemek még üresek. Az „Új dallam” teljes hosszban ír újat, az „Üres ütemek kitöltése” a mostanit folytatja.'
      : '',
  );
};
$('inst').onchange = (e) => {
  const v = e.target.value,
    t = S.nt;
  if (t == 'mel') S.inst = v;
  else S.xi[t] = v;
  draw();
  peek(4);
};
$('mood').onchange = (e) => {
  S.mood = +e.target.value;
  draw();
};

/** setBpm: Tempó beállítása. */
const setBpm = (v) => {
  keyM = {};
  if (bus && bus.cov) bus.cut();
  S.bpm = Math.max(40, Math.min(240, Math.round(v)));
  $('bv').textContent = S.bpm;
  $('bpm').value = S.bpm;
  if (document.activeElement != $('nbpm')) $('nbpm').value = S.bpm;
  bus && (bus.set(), bus.sync());
};
$('bpm').oninput = (e) => setBpm(+e.target.value);
$('nbpm').oninput = (e) => {
  const v = +e.target.value;
  if (v >= 40 && v <= 240) setBpm(v);
};
$('nbpm').onfocus = (e) => e.target.select();
$('nbpm').onchange = (e) => {
  const v = +e.target.value;
  if (v) setBpm(v);
  e.target.value = S.bpm;
  keep();
};
$('nbpm').onkeydown = (e) => {
  if (e.key == 'Enter') e.target.blur();
};
$('bq').innerHTML = [120, 122, 123, 124, 126, 128, 130].map((b) => `<button data-bp="${b}">${b}</button>`).join('');
$('bq').onclick = (e) => {
  if (e.target.dataset.bp) {
    setBpm(+e.target.dataset.bp);
    draw();
  }
};
$('stb').onclick = () => {
  setBpm((ST[S.style] || ST.pop)[3]);
  draw();
};
let tp = [];
$('tap').onclick = () => {
  const n = performance.now();
  if (tp.length && n - tp[tp.length - 1] > 2000) tp = [];
  tp.push(n);
  tp = tp.slice(-6);
  if (tp.length > 2) {
    setBpm((6e4 * (tp.length - 1)) / (n - tp[0]));
    draw();
  }
};
$('bpm').onchange = draw;
$('loop').onclick = () => {
  S.loop = !S.loop;
  draw();
};
$('det').oninput = (e) => {
  const k = e.target.dataset.e;
  if (!k) return;
  S.ch[S.sel][k] = +e.target.value;
  $('x' + k).textContent = ev(k, +e.target.value);
  bus && bus.set();
};
$('det').onchange = (e) => {
  if (e.target.id == 'tname') {
    push();
    const x = S.xt.find((y) => y.id == S.sel);
    x.name = e.target.value.trim() || x.name;
    draw();
    return;
  }
  try {
    localStorage.setItem('dallam1', JSON.stringify(S));
  } catch (e) {}
};
$('det').onclick = (e) => {
  if (e.target.id == 'tdel' && sure(e.target)) {
    push();
    delTrack(S.sel);
    draw();
  }
  if (e.target.id == 'creset') {
    S.ch[S.sel] = clone(CH0[S.sel]);
    draw();
    bus && bus.set();
  }
};
for (const [k] of FX) {
  $(k).oninput = (e) => {
    keyM = {};
    if (/atk|gate|bri/.test(k)) touch('mel');
    S[k] = +e.target.value;
    $('o' + k).textContent = S[k];
    bus && bus.set();
  };
}
for (const k of FX.map((f) => f[0])) $(k).onchange = draw;
$('dr').onclick = (e) => {
  const { i, j } = e.target.dataset;
  if (j == null) return;
  push();
  const a = [...S.beat[i]];
  a[j] = i == 2 ? String((+a[j] + 1) % 5) : a[j] == '1' ? '2' : a[j] > '0' ? '0' : '1';
  S.beat[i] = a.join('');
  S.di = -1;
  S.drum = true;
  const sl = $('dr').scrollLeft;
  draw();
  $('dr').scrollLeft = sl;
  bus && bus.set();
  $('dr').querySelector(`[data-i="${i}"][data-j="${j}"]`).focus({ preventScroll: true });
};

/** useD: Az öt dobváltozat egyikének betöltése. */
const useD = (i) => {
  S.di = i;
  S.beat = [...S.dv[i].b];
  S.kit = S.dv[i].kit;
  S.drum = true;
  draw();
  on ? bus.set() : replay();
};
$('dv').onclick = (e) => {
  const i = e.target.dataset.v;
  if (i != null) {
    push();
    useD(+i);
  } else if (e.target.id == 'dnew') {
    push();
    S.dv = drums5();
    useD(0);
  }
};
$('kit').onchange = (e) => {
  push();
  S.kit = e.target.value;
  if (S.di >= 0) S.dv[S.di].kit = S.kit;
  draw();
};
$('dp').onchange = (e) => {
  const p = DP[e.target.value];
  if (p) {
    push();
    S.beat = [...p];
    S.di = -1;
    S.drum = true;
    draw();
    bus && bus.set();
  }
  e.target.value = '';
};
