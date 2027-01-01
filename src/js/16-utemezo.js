/* ütemre igazítás: minden új hang a következő rácspontnál indul (alapból a következő ütésnél); aki épp csak lekéste, annak rögtön */
const QU = { off: 0, '1/16': 0.5, '1/8': 1, '1/4': 2, '1/1': 8 };
let jmp = null;

/** qTime: A következő igazított időpont, hogy az új hang ütemre lépjen be. */
function qTime() {
  const n = ac.currentTime + 0.012,
    u = QU[S.qz];
  if (!on || !u || !q.length) return n;
  let a = q[0];
  for (const y of q) if (y[1] <= ac.currentTime) a = y;
  const s = st(),
    G = a[0] + (ac.currentTime - a[1]) / s,
    late = (G % u) * s;
  if (late < 0.055 && late >= 0) return n;
  return Math.max(n, a[1] + ((Math.floor(G / u) + 1) * u - a[0]) * s);
}

/** jump: Ugrás egy másik pontra úgy, hogy ütemre váltson. */
const jump = (p) => {
  jmp = p;
};
/* egy klip egyetlen lépése: a minta a klip hosszán belül ismétlődik */

/** clipStep: Egy klip egy lépésének lejátszása, kész hurokból vagy élőben. */
function clipStep(c, B, k, G, t0) {
  const a = k.s * 8,
    z = a + k.l * 8;
  if (G < a || G >= z) return;
  const left = z - G;
  if (k.t == 'fx') {
    if (k.p == 'rise') rise(c, B, G - a, t0, k.l * 8);
    else if (G == a) {
      if (k.p != 'crash') sweep(c, B.T.drum, t0, 1.8, 7000, 900, 0.3, 0.001);
      crash(c, B.T.drum, t0, k.p == 'crash' ? 0.2 : 0.26);
    }
    return;
  }
  if (!B.T[k.t]) return;
  {
    const p = (G - a) / (k.l * 8);
    B.auto(
      k.t,
      k.au == 'open' ? 260 * 80 ** p : k.au == 'close' ? 18000 * (1 / 70) ** p : 20000,
      (k.au == 'in' ? 0.05 + 0.95 * p : k.au == 'out' ? 1 - 0.97 * p : 1) * (k.nv ? 1 : envAt(k.t, G / 8) ** 1.4),
      G == a || c != ac ? t0 : t0,
    );
  }
  {
    const v = vocOf(k.t);
    if (v) return vocStep(c, B, k, G, t0, v, left);
  }
  const bl = (G - a) >> 6,
    FB = left <= 8 ? FILB : FIL,
    fil = k.f && k.t == 'drum' && (G - a) % 64 >= 56 && k.l >= 8 ? FB[Math.floor(hsh(k.s * 3 + bl * 5 + (S.fs || 0)) * FB.length)] : null,
    T = k.t,
    loc = G - a + (k.o || 0) * 8;
  if (B.cov && T != 'fx') {
    if (G < (B.cov[T] || 0)) {
      if (T == 'drum')
        inPart(k.p, () => {
          for (let q = 0; q < 2; q++)
            if ((S.beat[0] || '')[(loc % 8) * 2 + q] == '1') if (hear('drum')) B.duck(q ? t0 + st() / 2 + sw(loc) / 2 : t0 + sw(loc));
        });
      return;
    }
    if (loc % 8 == 0 && !(k.f && (G - a) % 64 == 56) && !isLive(T)) {
      const L = loopOf(k);
      if (L) {
        B.slice(T, L.b, (loc % L.n) * st(), t0, 8 * st(), left <= 8);
        B.cov[T] = G + 8;
        if (T == 'drum')
          inPart(k.p, () => {
            for (let q = 0; q < 2; q++) if ((S.beat[0] || '')[q] == '1' && hear('drum')) B.duck(q ? t0 + st() / 2 + sw(0) / 2 : t0);
          });
        return;
      }
    }
  }
  inPart(k.p, () => voiceStep(c, B, T, loc % (layOf(T) ? layOf(T).L : S.bars * 8), t0, left, fil));
}
/* egy hangszer egyetlen lépésének megszólaltatása */
/* hangsúlyok: ütem eleje erős, a közbenső hangok halkabbak és tompábbak; az eltérés állandó, így lejátszáskor és letöltéskor ugyanaz */
let velB = 1;
/** hsh: Ismételhető álvéletlen szám: ugyanarra a bemenetre mindig ugyanaz. */
const hsh = (n) => {
    const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return x - Math.floor(x);
  },
  /** vel: Hangonkénti erősség, hogy ne legyen gépies. */
  vel = (T, i) => {
    const p = i % 8,
      arp = (S.xt.find((x) => x.id == T) || {}).role == 'arp',
      b = arp ? (p == 0 ? 1 : p == 4 ? 0.86 : p % 2 == 0 ? 0.66 : 0.52) : p == 0 ? 1 : p == 4 ? 0.93 : p % 2 == 0 ? 0.85 : 0.74;
    return Math.min(1, b + (hsh(i + T.length * 7 + T.charCodeAt(T.length - 1)) - 0.5) * 0.1);
  };
