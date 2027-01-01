// A src mappából egyetlen index.html-t készít. Futtatás: node build.mjs
// Próbaváltozat (kinyitott panelek, __e() a belső állapothoz): node build.mjs --proba
import { readFileSync as olvas, writeFileSync as ir, readdirSync as lista, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const itt = dirname(fileURLToPath(import.meta.url));
const src = (...u) => join(itt, 'src', ...u);
const szoveg = (...u) => olvas(src(...u), 'utf8');

// a program részei fájlnév szerinti sorrendben, egy közös blokkban: a sorrend számít
const js = lista(src('js')).filter((f) => f.endsWith('.js')).sort();
const program = js.map((f) => `/* ===== ${f} ===== */\n${szoveg('js', f)}`).join('\n');

// a hangminták szövegként kerülnek bele, így az app net nélkül is szól
const hangok = {};
for (const [k, [nev, L]] of Object.entries(JSON.parse(szoveg('hangmintak', 'lista.json'))))
  hangok[k] = [nev, L.map((x) => [x.gyokhang, x.hangero, x.hurok, olvas(src('hangmintak', x.fajl)).toString('base64')])];

// a MilkDrop-minták képletei kész függvényként kerülnek bele, mert a szövegből futtatást nem minden oldal engedi
function latvany() {
  const fn = (s) => `function(a){${s || ''} return a;}`,
    resz = (x, pont) =>
      `{baseVals:${JSON.stringify(x.baseVals)},init_eqs:${fn(x.init_eqs_str)},frame_eqs:${fn(x.frame_eqs_str)}${pont ? `,point_eqs:${x.point_eqs_str ? fn(x.point_eqs_str) : "''"}` : ''}}`,
    minta = ({ nev, p }) =>
      `{nev:${JSON.stringify(nev)},p:{baseVals:${JSON.stringify(p.baseVals)},shapes:[${(p.shapes || []).map((x) => resz(x)).join()}],waves:[${(p.waves || []).map((x) => resz(x, true)).join()}],init_eqs:${fn(p.init_eqs_str)},frame_eqs:${fn(p.frame_eqs_str)},pixel_eqs:${p.pixel_eqs_str ? fn(p.pixel_eqs_str) : "''"},warp:${JSON.stringify(p.warp)},comp:${JSON.stringify(p.comp)}}}`;
  return `const MDP=[${JSON.parse(szoveg('kulso', 'milkdrop.json')).map(minta).join(',\n')}]`;
}

if (/<\/script/i.test(program)) throw new Error('A programban nem lehet </script> szöveg.');

const oldal = szoveg('felulet.html')
  .replace('<!--STILUS-->', () => `<style>\n${szoveg('stilus.css')}</style>`)
  .replace('<!--HANGOK-->', () => `<!-- Hangminták: VCSL és VSCO 2 Community Edition, Versilian Studios, CC0 1.0 -->\n<script>const RID=${JSON.stringify(hangok)}</script>\n<script>${szoveg('kulso', 'mp4-muxer.min.js')}</script>\n<script>${szoveg('kulso', 'butterchurn.min.js')}</script>\n<script>${latvany()}</script>\n<!-- Hangfelismerés: Basic Pitch, Spotify, Apache-2.0 -->\n<script>const BPW=${szoveg('kulso', 'basic-pitch.json')}</script>`)
  .replace('<!--PROGRAM-->', () => `<script>\n{\n${program}}\n</script>`);

if (process.argv.includes('--proba')) {
  // kezdo.html: az eredeti, egyszerű nézet; proba.html: minden panel nyitva
  const kezdo = oldal.replace('let foll = true;', 'window.__e=x=>eval(x);let foll=true;');
  const p = kezdo
    .replace('<script>', "<script>try{localStorage.getItem('axiom-nezet')??localStorage.setItem('axiom-nezet','0')}catch(e){}</script><script>")
    .replace(/<\/body>(?![^]*<\/body>)/, "<style>html body .kmp[hidden]{display:block!important}</style><script>document.querySelectorAll('details.ac').forEach(d=>d.open=true)</script></body>");
  mkdirSync(join(itt, 'ideiglenes'), { recursive: true });
  ir(join(itt, 'ideiglenes', 'kezdo.html'), kezdo);
  ir(join(itt, 'ideiglenes', 'proba.html'), p);
  console.log('ideiglenes/proba.html és kezdo.html kész');
} else {
  ir(join(itt, 'index.html'), oldal);
  console.log(`index.html kész: ${js.length} programrész, ${(oldal.length / 1e6).toFixed(2)} MB`);
}
