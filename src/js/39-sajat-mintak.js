/* saját minták tárolása (IndexedDB) és hozzárendelése */

/** sdb: A saját hangminták tárolójának megnyitása. */
const sdb = () =>
  new Promise((ok, no) => {
    const q = indexedDB.open('axiom-mintak', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('m', { keyPath: 'id' });
    q.onsuccess = () => ok(q.result);
    q.onerror = no;
  });

/** sdo: Művelet a saját hangminták tárolójában. */
const sdo = async (m, fn) => {
  const d = await sdb();
  return new Promise((ok, no) => {
    const t = d.transaction('m', m),
      q = fn(t.objectStore('m'));
    t.oncomplete = () => {
      d.close();
      ok(q.result);
    };
    t.onerror = t.onabort = () => {
      d.close();
      no(t.error);
    };
  });
};
/* alaphang becslése önhasonlóság alapján, hogy a minta hangszerként is tisztán szóljon */

/** rootOf: Egy hangminta alaphangjának felismerése. */
function rootOf(x, sr) {
  let a = 0,
    pk = 0;
  for (let i = 0; i < x.length; i++) pk = Math.max(pk, Math.abs(x[i]));
  while (a < x.length && Math.abs(x[a]) < pk * 0.4) a++;
  a += Math.floor(sr * 0.03);
  const N = Math.min(4096, x.length - a - 1100);
  if (N < 1000) return 60;
  let best = 0,
    bl = 0,
    e = 0;
  for (let i = 0; i < N; i++) e += x[a + i] ** 2;
  const C = [];
  for (let l = Math.floor(sr / 1000); l < 1100; l++) {
    let c = 0,
      f = 0;
    for (let i = 0; i < N; i += 2) {
      c += x[a + i] * x[a + i + l];
      f += x[a + i + l] ** 2;
    }
    C.push([l, (2 * c) / Math.sqrt(e * 2 * f * 2 || 1)]);
  }
  for (const [l, v] of C)
    if (v > best) {
      best = v;
      bl = l;
    }
  const f = C.find(([l, v], i) => i && i < C.length - 1 && v > best * 0.9 && v >= C[i - 1][1] && v >= C[i + 1][1]);
  if (best < 0.5) return 60;
  return Math.round(69 + 12 * Math.log2(sr / (f ? f[0] : bl) / 440));
}

/** addSmp: Saját hangminta hozzáadása fájlból. */
async function addSmp(id, name, blob) {
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext,
    raw = await new Promise(async (ok, no) => {
      const c = new O(1, 1, 44100),
        p = c.decodeAudioData(await blob.arrayBuffer(), ok, no);
      p && p.catch && p.catch(no);
    });
  if (raw.duration > 30) throw Error('long');
  const ch = raw.numberOfChannels > 1 ? 2 : 1;
  let s = 0,
    pk = 0;
  const D = [...Array(ch)].map((_, q) => raw.getChannelData(q));
  for (const d of D) for (const v of d) pk = Math.max(pk, Math.abs(v));
  if (!pk) throw Error('silent');
  while (s < raw.length && D.every((d) => Math.abs(d[s]) < pk * 0.01)) s++;
  s = Math.max(0, s - 60);
  const b = new AudioBuffer({ length: raw.length - s, numberOfChannels: ch, sampleRate: raw.sampleRate });
  D.forEach((d, q) => b.copyToChannel(d.subarray(s), q));
  SMP[id] = { name, buf: b, g: 1 / pk, root: rootOf(b.getChannelData(0), b.sampleRate) };
}

/** USE: Mire használható egy saját hangminta. */
const USE = () => [
  ['', 'Nincs használatban'],
  ...['Lábdob', 'Pergő', 'Cin', 'Taps', 'Nyitott cin'].map((n, i) => ['d' + i, 'Dob: ' + n]),
  ...TR.filter((t) => !/drum|bass/.test(t[0])).map(([t, n]) => ['t' + t, 'Hangszer: ' + n]),
];

/** useOf: Mire van most használva egy hangminta. */
const useOf = (id) => {
  const v = 'smp_' + id,
    d = Object.keys(S.smp || {}).find((k) => S.smp[k] == v);
  if (d != null) return 'd' + d;
  const t = TR.find(([t]) => (t == 'acc' ? !S.uacc && S.ainst == v : t != 'drum' && t != 'bass' && instOf(t) == v));
  return t ? 't' + t[0] : '';
};

/** smpView: A saját hangminták listája. */
function smpView() {
  $('sls').innerHTML = Object.entries(SMP)
    .map(([id, x]) => {
      const u = useOf(id);
      return `<div><b>${esc(x.name)}</b><button data-sp="${esc(id)}">Hallgat</button><button data-sd="${esc(id)}">Törlés</button><select data-su="${esc(id)}" aria-label="Mire használja: ${esc(x.name)}">${USE()
        .map(([v, n]) => `<option value="${v}"${v == u ? ' selected' : ''}>${n}</option>`)
        .join('')}</select></div>`;
    })
    .join('');
}

/** sfm: Üzenet a hangmintáknál. */
const sfm = (t) => {
  $('sfm').textContent = t;
};
$('sfile').onchange = async (e) => {
  const F = [...e.target.files];
  e.target.value = '';
  let n = 0,
    bad = [];
  for (const f of F) {
    const id = nid(),
      name = f.name.replace(/\.[^.]+$/, '').slice(0, 40);
    sfm('Betöltés: ' + name);
    try {
      await addSmp(id, name, f);
      n++;
      try {
        await sdo('readwrite', (s) => s.put({ id, name, blob: f }));
      } catch (x) {
        bad.push(name + ' (szól, de nem tudtam megőrizni)');
      }
    } catch (x) {
      bad.push(name + (x && x.message == 'long' ? ' (30 másodpercnél hosszabb)' : ' (nem olvasható)'));
    }
  }
  draw();
  sfm(
    (n ? n + ' minta betöltve. Válaszd ki lent, mire használja a dal. ' : '') + (bad.length ? 'Gond volt: ' + bad.join(', ') + '.' : ''),
  );
};

/** clrUse: Hangminta leválasztása mindenhonnan. */
function clrUse(v) {
  S.smp = { ...S.smp };
  for (const k in S.smp) if (S.smp[k] == v) delete S.smp[k];
  if (S.ainst == v) S.ainst = 'pad';
  if (S.inst == v) S.inst = 'my';
  for (const k in S.xi) if (S.xi[k] == v) S.xi = { ...S.xi, [k]: 'my' };
}
$('sls').onchange = (e) => {
  const id = e.target.dataset.su;
  if (!id) return;
  const v = 'smp_' + id,
    u = e.target.value;
  clrUse(v);
  if (u[0] == 'd') S.smp[u[1]] = v;
  else if (u) {
    const t = u.slice(1);
    if (t == 'mel') S.inst = v;
    else if (t == 'acc') {
      S.uacc = false;
      S.ainst = v;
    } else S.xi = { ...S.xi, [t]: v };
  }
  draw();
};
$('sls').onclick = async (e) => {
  const { sp: p, sd: d } = e.target.dataset;
  if (p) {
    audio();
    pv = pv || mkbus(ac, true);
    pv.set();
    const u = SMP[p];
    sampler(ac, pv.T.mel, u, u.root, qTime(), Math.min(8, u.buf.duration), 0.6);
  }
  if (d && sure(e.target)) {
    clrUse('smp_' + d);
    delete SMP[d];
    try {
      await sdo('readwrite', (s) => s.delete(d));
    } catch (x) {}
    draw();
  }
};
(async () => {
  try {
    for (const x of (await sdo('readonly', (s) => s.getAll())) || [])
      try {
        await addSmp(x.id, x.name, x.blob);
      } catch (e) {}
    if (Object.keys(SMP).length) draw();
  } catch (e) {}
})();
