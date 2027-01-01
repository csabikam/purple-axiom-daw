/** $: Elem lekérése az azonosítója alapján. */
const $ = (i) => document.getElementById(i),
  /** rnd: Véletlen egész 0 és n-1 között. */
  rnd = (n) => Math.floor(Math.random() * n),
  /** pick: Véletlen elem egy listából. */
  pick = (a) => a[rnd(a.length)],
  RH = 28;
const SH = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'H'],
  FL = ['C', 'Desz', 'D', 'Esz', 'E', 'F', 'Gesz', 'G', 'Asz', 'A', 'B', 'H'];
const SC = {
  major: ['Dúr', [0, 2, 4, 5, 7, 9, 11], 0],
  minor: ['Moll', [0, 2, 3, 5, 7, 8, 10], 3],
  pmaj: ['Dúr pentaton (könnyű)', [0, 2, 4, 7, 9], 0, 'major'],
  pmin: ['Moll pentaton (könnyű)', [0, 3, 5, 7, 10], 3, 'minor'],
  dor: ['Dór', [0, 2, 3, 5, 7, 9, 10], 10],
  mix: ['Mixolíd', [0, 2, 4, 5, 7, 9, 10], 5],
  harm: ['Összhangzatos moll', [0, 2, 3, 5, 7, 8, 11], 3],
  blues: ['Blues', [0, 3, 5, 6, 7, 10], 3, 'minor'],
  span: ['Spanyol / keleti', [0, 1, 4, 5, 7, 8, 10], 8],
  hun: ['Magyar moll', [0, 2, 3, 6, 7, 8, 11], 3],
  phr: ['Fríg', [0, 1, 3, 5, 7, 8, 10], 8],
  lyd: ['Líd', [0, 2, 4, 6, 7, 9, 11], 7],
  loc: ['Lokriszi', [0, 1, 3, 5, 6, 8, 10], 1],
  mel: ['Dallamos moll', [0, 2, 3, 5, 7, 9, 11], 3],
  hira: ['Japán', [0, 2, 3, 7, 8], 3, 'minor'],
  wt: ['Egészhangú (álomszerű)', [0, 2, 4, 6, 8, 10], 7, 'lyd'],
  chr: ['Kromatikus (minden hang)', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 0, 'major'],
  pelog: ['Egyiptomi / balinéz', [0, 1, 5, 7, 8], 8, 'phr'],
  koki: ['Japán, sötét (kokin)', [0, 1, 5, 7, 10], 8, 'phr'],
  akeb: ['Japán, lágy (akebono)', [0, 2, 3, 7, 9], 10, 'dor'],
  nmin: ['Nápolyi moll', [0, 1, 3, 5, 7, 8, 11], 3],
  ndor: ['Nápolyi dór', [0, 1, 3, 5, 7, 9, 10], 10],
  cig1: ['Cigány moll', [0, 2, 3, 6, 7, 8, 10], 3],
  cig2: ['Cigány dúr', [0, 1, 4, 5, 7, 8, 11], 0],
  hmaj: ['Magyar dúr', [0, 3, 4, 6, 7, 9, 10], 5],
};
const PR = [
    [0, 4, 5, 3],
    [0, 5, 3, 4],
    [5, 3, 0, 4],
    [1, 4, 0, 0],
    [0, 3, 4, 0],
    [0, 5, 2, 6],
    [0, 3, 6, 2],
    [0, 6, 5, 4],
  ],
  ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
