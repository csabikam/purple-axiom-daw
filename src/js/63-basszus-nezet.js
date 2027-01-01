/** basView: A basszus fül frissítése. */
function basView() {
  basKnobs();
  $('brate').value = S.bg.rate;
  $('bon').textContent = S.bg.on ? 'Bekapcsolva' : 'Bekapcsolás';
  $('bon').classList.toggle('on', S.bg.on);
  $('bon').setAttribute('aria-pressed', S.bg.on);
  document.querySelectorAll('#bch button').forEach((b) => {
    const z = b.dataset.b == S.bg.ch;
    b.classList.toggle('on', z);
    b.setAttribute('aria-pressed', z);
  });
  document.querySelectorAll('#bpt button').forEach((b) => b.classList.toggle('on', b.dataset.p == S.bs.k));
  const x = $('bsq').scrollLeft,
    row = (n, cl, f) => [
      n,
      cl,
      (j) => {
        const [z, a] = f(j);
        return `<button ${a} data-j="${j}" class="${z ? 'on ' : ''}${j % 4 ? '' : 'b'}" aria-pressed="${z}" aria-label="${n}, ${j + 1}. lépés"></button>`;
      },
    ];
  $('bsq').innerHTML = blk([
    ...BR.map(([v, n]) => row(n, '', (j) => [S.bs.n[j] == v, `data-r="${v}"`])),
    row('Hangsúly', 'fl', (j) => [S.bs.a[j] == '1', 'data-r="a"']),
    row('Csúszás', 'fl', (j) => [S.bs.g[j] == '1', 'data-r="g"']),
  ]);
  $('bsq').scrollLeft = x;
}

/** bdemo: Próbahang a basszushoz. */
const bdemo = () => {
  if (on) return;
  audio();
  pv = pv || mkbus(ac, true);
  pv.set();
  pv.T.bass && bvoice(ac, pv.T.bass, { m: bnote(0, '0'), pr: null, e: 4, acc: true }, ac.currentTime + 0.02);
};

/** bon: A basszusgép bekapcsolása. */
const bon = () => {
    S.bg.on = true;
    S.bass = true;
  },
  /** bgo: Újrarajzolás és megszólaltatás basszusváltás után. */
  bgo = () => {
    draw();
    if (on) bus.set();
    else replay();
  };
$('bon').onclick = () => {
  S.bg.on = !S.bg.on;
  if (S.bg.on) S.bass = true;
  draw();
  bus && bus.set();
};
$('bch').onclick = (e) => {
  const k = e.target.dataset.b;
  if (k) {
    bon();
    S.bg.ch = k;
    S.bg.p = { ...BC[k][1] };
    if (k == 'growl' || k == 'fold') S.bg.rate = '1/8';
    draw();
    bus && bus.set();
    bdemo();
  }
};
$('bpt').onclick = (e) => {
  const k = e.target.dataset.p;
  if (k != null) {
    push();
    bon();
    S.bs = bpat(+k);
    bgo();
  }
};
$('bwow').onclick = () => {
  push();
  bon();
  const k = pick(Object.keys(BC)),
    p = { ...BC[k][1] },
    j = (x, a, lo = 0, hi = 100) => (p[x] = Math.max(lo, Math.min(hi, p[x] + rnd(2 * a + 1) - a)));
  j('cut', 18, 18);
  j('res', 22, 0, 90);
  j('env', 25);
  j('dec', 25);
  j('drv', 25, 0, 85);
  j('mov', 35);
  j('gl', 30);
  if (rnd(3) == 0) p.fold = rnd(70);
  S.bg = { on: true, ch: k, p, rate: pick(['1/2', '1/4', '1/8', '1/8', '1/8T', '1/16']) };
  S.bs = bpat(rnd(6));
  bgo();
};
$('brate').onchange = (e) => {
  S.bg.rate = e.target.value;
  draw();
  bdemo();
};
$('bsq').onclick = (e) => {
  const { r: q, j } = e.target.dataset;
  if (j == null) return;
  push();
  bon();
  const f = q == 'a' || q == 'g' ? q : 'n',
    a = [...S.bs[f]];
  a[j] = f == 'n' ? (a[j] == q ? '.' : q) : a[j] == '1' ? '0' : '1';
  S.bs[f] = a.join('');
  S.bs.k = -1;
  draw();
  bus && bus.set();
  $('bsq').querySelector(`[data-r="${q}"][data-j="${j}"]`).focus({ preventScroll: true });
};

/** setB: Basszustekerő értékének beállítása. */
const setB = (k, v) => {
  touch('bass');
  keyM = {};
  const [, , lo, hi] = BKN.find((x) => x[0] == k);
  S.bg.p[k] = Math.max(lo, Math.min(hi, Math.round(v)));
  basKnobs();
};
{
  let b = null;
  const E = $('bk');
  E.onpointerdown = (e) => {
    const l = e.target.closest('.kn');
    if (l) {
      b = { k: l.dataset.k, y: e.clientY, v: S.bg.p[l.dataset.k] };
      l.setPointerCapture(e.pointerId);
    }
  };
  E.onpointermove = (e) => {
    if (b) {
      const [, , lo, hi] = BKN.find((x) => x[0] == b.k);
      setB(b.k, b.v + ((b.y - e.clientY) / 150) * (hi - lo));
    }
  };
  E.onpointerup = E.onpointercancel = () => {
    if (b) {
      if (b.v != S.bg.p[b.k]) {
        keep();
        bdemo();
      }
      b = null;
    }
  };
  E.oninput = (e) => {
    const l = e.target.closest('.kn');
    if (l) {
      setB(l.dataset.k, +e.target.value);
      keep();
    }
  };
  E.ondblclick = (e) => {
    const l = e.target.closest('.kn');
    if (l) {
      setB(l.dataset.k, BC[S.bg.ch][1][l.dataset.k]);
      keep();
    }
  };
  let dn = false;
  const X = $('xy'),
    /** mv: Húzás követése ujjal vagy egérrel. */
    mv = (e) => {
      const q = X.getBoundingClientRect();
      setB('cut', ((e.clientX - q.left) / q.width) * 100);
      setB('mov', 100 - ((e.clientY - q.top) / q.height) * 100);
    };
  X.onpointerdown = (e) => {
    dn = true;
    X.setPointerCapture(e.pointerId);
    if (!S.bg.on) {
      bon();
      draw();
      bus && bus.set();
    }
    mv(e);
  };
  X.onpointermove = (e) => dn && mv(e);
  X.onpointerup = X.onpointercancel = () => {
    if (dn) {
      dn = false;
      keep();
      bdemo();
    }
  };
}
