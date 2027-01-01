/* szólamvezetés: minden akkord azt a fekvést kapja, amely a legkisebb lépésekkel érhető el az előzőből */
const VC = new Map();
/** voicL: Akkordfelrakás kis lépésekkel: a szólamok alig mozdulnak két akkord között. */
function voicL(b) {
  const K = JSON.stringify([S.chords, S.cx, S.key, S.scale, S.strict]);
  let A = VC.get(K);
  if (!A) {
    A = [];
    S.chords.forEach((d, i) => {
      const v = voic(d, cxo(i)),
        bs = v[0],
        P = [...new Set(v.slice(1).map((m) => m % 12))],
        pr = (i ? A[i - 1] : v).slice(1);
      let best = null,
        bc = 1e9;
      const go = (q, o) => {
        if (q == P.length) {
          const n = [...o].sort((x, y) => x - y),
            sp = n[n.length - 1] - n[0];
          if (sp > 16) return;
          let c = 0;
          for (const m of n) c += Math.min(...pr.map((p) => Math.abs(p - m)));
          for (const p of pr) c += 0.5 * Math.min(...n.map((m) => Math.abs(p - m)));
          c += 0.25 * Math.abs(n.reduce((x, y) => x + y, 0) / n.length - 60);
          if (n[1] - n[0] == 1) c += 5;
          if (c < bc) {
            bc = c;
            best = n;
          }
          return;
        }
        for (let m = 48 + P[q]; m <= 71; m += 12) if (m >= 50) go(q + 1, [...o, m]);
      };
      go(0, []);
      A.push(best ? [bs, ...best] : v);
    });
    if (VC.size > 60) VC.clear();
    VC.set(K, A);
  }
  return A[b % A.length];
}

/** voic: Egy akkord alap felrakása. */
const voic = (d, x) => {
  const c = cpc(d, x),
    p = c.length > 3 ? [c[0], ...c.slice(1)] : c;
  if (c.length > 3) return [36 + c[0], ...new Set(c.slice(1).map((x) => (x < 5 ? 60 + x : 48 + x)))].sort((a, b) => a - b);
  return [36 + p[0], ...new Set(p.map((x) => (x < 7 ? 60 + x - (x > 4 ? 12 : 0) : 48 + x)))];
};

/** st: Egy nyolcad hossza másodpercben. */
const st = () => 30 / S.bpm,
  /** bn: Az egyszerű basszussáv hangmagassága. */
  bn = (i) => {
    const d = S.chords[i >> 3],
      p = pcs(d),
      b = 36 + p[0],
      q = S.bq[i % 8];
    return q == '8' ? b + 12 : q == '5' ? b + ((p[2] - p[0] + 12) % 12) : q == '3' ? b + ((p[1] - p[0] + 12) % 12) : b;
  };

/** sw: A swing késleltetése az adott lépésre. */
const sw = (i) => (i % 2 ? (S.swing / 100) * st() * 0.33 : 0);
/* hangerő-görbe: [ütem, százalék] pontok, köztük egyenes vonal */

/** envAt: Burkológörbe értéke egy adott ütemnél. */
function envAt(t, b) {
  const E = S.env[t];
  if (!E || !E.length) return 1;
  let a = E[0];
  if (b <= a[0]) return a[1] / 100;
  for (const x of E) {
    if (b < x[0]) return (a[1] + ((x[1] - a[1]) * (b - a[0])) / (x[0] - a[0])) / 100;
    a = x;
  }
  return a[1] / 100;
}

/** menv: A dal hangerőgörbéinek érvényesítése lejátszás közben. */
const menv = (B, G, t, song) => B.main(song ? envAt('master', G / 8) ** 1.4 : 1, t);
