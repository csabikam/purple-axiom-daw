/* MIDI-fájl beolvasása: sávonként a hangok negyedben mérve */

/** midiRead: MIDI-fájl beolvasása. */
function midiRead(buf) {
  const D = new DataView(buf),
    tx = (p, n) => String.fromCharCode(...new Uint8Array(buf, p, n));
  if (buf.byteLength < 22 || tx(0, 4) != 'MThd') throw Error('nem MIDI');
  const tpb = D.getUint16(12);
  if (tpb & 0x8000 || !tpb) throw Error('SMPTE');
  let p = 8 + D.getUint32(4);
  const T = [];
  while (p + 8 <= buf.byteLength) {
    const id = tx(p, 4),
      e = Math.min(buf.byteLength, p + 8 + D.getUint32(p + 4));
    p += 8;
    if (id != 'MTrk') {
      p = e;
      continue;
    }
    let t = 0,
      rs = 0;
    const o = {},
      N = [];
    let name = '';
    const vl = () => {
      let v = 0,
        b,
        q = 0;
      do {
        b = D.getUint8(p++);
        v = (v << 7) | (b & 127);
      } while (b & 128 && ++q < 4);
      return v;
    };
    while (p < e) {
      t += vl();
      let s = D.getUint8(p);
      if (s & 128) {
        p++;
        if (s < 240) rs = s;
      } else s = rs;
      if (s == 255) {
        const ty = D.getUint8(p++),
          n = vl();
        if (ty == 3 && !name) name = tx(p, Math.min(n, 80));
        p += n;
        if (ty == 47) break;
      } else if (s == 240 || s == 247) p += vl();
      else if (s > 127) {
        const h = s & 240,
          a = D.getUint8(p++),
          v = h == 192 || h == 208 ? 0 : D.getUint8(p++),
          k = (s & 15) + '.' + a;
        if (h == 144 && v) {
          if (o[k]) o[k].l = (t - o[k].t) / tpb;
          const x = { t, m: a, v, c: s & 15 };
          o[k] = x;
          N.push(x);
        } else if ((h == 128 || h == 144) && o[k]) {
          o[k].l = (t - o[k].t) / tpb;
          delete o[k];
        }
      } else throw Error('hibás');
    }
    p = e;
    if (N.length) T.push({ name, N: N.map((x) => ({ t: x.t / tpb, m: x.m, v: x.v, c: x.c, l: x.l || 0.25 })) });
  }
  return T;
}
/* a sáv vagy a fájl nevéből kitalálja, mi szól benne; szám: a dobrács sora */

/** midiKind: Kitalálja, hogy egy MIDI-sáv dob, basszus, akkord vagy dallam. */
function midiKind(s, N) {
  s = s.toLowerCase();
  if (/808|bass|basszus/.test(s)) return 'bass';
  if (/kick|lábdob/.test(s)) return 0;
  if (/open/.test(s) && /hat|hh/.test(s)) return 4;
  if (/snare|pergő/.test(s)) return 1;
  if (/sheker|shaker/.test(s)) return 2;
  if (/conga|agogo|bongo|cowbell/.test(s)) return 3;
  if (/clap|taps|accent|(^|[^a-z])(rim|perc)/.test(s)) return 3;
  if (/hi.?t?.?hat|roll|(^|[^a-z])(hh|hat)([^a-z]|$)/.test(s)) return 2;
  if (/chord|akkord|pad/.test(s)) return 'acc';
  if (/melo|lead|dallam/.test(s)) return 'mel';
  if (N.every((x) => x.c == 9)) return 'gm';
  if (new Set(N.map((x) => x.m)).size == 1 && N.length > 2) return 3;
  const P = new Map();
  N.forEach((x) => {
    const k = Math.round(x.t * 8);
    P.set(k, (P.get(k) || 0) + 1);
  });
  if (N.length / P.size > 1.8) return 'acc';
  return N.reduce((a, x) => a + x.m, 0) / N.length < 46 ? 'bass' : 'mel';
}
const GMR = { 35: 0, 36: 0, 38: 1, 40: 1, 37: 3, 39: 3, 42: 2, 44: 2, 46: 4, 49: 4, 51: 2, 55: 4, 57: 4 };
let mLast = null,
  mBar = 0;
/* dobsor egy ütemből: erősség, halk ütés és pörgés is átjön */

/** midiRow: Egy MIDI-ütem átírása a dobrács egy sorába. */
function midiRow(N, bar, row) {
  const M = Math.max(...N.map((x) => x.v)),
    c = Array.from({ length: 16 }, () => []);
  N.forEach((x) => {
    const z = (x.t - bar * 4) * 4;
    if (z > -0.5 && z < 15.5) c[Math.round(z)].push(x.v);
  });
  return c
    .map((a) =>
      !a.length
        ? '0'
        : row == 2 && a.length > 1
          ? a.length > 2
            ? '4'
            : '3'
          : (Math.max(...a) < M * 0.55 && row != 0) || (Math.max(...a) < 52 && row == 0)
            ? '2'
            : '1',
    )
    .join('');
}
/* ismert hangnemű minta eltolása: az alaphangok egyeznek, dúr és moll között a párhuzamos hangnem számít */
let mTon = null;
/** lbShift: A minta eltolása a dal hangnemébe. */
const lbShift = (x, N) => {
  mTon = x.ky != null ? x : null;
  try {
    return midiShift(N, x.n);
  } finally {
    mTon = null;
  }
};
/* a hangnemhez igazítás: azt az eltolást keresi, amellyel a legtöbb hang a dal skálájába esik */
let mKey = null;
/** midiShift: Mennyivel kell eltolni a MIDI-hangokat, hogy a dal hangnemébe essenek. */
function midiShift(N, name) {
  if (mKey != null) {
    const M = sc().includes(4) && !sc().includes(3),
      k = (((S.key + (M ? 9 : 0) - mKey) % 12) + 12) % 12;
    return k > 6 ? k - 12 : k;
  }
  const W = Array(12).fill(0);
  N.forEach((x) => (W[x.m % 12] += Math.min(2, x.l) + 0.2));
  const m = /(?:^|[ _-])([A-G])([#b]?)(m?)(?=[ _-]\d{2,3})/.exec(name || '');
  let g = null;
  if (m) g = ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] == '#' ? 1 : m[2] == 'b' ? -1 : 0) + 12) % 12;
  let b = 0,
    bs = -1;
  for (let k = 0; k < 12; k++) {
    let v = 0;
    W.forEach((w, i) => {
      if (inS((i + k) % 12)) v += w;
    });
    if (mTon) {
      const M = sc().includes(4) && !sc().includes(3);
      g = (mTon.ky + (mTon.mi && M ? 3 : !mTon.mi && !M ? 9 : 0)) % 12;
    }
    if (g != null && (g + k) % 12 == S.key) v += W.reduce((a, x) => a + x, 0) * 0.35;
    v -= Math.min(k, 12 - k) * 0.001;
    if (v > bs) {
      bs = v;
      b = k;
    }
  }
  return b > 6 ? b - 12 : b;
}

/** midiPut: A MIDI-hangok beírása a dalba. */
function midiPut(T, file, to) {
  const done = [],
    bars = (N) => Math.max(1, Math.ceil((Math.max(...N.map((x) => x.t)) + 0.01) / 4)),
    L = T.map((t) => ({
      k: to && T.length == 1 ? to : midiKind(T.length > 1 && t.name ? t.name : file + ' ' + (T.length > 1 ? t.name : ''), t.N),
      N: t.N,
    }));
  let D = L.filter((x) => typeof x.k == 'number' || x.k == 'gm' || x.k == 'drum');
  if (to && T.length > 1) {
    D = to == 'drum' ? D : [];
    const X = L.filter((x) => x.k == to);
    if (to != 'drum' && !X.length) L.splice(0, 99, { k: to, N: T.reduce((a, t) => (t.N.length > a.length ? t.N : a), []) });
    else if (to != 'drum') L.splice(0, 99, ...X);
  }
  if (D.length) {
    const rows = {};
    for (const x of D)
      for (const n of x.N) {
        const r = typeof x.k == 'number' ? x.k : x.N.every((y) => y.c == 9) || new Set(x.N.map((y) => y.m)).size > 1 ? GMR[n.m] : 0;
        if (r != null) (rows[r] = rows[r] || []).push(n);
      }
    const all = Object.values(rows).flat();
    if (all.length) {
      const nb = bars(all),
        b = mBar % nb;
      eachP((d) => {
        if (!/1/.test((d.beat || []).slice(0, 2).join('')) && d != PD(S.pid)) return;
        d.beat = [...d.beat];
        for (const r in rows) d.beat[r] = midiRow(rows[r], b, +r);
      });
      S.di = -1;
      S.drum = true;
      done.push(['dob', nb]);
    }
  }
  const mus = L.filter((x) => ['mel', 'acc', 'bass'].includes(x.k)),
    A = mus.find((x) => x.k == 'acc'),
    B = mus.find((x) => x.k == 'bass'),
    M = mus.find((x) => x.k == 'mel'),
    P = [A, M, B].filter(Boolean);
  if (P.length) {
    const sh = midiShift(
      P.flatMap((x) => x.N),
      file,
    );
    if (A) {
      const nb = Math.min(8, bars(A.N)),
        C = [];
      for (let b = 0; b < nb; b++) {
        const W = Array(12).fill(0);
        let low = null;
        A.N.forEach((x) => {
          const a = Math.max(x.t, b * 4),
            z = Math.min(x.t + x.l, b * 4 + 4);
          if (z - a > 0.05) {
            W[(x.m + sh + 120) % 12] += z - a;
            if (!low || x.m < low.m) low = x;
          }
        });
        if (!low) {
          C.push(C[b - 1] || 0);
          continue;
        }
        let best = 0,
          bs = -1;
        for (let d = 0; d < 7; d++) {
          const p = raw(d),
            v = p.reduce((s, q) => s + W[q], 0) + (p[0] == (low.m + sh + 120) % 12 ? 1.5 : 0);
          if (v > bs) {
            bs = v;
            best = d;
          }
        }
        C.push(best);
      }
      const n = nb == 3 ? 4 : nb < 8 && nb > 4 ? 4 : nb;
      eachP((d) => {
        d.chords = Array.from({ length: d.bars }, (_, i) => C[i % n]);
        d.cx = [];
      });
      slowCh();
      if (!M)
        eachP((d) => {
          const o = S;
          S = { ...S, ...d };
          const f = (a) =>
            a.forEach((x) => {
              if (x.s % 8 == 0 && x.s < S.bars * 8) x.r = snap(x.r, x.s >> 3);
            });
          f(d.notes);
          Object.values(d.xn || {}).forEach(f);
          S = o;
        });
      done.push(['akkordok', 0]);
    }
    if (M) {
      const nb = bars(M.N),
        n = Math.min(8, nb <= 1 ? 1 : nb <= 2 ? 2 : nb <= 4 ? 4 : 8),
        Q = new Map();
      M.N.forEach((x) => {
        const s = Math.round(x.t * 2);
        if (s < n * 8 && (!Q.has(s) || Q.get(s).m < x.m)) Q.set(s, x);
      });
      const O = S.oct;
      S.oct = 0;
      const ms = [...Q.values()].map((x) => x.m).sort((a, b) => a - b),
        md = ms[ms.length >> 1] + sh,
        mid = midi(rows() >> 1),
        o12 = Math.round((mid - md) / 12) * 12,
        near = (m) => {
          let b = 0,
            d = 99;
          for (let i = 0; i < rows(); i++) {
            const e = Math.abs(midi(i) - m);
            if (e < d) {
              d = e;
              b = i;
            }
          }
          return b;
        };
      let R = [...Q].sort((a, b) => a[0] - b[0]).map(([s, x]) => ({ s, r: near(x.m + sh + o12), l: Math.max(1, Math.round(x.l * 2)) }));
      S.oct = O;
      R.forEach((x, i) => (x.l = Math.min(x.l, (R[i + 1] ? R[i + 1].s : n * 8) - x.s)));
      R = R.filter((x) => x.l > 0);
      for (const p of S.parts) if (!p.slow) setN(p.id, 'mel', tile(R, n, PD(p.id).bars));
      slowSet('mel');
      if (typeof answer == 'function' && S.fo) answer();
      S.mel = true;
      done.push(['dallam', 0]);
    }
    if (B) {
      const nb = bars(B.N),
        b = mBar % nb,
        n = Array(16).fill('.'),
        g = Array(16).fill('0'),
        X = B.N.map((x) => ({ z: Math.round((x.t - b * 4) * 4), m: x.m, l: x.l }))
          .filter((x) => x.z >= 0 && x.z < 16)
          .sort((a, b) => a.z - b.z);
      if (X.length) {
        const lo = X[0].m;
        X.forEach((x, i) => {
          const d = x.m - lo;
          n[x.z] =
            d >= 12
              ? '4'
              : [
                  [0, '0'],
                  [3, '1'],
                  [4, '1'],
                  [7, '2'],
                  [10, '3'],
                  [11, '3'],
                  [12, '0'],
                ].reduce((a, q) => (Math.abs(q[0] - (((d % 12) + 12) % 12)) < Math.abs(a[0] - (((d % 12) + 12) % 12)) ? q : a))[1];
          const p = X[i - 1];
          if (p && p.z + p.l * 4 > x.z + 0.3) g[x.z] = '1';
        });
        eachP((d) => (d.bs = { n: n.join(''), a: '0'.repeat(16), g: g.join(''), k: -1 }));
        S.bg = { ...S.bg, on: true };
        S.bass = true;
        S.ubass = false;
        done.push(['basszus', nb]);
      }
    }
  }
  return done;
}

/** midiGo: A betöltött MIDI alkalmazása és lejátszása. */
function midiGo() {
  const d = midiPut(mLast.T, mLast.name, $('mto').value),
    nb = Math.max(0, ...d.map((x) => x[1]));
  if (!d.length) {
    $('mmsg').textContent = 'Ebben a fájlban nem találtam használható hangokat.';
    return;
  }
  keyM = {};
  if (bus && bus.cov) bus.cut();
  $('mnext').hidden = nb < 2;
  draw();
  $('mmsg').textContent =
    'Betöltve ide: ' +
    d.map((x) => x[0]).join(', ') +
    (nb > 1 ? `. Dobnál és basszusnál egy ütem fér a rácsra, most ez szól: ${(mBar % nb) + 1}/${nb}.` : '.') +
    ' A Vissza gomb visszahozza az előzőt.';
  if (!on) play(S.mode == 'song' ? (S.sec && (S.sec.find((x) => /^(Drop|Refrén|Téma)/.test(x.n)) || S.sec[0]).s) || 0 : 0);
}
$('mfile').onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  $('mnext').hidden = true;
  if (f.size > 3e6) return ($('mmsg').textContent = 'Ez a fájl túl nagy egy MIDI-hez.');
  try {
    const T = midiRead(await f.arrayBuffer());
    if (!T.length) throw 0;
    mLast = { T, name: f.name.replace(/\.midi?$/i, '') };
    mBar = 0;
    midiGo();
  } catch (x) {
    $('mmsg').textContent = 'Ezt a fájlt nem tudtam beolvasni. Biztosan .mid fájl?';
  }
};
$('mto').onchange = () => {
  if (mLast) {
    mBar = 0;
    midiGo();
  }
};
$('mnext').onclick = () => {
  mBar++;
  midiGo();
};

/** midiBytes: MIDI-fájl készítése, dobokkal együtt. */
function midiBytes() {
  const vl = (n) => {
      const a = [n & 127];
      while ((n >>= 7)) a.unshift((n & 127) | 128);
      return a;
    },
    u4 = (n) => [n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255],
    E = [];
  const note = (ch, m, v, a, b) => E.push([Math.round(a * 240), 1, 144 + ch, m, v], [Math.round(b * 240) - 1, 0, 128 + ch, m, 0]);
  for (const k of plOf(dlB())) {
    if (k.t == 'fx' || !hear(k.t) || (dlS() && dlS() != k.t)) continue;
    const a = k.s * 8,
      n = k.l * 8,
      mt = MEL().indexOf(k.t);
    inPart(k.p, () => {
      for (let g = 0; g < n; g++) {
        const i = (g + (k.o || 0) * 8) % (S.bars * 8),
          G = a + g,
          left = n - g;
        if (layOf(k.t)) {
          const x = layOf(k.t),
            sh = ((((S.key - x.k0) % 12) + 18) % 12) - 6,
            w = (g + (k.o || 0) * 8) % x.L;
          for (const e of x.E)
            if (e[0] >= w && e[0] < w + 1) {
              const s = G + e[0] - w,
                y = e[1],
                nt = (c, m, v, l) => note(c, m, v, s, s + Math.max(0.4, Math.min(l, left)));
              if (y == 'n') nt(0, e[2] + sh, 95, e[3] || 1);
              else if (y == 'a') chNotes(e[2], e[3]).forEach((m) => nt(1, m, 60, 2));
              else if (y == 'b') nt(1, 36 + (S.key % 12), 90, 1);
              else
                nt(9, y == 'd' ? [36, 38, 42, 39, 46][e[2]] : y == 'p' ? [70, 54, 63, 64, 56, 45][e[2]] : y == 'r' ? 38 : 49, 100, 0.4);
            }
        } else if (isPc(k.t)) {
          for (let q = 0; q < 2; q++)
            (S.pb || []).forEach((b, j) => {
              const bv = b[(i % 8) * 2 + q];
              if (bv > '0') note(9, [70, 54, 63, 64, 56, 45][j], bv == '2' ? 50 : 100, G + q / 2, G + q / 2 + 0.4);
            });
        } else if (k.t == 'drum') {
          for (let q = 0; q < 2; q++)
            S.beat.forEach((b, j) => {
              const bv = b[(i % 8) * 2 + q];
              if (bv > '0')
                note(
                  9,
                  [36, 38, 42, 39, 46][j],
                  bv == '2' ? 34 : [118, 100, j == 2 && q ? 62 : 84, 104, 90][j],
                  G + q / 2,
                  G + q / 2 + (bv > '2' ? (0.5 / (bv - 1)) * 0.9 : 0.4),
                );
              if (bv > '2')
                for (let u = 1; u < bv - 1; u++)
                  note(9, 42, 80, G + q / 2 + (u * 0.5) / (bv - 1), G + q / 2 + ((u + 0.9) * 0.5) / (bv - 1));
            });
        } else if (mt >= 0)
          notesOf(k.t)
            .filter((x) => x.s == i)
            .forEach((x) =>
              note(
                mt ? mt + 1 + (mt + 1 > 8 ? 1 : 0) : 0,
                midT(x.r, k.t),
                Math.round(112 * (x.v || vel(k.t, i))),
                G,
                G + Math.min(x.l, S.bars * 8 - i, left),
              ),
            );
        else if (k.t == 'acc') {
          const al = +S.ap[i % 8];
          if (al)
            voicL(i >> 3)
              .slice(1)
              .forEach((m) => note(1, m, 55, G, G + Math.min(al, left)));
        } else if (S.bg.on)
          for (let q = 0; q < 2; q++) {
            const y = bstep(i * 2 + q);
            if (y) note(1, y.m, y.acc ? 110 : 80, G + q / 2, G + q / 2 + Math.min(y.e, left * 2 - q) / 2);
          }
        else if (+S.bp[i % 8]) note(1, bn(i), 75, G, G + Math.min(+S.bp[i % 8], left));
      }
    });
  }
  E.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const us = Math.round(6e7 / S.bpm),
    T = [0, 255, 81, 3, us >> 16, (us >> 8) & 255, us & 255];
  let p = 0;
  for (const e of E) {
    T.push(...vl(e[0] - p), e[2], e[3], e[4]);
    p = e[0];
  }
  T.push(0, 255, 47, 0);
  return new Uint8Array([77, 84, 104, 100, 0, 0, 0, 6, 0, 0, 0, 1, 1, 224, 77, 84, 114, 107, ...u4(T.length), ...T]);
}
$('mid').onclick = () => save('Purple Axiom MIDI.zip', zip('Purple Axiom.mid', midiBytes()));

$('scale').innerHTML = Object.entries(SC)
  .map(([k, v]) => `<option value="${k}">${v[0]}</option>`)
  .join('');
$('key').innerHTML = ['C', 'C# / Desz', 'D', 'D# / Esz', 'E', 'F', 'F# / Gesz', 'G', 'G# / Asz', 'A', 'B (A#)', 'H']
  .map((x, i) => `<option value="${i}">${x}</option>`)
  .join('');
$('tkey').innerHTML = Array.from({ length: 12 }, (_, i) => `<option value="${i}">${nm(i)}</option>`).join('');
$('tsc').innerHTML = $('scale').innerHTML + '<option value="-">Rögzítés feloldása</option>';

/** valid: Ellenőrzi, hogy egy mentett dal használható-e. */
const valid = (o) => o && SC[o.scale] && Array.isArray(o.notes) && Array.isArray(o.chords) && o.chords.length == o.bars;

/** start: Induláskor betölti a legutóbbi dalt, vagy újat készít. */
function start(d) {
  let o = d && d.S;
  if (!valid(o))
    try {
      o = JSON.parse(localStorage.getItem('dallam1'));
    } catch (e) {}
  if (!valid(o)) {
    S.xn = {};
    S.scale = 'minor';
    genSong();
  } else {
    S = { ...JSON.parse(DEF), sc: 0, ...o };
    if (!o.vm2) {
      S.vm = 5;
      S.vm2 = 1;
    }
    if (!o.bv && o.bpm == 100) S.bpm = 123;
    S.bv = 1;
    if (S.ubass && !o.sys) S.sys.bass = { ...S.sy };
  }
  loaded = true;
  draw();
  songs();
}
/* szinti felület */

/** pc: Százalékjel a szám mögé. */
const pc = (v) => v + '%',
  KS = {
    1: [
      ['p1', 'Hullám', 0, 100],
      ['u1', 'Unison', 1, 5],
      ['d1', 'Detune', 0, 100],
      ['o1', 'Oktáv', -2, 2],
      ['l1', 'Hangerő', 0, 100],
    ],
    2: [
      ['p2', 'Hullám', 0, 100],
      ['u2', 'Unison', 1, 5],
      ['d2', 'Detune', 0, 100],
      ['o2', 'Oktáv', -2, 2],
      ['l2', 'Hangerő', 0, 100],
    ],
    f: [
      ['fc', 'Vágás', 0, 100],
      ['fr', 'Rezonancia', 0, 100],
      ['fe', 'Burkoló', -100, 100],
      ['fd', 'Lecsengés', 0, 100],
    ],
    e: [
      ['a', 'Felfutás', 0, 100],
      ['d', 'Esés', 0, 100],
      ['s', 'Kitartás', 0, 100],
      ['r', 'Elengedés', 0, 100],
    ],
    l: [['ld', 'Mélység', 0, 100]],
    x: [
      ['sub', 'Szub', 0, 100],
      ['noi', 'Zaj', 0, 100],
      ['drv', 'Torzítás', 0, 100],
    ],
  };
const KA = Object.fromEntries(
  Object.values(KS)
    .flat()
    .map((k) => [k[0], k]),
);

/** kn: Tekerőgombok HTML-je. */
const kn = (a) =>
  '<div class="ks">' +
  a
    .map(
      ([k, n, lo, hi]) =>
        `<label class="kn" data-k="${k}"><i></i>${n}<output id="k_${k}"></output><input type="range" id="y_${k}" min="${lo}" max="${hi}" aria-label="${n}"></label>`,
    )
    .join('') +
  '</div>';

/** sl: Legördülő lista HTML-je a szintihez. */
const sl = (k, n, o) =>
    `<label>${n}<select id="z_${k}" data-z="${k}">${o.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>`,
  wo = Object.entries(WT).map(([k, v]) => [k, v[0]]);
$('sg').innerHTML =
  [1, 2]
    .map(
      (i) =>
        `<div class="md"><h3>${i}. oszcillátor</h3><p class="hlp">${i == 1 ? 'A hang alapja. Hullám: a hangszín maga. Unison: több egyszerre szóló példány, ettől vastag. Detune: ezek elhangolása.' : 'Második hangréteg az első mellé. Hangerő 0 esetén nem szól.'}</p>${sl('t' + i, 'Hullámtábla', wo)}<svg id="w${i}" viewBox="0 0 300 130" preserveAspectRatio="none" aria-hidden="true"></svg>${kn(KS[i]).replace('"ks"', '"ks k5"')}</div>`,
    )
    .join('') +
  `<div class="md"><h3>Szűrő</h3><p class="hlp">Vágás: mennyi fényes hang jut át. Rezonancia: kiemeli a vágás környékét. Burkoló: minden hang elején nyit vagy zár a szűrőn.</p>${sl(
    'ft',
    'Típus',
    [
      ['lowpass', 'Aluláteresztő'],
      ['highpass', 'Felüláteresztő'],
      ['bandpass', 'Sáváteresztő'],
    ],
  )}<svg id="wf" viewBox="0 0 300 130" preserveAspectRatio="none" aria-hidden="true"></svg>${kn(KS.f)}</div>` +
  `<div class="md"><h3>Hangerő burkológörbe</h3><p class="hlp">Hogyan indul és hal el a hang. Kis kitartással pengetős, nagy felfutással lágy szőnyeg lesz.</p><svg id="we" viewBox="0 0 300 130" preserveAspectRatio="none" aria-hidden="true"></svg>${kn(KS.e)}</div>` +
  `<div class="md"><h3>LFO</h3><p class="hlp">Magától, a tempóra hullámoztat valamit. Mélység 0 esetén nem csinál semmit.</p><div class="sel">${sl(
    'lt',
    'Mit mozgat',
    [
      ['fc', 'Szűrő'],
      ['wt', 'Hullámforma'],
      ['pit', 'Hangmagasság'],
      ['vol', 'Hangerő'],
    ],
  )}${sl(
    'lr',
    'Sebesség',
    ['1/1', '1/2', '1/4', '1/8', '1/8T', '1/16'].map((x) => [x, x]),
  )}${sl('ls', 'Alak', [
    ['sine', 'Szinusz'],
    ['triangle', 'Háromszög'],
    ['sawtooth', 'Fűrész'],
    ['square', 'Négyszög'],
  ])}</div>${kn(KS.l)}</div>` +
  `<div class="md"><h3>Szub, zaj, torzítás</h3><p class="hlp">Szub: mély alap a hang alá. Zaj: levegős, sziszegő réteg. Torzítás: karcosabb, hangosabb hang.</p>${kn(KS.x)}</div>`;
