/* mentés */

/** say: Üzenet a letöltésnél. */
const say = (t) => {
  $('msg').textContent = t;
};
let dl = null;
const got =
  window.claude && claude.use
    ? claude.use('downloads').then(
        (d) => (dl = d),
        () => null,
      )
    : Promise.resolve(null);
let blobU = '';
/* a Claude-on kívül, saját weboldalon: a böngésző saját letöltése, tartalék linkkel */

/** webSave: Letöltés a Claude-on kívül, a böngésző saját letöltésével. */
function webSave(filename, data) {
  if (blobU) URL.revokeObjectURL(blobU);
  const b = data instanceof Blob ? data : new Blob([data]);
  blobU = URL.createObjectURL(b);
  const a = document.createElement('a');
  a.href = blobU;
  a.download = filename;
  a.textContent = 'Ha nem indult el, koppints ide.';
  a.style.color = 'var(--note)';
  say('Kész: ' + filename + '. ');
  $('msg').append(a);
  a.click();
}

/** save: Fájl letöltése. */
async function save(filename, data) {
  if (!window.claude) return webSave(filename, data);
  if (!dl) return say('A letöltés itt most nem érhető el. Nyisd meg a saját Claude-fiókodban.');
  try {
    await dl.save({ filename, data });
    say('Kész: ' + filename);
  } catch (e) {
    say('A letöltés nem történt meg.');
  }
}

/** lame: Az MP3-kódoló betöltése, amikor először kell. */
const lame = () =>
  window.lamejs
    ? Promise.resolve()
    : new Promise((ok, no) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js';
        s.onload = ok;
        s.onerror = no;
        document.head.append(s);
      });
