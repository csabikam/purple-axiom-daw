/** makeBars: Dallamot ír a megadott ütemekbe, visszatérő ritmussal és lezárással. */
function makeBars(list) {
  const zf = (ST[S.style] || ST.prog)[15];
  if (zf && zf.form) return genMel(zf.form).filter((x) => list.includes(x.s >> 3));
  const Z = ST[S.style] || ST.pop,
    [, , , , , , ry, stp, arp, rest] = Z,
    h = Math.ceil(ry.length / 2),
    pool = S.mood == 0 ? ry.slice(0, h) : S.mood == 2 ? ry.slice(-h) : ry;
  const rp = () => [...pick(pool)].map(Number),
    top = rows() - 1,
    lim = (r) => (r < 0 ? -r : r > top ? 2 * top - r : r);
  const out = {},
    A = rp();
  let B = rp(),
    c = snap(Math.floor(rows() * (Z[14] ? 0.6 : 0.35)) + rnd(3), list[0]),
    dir = 1;
  const next = (r, b) => {
    for (let i = r + dir; ; i += dir) {
      if (i < 0 || i > top) {
        dir = -dir;
        return snap(cl(r + dir * 2), b);
      }
      if (fits(i, b)) return i;
    }
  };
  for (const b of list) {
    const ph = b >> 2,
      k = b % 4,
      last = b == S.bars - 1;
    if (ph && k == 0 && ph % 4 == 2) {
      A.splice(0, 99, ...rp());
      B = rp();
    }
    if (ph && ph % 4 != 2 && k < 3 && !last) {
      const o = out[b - 4 * (ph % 4 == 1 ? 1 : ph % 4 == 3 ? 3 : 4)];
      if (o && o.length) {
        const q = o[0].s >> 3;
        out[b] = o.map((x) => ({ ...x, s: x.s + (b - q) * 8, r: x.s % 8 == 0 && !Z[14] ? snap(x.r, b) : x.r }));
        c = out[b][out[b].length - 1].r;
        continue;
      }
    }
    const rf = Z[15] && Z[15].riff,
      src = rf ? (k == 0 || (k == 3 && rnd(2)) ? -1 : b - k) : Z[14] ? (k > 1 ? b - 2 : -1) : k == 2 ? b - 2 : -1,
      R =
        k == 3
          ? pick([
              [2, 2, 4],
              [4, 4],
              [2, 1, 1, 4],
              [1, 1, 2, 4],
            ])
          : k == 1
            ? B
            : A;
    let s = b * 8,
      ns = [];
    if (out[src] && out[src].length) {
      const o = out[src],
        sh = rf ? 0 : Z[14] ? -Math.round(sc().length * 0.6) : snap(cl(o[0].r + pick([-1, 1, 2])), b) - o[0].r;
      ns = o.map((x) => {
        const r = cl(lim(x.r + sh));
        return { s: x.s + (b - src) * 8, r: x.s % (rf ? 4 : 8) == 0 && !Z[14] ? snap(r, b) : r, l: x.l };
      });
    } else
      for (const l of R) {
        if (Math.random() < arp) c = next(c, b);
        else if (s % 4 == 0) c = snap(cl(lim(c + pick([-2, -1, 1, 2, 3]))), b);
        else c = cl(lim(c + pick(stp)));
        if (s % 8 == 0 || Math.random() >= rest) ns.push({ s, r: c, l });
        s += l;
      }
    if (last) {
      const e = ns[ns.length - 1],
        n = sc().length;
      e.r = [0, n, 2 * n].reduce((a, x) => (Math.abs(x - e.r) < Math.abs(a - e.r) ? x : a));
      if (ns.length > 1) {
        const p = ns[ns.length - 2];
        if (Math.abs(p.r - e.r) > 3) p.r = cl(e.r + pick([1, 2]));
      }
    }
    c = ns[ns.length - 1].r;
    out[b] = ns;
  }
  return Object.values(out).flat();
}

/** tips: Tanácsok a mostani dallamhoz. */
function tips() {
  const N = S.notes,
    T = [];
  if (!N.length) return [[0, 'Üres a rács. Nyomd meg az „Új dallam” gombot, vagy tegyél le egy hangot.']];
  const strong = N.filter((x) => x.s % 4 == 0),
    good = strong.filter((x) => fits(x.r, x.s >> 3)).length;
  T.push(
    strong.length && good / strong.length >= 0.7
      ? [1, 'A hangsúlyos hangok illenek az akkordokhoz.']
      : [0, 'Az ütemek elejére és közepére tegyél színezett sorba eső hangot, attól összeáll az akkorddal.'],
  );
  let j = N.findIndex((x, i) => i && Math.abs(midi(x.r) - midi(N[i - 1].r)) > 9);
  T.push(
    j < 0
      ? [1, 'Énekelhető: nincsenek túl nagy ugrások.']
      : [0, `Nagy ugrás van a(z) ${(N[j].s >> 3) + 1}. ütemben. Tegyél közé egy átvezető hangot, vagy hozd közelebb.`],
  );
  T.push(
    N[N.length - 1].r % sc().length == 0
      ? [1, 'Az alaphangon zár, ezért befejezettnek hat.']
      : [0, `Ha lezárt véget szeretnél, az utolsó hang legyen ${nm(S.key)}. Így nyitva marad, ami ismétléshez jó.`],
  );
  const rh = [];
  for (let b = 0; b < S.bars; b++)
    rh.push(
      N.filter((x) => x.s >> 3 == b)
        .map((x) => x.s % 8)
        .join(),
    );
  const f = rh.filter((x) => x);
  T.push(
    new Set(f).size < f.length
      ? [1, 'Visszatérő ritmus van benne, ettől megjegyezhető.']
      : [0, 'Ismételd meg egy ütem ritmusát máshol is, attól lesz fülbemászó.'],
  );
  if (rh.includes(''))
    T.push([
      0,
      `Üres ütem: ${rh
        .map((x, i) => (x ? 0 : i + 1))
        .filter(Boolean)
        .join(', ')}. Az „Üres ütemek kitöltése” befejezi helyetted.`,
    ]);
  return T;
}
