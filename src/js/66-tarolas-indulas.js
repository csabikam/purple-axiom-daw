/* saját weboldalon a dalok ennek a böngészőnek a tárolójába (IndexedDB) kerülnek; ugyanazt a felületet adja, mint a Claude tárolója */

/** webDb: Dalkönyvtár a böngészőben, ha az app saját weboldalon fut. */
function webDb() {
  const op = () =>
      new Promise((ok, no) => {
        const q = indexedDB.open('axiom-konyvtar', 1);
        q.onupgradeneeded = () => q.result.createObjectStore('d');
        q.onsuccess = () => ok(q.result);
        q.onerror = () => no(q.error);
      }),
    run = async (m, fn) => {
      const d = await op();
      return new Promise((ok, no) => {
        const t = d.transaction('d', m),
          q = fn(t.objectStore('d'));
        t.oncomplete = () => {
          d.close();
          ok(q.result);
        };
        t.onerror = t.onabort = () => {
          d.close();
          no(t.error);
        };
      });
    },
    L = [],
    all = async () => {
      const k = await run('readonly', (s) => s.getAllKeys()),
        v = await run('readonly', (s) => s.getAll());
      return { docs: k.map((id, i) => ({ id, data: () => v[i] })) };
    },
    tell = async () => {
      const s = await all();
      L.forEach((f) => f(s));
    };
  return {
    doc: (p) => {
      const id = p.split('/').pop();
      return {
        set: async (o) => {
          await run('readwrite', (s) => s.put(o, id));
          await tell();
        },
        delete: async () => {
          await run('readwrite', (s) => s.delete(id));
          await tell();
        },
      };
    },
    collection: () => ({
      onSnapshot(f, e) {
        L.push(f);
        all().then(f, e);
      },
    }),
  };
}
(async () => {
  const slow = setTimeout(() => lm('A könyvtár betöltése a szokásosnál tovább tart…'), 1e4);
  try {
    const [d, u] = window.claude && claude.use ? await Promise.all([claude.use('db'), claude.use('user')]) : [];
    const id = u && (await u.id());
    if (window.claude) {
      if (!d || !id) throw 0;
      db = d;
      col = 'data/users/' + id;
    } else {
      db = webDb();
      col = 'sajat';
    }
    let first = true;
    db.collection(col).onSnapshot(
      (s) => {
        clearTimeout(slow);
        lib = s.docs.map((x) => ({ id: x.id, ...x.data() }));
        {
          const r = lib.find((x) => x.k == 'rate');
          if (r && first)
            try {
              const o = JSON.parse(r.json);
              TS = { ...o, ...TS };
              tstView();
            } catch (e) {}
        }
        spList();
        synView();
        sndView();
        const n = songs();
        if (first || !n)
          lm(
            n
              ? window.claude
                ? 'A dalaidat csak te látod.'
                : 'A dalaid ebben a böngészőben maradnak. Ha törlöd a böngésző adatait, ezek is elvesznek.'
              : 'Még nincs mentett dalod. Adj nevet a mostaninak, és mentsd el.',
          );
        if (first) {
          first = false;
          lock(false);
          cldSync();
        }
      },
      () => {
        clearTimeout(slow);
        lm(NO);
      },
    );
  } catch (e) {
    clearTimeout(slow);
    lm(NO);
  }
})();
{
  let m = 'gen';
  try {
    m = localStorage.getItem('axiom-kezdes') || m;
  } catch (e) {}
  kmSet(/^(gen|zero|jam)$/.test(m) ? m : 'gen');
}
kmZ = !!S.zero;
btnP(false);
synReady = true;
view();
draw();
const hot = window.claude && claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ S }));
hot && hot.ready ? hot.ready(start) : start(hot && hot.data);
let lw = innerWidth;
addEventListener('resize', () => {
  if (innerWidth != lw) {
    lw = innerWidth;
    draw();
  }
});
