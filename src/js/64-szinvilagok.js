/* színvilágok: háttér, fő szín, kiegészítő */
const TH = [
  ['Neonzöld', '#000000', '#39ff14', '#ffffff'],
  ['Purple Axiom', '#0e0619', '#b45cff', '#ff5ad9'],
  ['Miami 84', '#13061f', '#ff3d9e', '#2ae5ff'],
  ['Outrun naplemente', '#1c0a30', '#ff62a5', '#ffb648'],
  ['Arcade', '#160016', '#ff45f0', '#fbf674'],
  ['VHS éjszaka', '#0b0a22', '#9a80ff', '#ff5470'],
  ['Savas lila', '#100819', '#c8ff3d', '#b878ff'],
  ['Ultraviola', '#090219', '#a47aff', '#eee6ff'],
  ['Rózsaszín lézer', '#0a0a0d', '#ff5cab', '#ffffff'],
  ['Ciánköd', '#04121f', '#22e4ff', '#ff62dc'],
  ['Berlini pince', '#100a16', '#ff4a5f', '#b58cff'],
  ['Borostyán terminál', '#130b02', '#ffb000', '#ff6a3d'],
];

/** rgb: Színkód három számra bontása. */
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
  /** mixC: Két szín keverése. */
  mixC = (a, b, p) => {
    const x = rgb(a),
      y = rgb(b);
    return (
      '#' +
      x
        .map((v, i) =>
          Math.round(v + (y[i] - v) * p)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    );
  },
  /** lum: Egy szín világossága. */
  lum = (c) => {
    const [a, b, d] = rgb(c).map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * a + 0.7152 * b + 0.0722 * d;
  };
let th = TH[0].slice(1);

/** theme: A színösszeállítás alkalmazása. */
function theme(t) {
  th = t;
  if (loaded && !on) setTimeout(vRest, 0);
  const [bg, no, c2] = t,
    ink = lum(bg) < 0.3 ? '#ffffff' : '#14001f',
    V = {
      bg,
      note: no,
      c2,
      ink,
      onink: bg,
      pan: mixC(bg, ink, 0.045),
      p2: mixC(bg, ink, 0.09),
      line: mixC(bg, ink, 0.18),
      l2: mixC(bg, ink, 0.3),
      l3: mixC(bg, ink, 0.48),
      mut: mixC(bg, ink, 0.78),
      tone: mixC(bg, no, 0.16),
      onn: lum(no) > 0.18 ? '#000000' : '#ffffff',
    };
  for (const k in V) document.documentElement.style.setProperty('--' + k, V[k]);
  document.body.style.colorScheme = lum(bg) < 0.3 ? 'dark' : 'light';
  $('cl').innerHTML = TH.map((x, i) => {
    const z = x.slice(1).join() == t.join();
    return `<button data-h="${i}" class="${z ? 'on' : ''}" aria-pressed="${z}"><i>${x
      .slice(1)
      .map((c) => `<b style="background:${c}"></b>`)
      .join('')}</i>${x[0]}</button>`;
  }).join('');
  ['bg', 'note', 'c2'].forEach((k, i) => ($('c_' + k).value = t[i]));
}

/** saveTh: A színek mentése. */
const saveTh = () => {
  try {
    localStorage.setItem('axiom-szin', JSON.stringify(th));
  } catch (e) {}
};
try {
  const t = JSON.parse(localStorage.getItem('axiom-szin'));
  theme(Array.isArray(t) && t.length == 3 && t.every((c) => /^#[0-9a-f]{6}$/i.test(c)) ? t : th);
} catch (e) {
  theme(th);
}
$('cbt').onclick = () => {
  const z = $('cpan').hidden;
  $('cpan').hidden = !z;
  $('cbt').setAttribute('aria-expanded', z);
};
$('cl').onclick = (e) => {
  const i = e.target.dataset.h;
  if (i != null) {
    theme(TH[i].slice(1));
    saveTh();
    $('cl').children[i].focus({ preventScroll: true });
  }
};
$('cu').oninput = () => {
  theme(['bg', 'note', 'c2'].map((k) => $('c_' + k).value));
  saveTh();
};
/* betűtípusok: 8 kategória, 16-16 betű; [név, van-e félkövér] */
const FT = [
  [
    'Techno',
    [
      ['Chakra Petch', 1],
      ['Exo 2', 1],
      ['Rajdhani', 1],
      ['Oxanium', 1],
      ['Saira', 1],
      ['Tomorrow', 1],
      ['Kdam Thmor Pro', 0],
      ['Michroma', 0],
      ['Audiowide', 0],
      ['Syncopate', 1],
      ['Sarpanch', 1],
      ['Russo One', 0],
      ['Play', 1],
      ['Changa', 1],
      ['Jura', 1],
      ['Blinker', 1],
    ],
  ],
  [
    'Retro és játékgép',
    [
      ['Press Start 2P', 0],
      ['VT323', 0],
      ['Pixelify Sans', 1],
      ['Silkscreen', 1],
      ['Tiny5', 0],
      ['Jersey 10', 0],
      ['Jersey 15', 0],
      ['Jersey 20', 0],
      ['Jersey 25', 0],
      ['Micro 5', 0],
      ['Jacquard 12', 0],
      ['Jacquard 24', 0],
      ['Jacquarda Bastarda 9', 0],
      ['DotGothic16', 0],
      ['Handjet', 1],
      ['Sixtyfour Convergence', 0],
    ],
  ],
  [
    'Letisztult',
    [
      ['Inter', 1],
      ['Rubik', 1],
      ['Manrope', 1],
      ['Outfit', 1],
      ['Plus Jakarta Sans', 1],
      ['DM Sans', 1],
      ['Sora', 1],
      ['Urbanist', 1],
      ['Lexend', 1],
      ['Figtree', 1],
      ['Work Sans', 1],
      ['Montserrat', 1],
      ['Poppins', 1],
      ['Raleway', 1],
      ['Albert Sans', 1],
      ['Onest', 1],
    ],
  ],
  [
    'Írógép és kód',
    [
      ['JetBrains Mono', 1],
      ['IBM Plex Mono', 1],
      ['Space Mono', 1],
      ['Fira Code', 1],
      ['Roboto Mono', 1],
      ['Source Code Pro', 1],
      ['Inconsolata', 1],
      ['Courier Prime', 1],
      ['Cousine', 1],
      ['Overpass Mono', 1],
      ['Red Hat Mono', 1],
      ['Spline Sans Mono', 1],
      ['Martian Mono', 1],
      ['Azeret Mono', 1],
      ['Sometype Mono', 1],
      ['Fragment Mono', 0],
    ],
  ],
  [
    'Plakát',
    [
      ['Anton', 0],
      ['Bebas Neue', 0],
      ['Oswald', 1],
      ['Archivo Black', 0],
      ['Passion One', 1],
      ['Alfa Slab One', 0],
      ['Black Ops One', 0],
      ['Titan One', 0],
      ['Lilita One', 0],
      ['Fjalla One', 0],
      ['Staatliches', 0],
      ['Ultra', 0],
      ['Dela Gothic One', 0],
      ['Rammetto One', 0],
      ['Paytone One', 0],
      ['Racing Sans One', 0],
    ],
  ],
  [
    'Lágy és kerek',
    [
      ['Comfortaa', 1],
      ['Quicksand', 1],
      ['Fredoka', 1],
      ['Varela Round', 0],
      ['Baloo 2', 1],
      ['M PLUS Rounded 1c', 1],
      ['Dongle', 1],
      ['Grandstander', 1],
      ['Itim', 0],
      ['Mali', 1],
      ['Mitr', 1],
      ['Sniglet', 0],
      ['Nunito Sans', 1],
      ['Livvic', 1],
      ['Kodchasan', 1],
      ['Bellota', 1],
    ],
  ],
  [
    'Elegáns',
    [
      ['Playfair Display', 1],
      ['Cormorant Garamond', 1],
      ['Cinzel', 1],
      ['Poiret One', 0],
      ['Josefin Sans', 1],
      ['Marcellus', 0],
      ['Forum', 0],
      ['Philosopher', 1],
      ['Gilda Display', 0],
      ['Bodoni Moda', 1],
      ['Fraunces', 1],
      ['DM Serif Display', 0],
      ['Abril Fatface', 0],
      ['Tenor Sans', 0],
      ['Yeseva One', 0],
      ['Gruppo', 0],
    ],
  ],
  [
    'Kézírás és különleges',
    [
      ['Caveat', 1],
      ['Pacifico', 0],
      ['Lobster', 0],
      ['Kalam', 1],
      ['Dancing Script', 1],
      ['Sedgwick Ave', 0],
      ['Nosifer', 0],
      ['Butcherman', 0],
      ['Metal Mania', 0],
      ['New Rocker', 0],
      ['Pirata One', 0],
      ['Uncial Antiqua', 0],
      ['Eater', 0],
      ['Amatic SC', 1],
      ['Patrick Hand', 0],
      ['Rubik Wet Paint', 0],
    ],
  ],
];
const FLD = {},
  /** fam: Betűtípus CSS-neve. */
  fam = (n) => `'${n}',system-ui,sans-serif`,
  /** css: Betűtípus letöltése. */
  css = (id, fs, b) =>
    FLD[id] ||
    (FLD[id] = new Promise((ok, no) => {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href =
        'https://fonts.googleapis.com/css2?' +
        fs.map((f) => 'family=' + f[0].replace(/ /g, '+') + (b && f[1] ? ':wght@400;700' : '')).join('&') +
        '&display=swap';
      l.onload = ok;
      l.onerror = () => {
        delete FLD[id];
        l.remove();
        no();
      };
      document.head.append(l);
    }));
let fcat = 0,
  fsel = null,
  fnow = null;
/** fmsg: Üzenet a betűtípusoknál. */
const fmsg = (t) => {
    $('fmsg').textContent = t;
  },
  /** ffind: Betűtípus keresése név szerint. */
  ffind = (n) => FT.flatMap((c) => c[1]).find((f) => f[0] == n);

/** fontList: A betűtípusok listája. */
function fontList() {
  $('fc').innerHTML = FT.map(
    (c, i) => `<button data-fc="${i}" class="${i == fcat ? 'on' : ''}" aria-pressed="${i == fcat}">${c[0]}</button>`,
  ).join('');
  $('fl').innerHTML = FT[fcat][1]
    .map((f) => {
      const z = fsel && f[0] == fsel[0];
      return `<button data-fn="${f[0]}" class="${z ? 'on' : ''}" aria-pressed="${z}" style="font-family:${fam(f[0])}">${f[0]}</button>`;
    })
    .join('');
  css('c' + fcat, FT[fcat][1]).catch(() => fmsg('A betűk most nem tölthetők be. Ellenőrizd az internetkapcsolatot.'));
}

/** fprev: Betűtípus előnézete. */
async function fprev(f) {
  fsel = f;
  fontList();
  for (const i of ['fs1', 'fs2']) {
    $(i).style.fontFamily = fam(f[0]);
    $(i).style.fontSynthesis = f[1] ? '' : 'none';
  }
  fmsg(f[0]);
  try {
    await css('b' + f[0], [f], 1);
    await document.fonts.load(`400 18px '${f[0]}'`, 'Őű');
  } catch (e) {
    fmsg('Ez a betű most nem tölthető be.');
  }
}
