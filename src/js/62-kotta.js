/* kottaolvasás: a hang megjelenik a vonalrendszeren, a zongorán kell megtalálni; a jelek rajza: Noto Music (SIL OFL 1.1) */
const KOG = {
  g: 'M15.2 30.8Q14.4 27.7 13.9 24.7Q13.4 21.7 13.4 18.6Q13.4 15.9 13.8 13.5Q14.1 11.1 14.8 9.1Q15.6 6.8 16.8 4.7Q18 2.7 19.4 1.3Q20.7 0 21.8 0Q23.2 0 25.6 4.9Q26.8 7.4 27.4 10.3Q27.9 13.2 27.9 16.5Q27.9 20.6 26.8 24.6Q25.8 28.7 23.6 32.3Q21.5 35.9 18.6 38.6L20.6 48.3Q21.5 48.2 22.1 48.1Q22.6 48 22.9 48Q26.4 48 29.2 50Q32 52 33.6 55.3Q35.3 58.5 35.3 62.4Q35.3 66.8 33 70.4Q30.7 73.9 26.2 75.6Q26.4 76.6 27.8 83.8Q28.2 85.5 28.3 86.5Q28.5 87.5 28.6 88.3Q28.6 89 28.6 90Q28.6 92.9 27.2 95.2Q25.8 97.5 23.4 98.7Q21 100 18.1 100Q15.1 100 12.8 98.9Q10.5 97.7 9.1 95.8Q7.8 93.8 7.8 91.2Q7.8 88.4 9.3 86.5Q10.9 84.7 13.7 84.7Q16.1 84.7 17.6 86.5Q19.2 88.2 19.2 90.6Q19.2 92.7 17.7 94.3Q16.3 95.8 14 95.8H13.4Q14.9 98.1 18.1 98.1Q22.1 98.1 24.4 95.5Q26.6 92.9 26.6 88.9Q26.6 87.9 26.4 86.2Q26.2 84.6 25.6 82.3Q25 80 24.7 78.5Q24.4 77 24.2 76.3Q22.3 76.9 19.6 76.9Q14.7 76.9 9.9 74Q5.3 71.1 2.7 66.4Q0 61.7 0 56.2Q0 51 2.4 46.4Q4.7 41.9 8.2 38Q11.7 34.2 15.2 30.8ZM16.8 29.3Q18.1 28.6 19.6 26.8Q21.1 24.9 22.5 22.5Q23.9 20 24.8 17.6Q25.6 15.1 25.6 13.2Q25.6 11.1 25 9.9Q24.4 8.7 22.8 8.7Q21.4 8.7 20.1 9.9Q18.8 11.2 17.8 13.3Q16.8 15.4 16.2 18Q15.6 20.6 15.6 23.3Q15.6 25.2 16 26.7Q16.4 28.2 16.8 29.3ZM25.7 73.8Q31.4 71.4 31.4 63.9Q31.4 61.4 30.1 59.4Q28.8 57.3 26.7 56.1Q24.5 54.9 21.9 54.9ZM20.1 55.1Q18.5 55.5 17.1 56.6Q15.8 57.7 14.9 59.3Q14.1 60.9 14.1 62.7Q14.1 64.1 14.8 65.7Q15.6 67.2 16.7 68.1Q17.4 68.8 18.2 69.2Q19.1 69.6 19.1 69.9Q19.1 70.1 18.5 70.3Q16.3 69.7 14.5 68.3Q12.8 66.9 11.7 64.8Q10.7 62.8 10.7 60.5Q10.7 58 11.7 55.7Q12.8 53.3 14.6 51.5Q16.4 49.7 18.7 48.7L17 40Q10.3 45.4 7.2 50.7Q4 55.9 4 61Q4 64.8 6 68Q8 71.2 11.4 73.2Q14.8 75.2 19.1 75.2Q20.2 75.2 21.4 75Q22.6 74.8 23.9 74.4Z',
  f: 'M0 97.2Q20.8 83.7 29.8 75Q35.8 69.1 40.4 61.5Q45.1 53.9 47.7 45.6Q50.4 37.2 50.4 28.9Q50.4 21.5 48.2 15.8Q45.9 10.1 41.7 6.9Q37.4 3.6 31.5 3.6Q29.3 3.6 26.8 4.1Q24.4 4.6 21.8 5.6Q16.4 7.6 13.5 10.8Q10.6 14 10.6 16.9Q10.6 18 11.6 18.5Q12.6 19 13.5 19Q14.8 19 16.6 18.5Q17.5 18.3 18.3 18.1Q19.1 18 20 18Q24.8 18 27.8 20.8Q30.8 23.7 30.8 28.3Q30.8 32.8 27 36Q23.3 39.3 18.1 39.3Q12 39.3 7.6 35.4Q3.3 31.5 3.3 25.4Q3.3 18 7.4 12.3Q11.5 6.5 18.6 3.3Q25.7 0 34.3 0Q43.8 0 51.3 4.1Q58.8 8.3 63.3 15.5Q67.7 22.7 67.7 31.8Q67.7 43.7 61.1 54.6Q57.7 60.2 53.4 65.2Q49.1 70.2 42.4 75.4Q35.8 80.6 25.8 86.6Q15.8 92.6 0.9 100ZM79.7 11.4Q82.6 11.4 84.6 13.4Q86.6 15.4 86.6 18.3Q86.6 21.2 84.6 23.1Q82.6 25 79.7 25Q76.8 25 74.8 23.1Q72.8 21.2 72.8 18.3Q72.8 15.4 74.8 13.4Q76.8 11.4 79.7 11.4ZM79.7 38.9Q82.6 38.9 84.6 40.9Q86.6 42.9 86.6 45.8Q86.6 48.7 84.6 50.6Q82.6 52.6 79.7 52.6Q76.8 52.6 74.8 50.6Q72.8 48.7 72.8 45.8Q72.8 42.9 74.8 40.9Q76.8 38.9 79.7 38.9Z',
  s: 'M6.2 61.2V42.3L0 43.9V30.7L6.2 29V3H10.3V27.9L19.2 25.8V0H23.3V24.7L29.8 23.3V36.4L23.3 38.2V57.1L29.8 55.6V69.2L23.3 70.8V95.6H19.2V71.8L10.3 74.2V100H6.2V75.1L0 76.7V63.1ZM19.2 58.1V39L10.3 41.3V60.2Z',
  b: 'M0 0H4.6V58.2Q10.1 52.7 17.2 52.7Q21.9 52.7 25.8 55.9Q29.7 59.1 29.7 65.2Q29.7 70 26.9 74Q24 78.1 19.3 82.1L9 90.9Q6.1 93.3 3.9 95.6Q1.6 97.9 0 100ZM4.6 90Q8.5 85.8 11.2 82.3Q13.9 78.8 15.4 76.1Q17 73.3 17.8 70.9Q18.7 68.5 18.7 66.4Q18.7 62.2 16.7 60.4Q14.8 58.5 12.5 58.5Q10.1 58.5 7.8 60.2Q5.5 61.9 4.6 64.9Z',
};
const KOW = [0, 2, 4, 5, 7, 9, 11],
  KOH = ['C', 'D', 'E', 'F', 'G', 'A', 'H'],
  /* leckék: név, magyarázat, kulcs, hangok, a zongora két széle */
  KOL = [
    ['Első három hang', 'A violinkulcsnál a C a vonalak alatt ül egy kis segédvonalon. A D közvetlenül az alsó vonal alatt van, az E rajta.', 'g', [60, 62, 64], 60, 71],
    ['F és G', 'Felfelé haladva mindig egy vonal, egy köz jön. Az F az első közben van, a G a második vonalon, ahol a kulcs is kanyarodik.', 'g', [60, 62, 64, 65, 67], 60, 71],
    ['A, H és a felső C', 'Az A a második közben, a H a középső vonalon, a felső C a harmadik közben ül. Megvan az egész oktáv.', 'g', [62, 64, 65, 67, 69, 71, 72], 60, 76],
    ['Magas hangok', 'A közök alulról: F, A, C, E. A vonalak: E, G, H, D, F. Innen bármelyik hangot ki tudod számolni.', 'g', [69, 71, 72, 74, 76, 77, 79], 65, 79],
    ['Basszuskulcs, felső rész', 'A bal kéz kulcsa. A két pont az F vonalát fogja közre. A középső C itt a vonalak fölött ül.', 'f', [60, 59, 57, 55, 53], 48, 64],
    ['Basszuskulcs, lejjebb', 'Az F alatt E, D, C következik. A közök alulról: A, C, E, G.', 'f', [57, 55, 53, 52, 50, 48], 43, 59],
    ['Két kulcs felváltva', 'Mindig a kulcsot nézd meg először: ugyanaz a vonal mást jelent a kettőnél.', 'm', [60, 62, 64, 65, 67, 69, 71, 72], 60, 76],
    ['Kereszt és bé', 'A kereszt fél hanggal feljebb, a bé fél hanggal lejjebb viszi a hangot. Ezek a fekete billentyűk.', 'x', [60, 62, 65, 67, 69], 60, 74],
    ['Hangok hossza', 'Az üres fej hosszú, a teli rövidebb. A szár feleződést jelent, a zászló még egyet.', 'r'],
    ['Négy hang egymás után', 'Balról jobbra olvasd, mint a szöveget. Nézd, hogy a következő hang mennyit lép fel vagy le.', 's', [60, 62, 64, 65, 67, 69, 71, 72], 60, 74],
    ['A te dallamod', 'Ez a mostani dalod dallamának eleje. Játszd el kottából, a saját tempódban.', 'd'],
  ],
  KOR = [
    ['egesz', 'Egész', 4],
    ['fel', 'Fél', 2],
    ['negyed', 'Negyed', 1],
    ['nyolcad', 'Nyolcad', 0.5],
  ];
let ko = { l: 0, pt: {}, W: {}, nm: true };
try {
  ko = { ...ko, ...JSON.parse(localStorage.getItem('axiom-kotta') || '{}') };
} catch (e) {}

/** koKeep: A haladás megőrzése ezen az eszközön. */
const koKeep = () => {
    try {
      localStorage.setItem('axiom-kotta', JSON.stringify({ l: ko.l, pt: ko.pt, W: ko.W, nm: ko.nm }));
    } catch (e) {}
  },
  /** koNote: Egy hang leírása: magasság, hely a vonalakon, módosítójel. */
  koNote = (m, a = '') => {
    const b = m - (a == 's' ? 1 : a == 'b' ? -1 : 0),
      i = KOW.indexOf(((b % 12) + 12) % 12);
    return i < 0 ? koNote(m, 's') : { m, a, p: Math.floor(b / 12 - 1) * 7 + i };
  },
  /** koNm: A hang magyar neve. */
  koNm = (n) => {
    const b = KOH[((n.p % 7) + 7) % 7];
    return n.a == 's' ? b + 'isz' : n.a == 'b' ? { E: 'Esz', A: 'Asz', H: 'B' }[b] || b + 'esz' : b;
  };

/** koStaff: Vonalrendszer rajza a hangokkal. */
function koStaff(N, c, at = -1) {
  const W = Math.max(200, 92 + N.length * 46),
    bot = 86,
    b0 = c == 'g' ? 30 : 18,
    y = (p) => bot - (p - b0) * 5,
    gl = (k, x, yy, s) => `<path d="${KOG[k]}" transform="translate(${x} ${yy.toFixed(1)}) scale(${s})"/>`,
    cy = y(c == 'g' ? 32 : 24);
  let o = '';
  for (let i = 0; i < 5; i++) o += `<rect x="6" y="${bot - i * 10 - 0.5}" width="${W - 12}" height="1"/>`;
  o += c == 'g' ? gl('g', 14, cy - 62 * 0.693, 0.693) : gl('f', 14, cy - 32 * 0.32, 0.32);
  N.forEach((n, i) => {
    const x = N.length == 1 ? W / 2 + 22 : 84 + i * 46,
      v = y(n.p),
      up = n.p < b0 + 4,
      L = n.l || 1,
      cl = n.ok ? 'ok' : n.bad ? 'bad' : i == at ? 'now' : '';
    o += `<g class="${cl}">`;
    for (let p = b0 - 2; p >= n.p; p -= 2) o += `<rect x="${x - 11}" y="${y(p) - 0.6}" width="22" height="1.2"/>`;
    for (let p = b0 + 10; p <= n.p; p += 2) o += `<rect x="${x - 11}" y="${y(p) - 0.6}" width="22" height="1.2"/>`;
    o += `<ellipse cx="${x}" cy="${v}" rx="${L >= 4 ? 7.4 : 6.3}" ry="4.5" transform="rotate(${L >= 4 ? 0 : -20} ${x} ${v})"${L >= 2 ? ' fill="none" stroke="currentColor" stroke-width="2"' : ''}/>`;
    if (L < 4) {
      o += up ? `<rect x="${x + 5}" y="${v - 34}" width="1.4" height="33"/>` : `<rect x="${x - 6.4}" y="${v + 1}" width="1.4" height="33"/>`;
      if (L < 1)
        o += up
          ? `<path d="M${x + 6} ${v - 34}c1 9 11 10 7 23c0-7-3-10-7-12z"/>`
          : `<path d="M${x - 5.6} ${v + 34}c1-9 11-10 7-23c0 7-3 10-7 12z"/>`;
    }
    if (n.a == 's') o += gl('s', x - 22, v - 14, 0.28);
    if (n.a == 'b') o += gl('b', x - 20, v - 19, 0.26);
    if (n.tx) o += `<text x="${x}" y="134" text-anchor="middle">${n.tx}</text>`;
    o += '</g>';
  });
  return `<svg viewBox="0 0 ${W} 140" role="img" aria-label="${N.length > 1 ? N.length + ' hang' : 'Egy hang'} ${c == 'g' ? 'violinkulcsban' : 'basszuskulcsban'}">${o}</svg>`;
}

/** koPno: A zongora rajza a lecke hangterjedelméhez. */
function koPno(lo, hi) {
  const w = [];
  for (let m = lo; m <= hi; m++) if (KOW.includes(m % 12)) w.push(m);
  return `<div class="kopn" style="--n:${w.length}">${w
    .map((m, i) => {
      const n = koNote(m),
        bl = i < w.length - 1 && w[i + 1] - m == 2 ? `<button class="bk" data-k="${m + 1}" style="left:${((i + 1) / w.length) * 100}%" aria-label="${koNm(koNote(m + 1, 's'))}"></button>` : '';
      return `<button class="wk" data-k="${m}" aria-label="${koNm(n)}"><span>${ko.nm || m == 60 ? koNm(n) : ''}</span></button>${bl}`;
    })
    .join('')}</div>`;
}

/** koMel: A mostani dallam eleje kottához. */
function koMel() {
  const A = notesOf('mel')
    .slice()
    .sort((a, b) => a.s - b.s)
    .slice(0, 12)
    .map((x) => ({ m: midT(x.r, 'mel'), l: x.l }));
  if (!A.length) return [];
  while (med(A.map((x) => x.m)) > 76) A.forEach((x) => (x.m -= 12));
  while (med(A.map((x) => x.m)) < 62) A.forEach((x) => (x.m += 12));
  const fl = [5, 10, 3, 8, 1].includes((S.key + SC[S.scale][2]) % 12);
  return A.map((x) => {
    const w = KOW.includes(x.m % 12);
    return { ...koNote(x.m, w ? '' : fl ? 'b' : 's'), l: x.l >= 8 ? 4 : x.l >= 4 ? 2 : x.l >= 2 ? 1 : 0.5 };
  });
}

/** koNext: A következő feladat. */
function koNext() {
  clearTimeout(ko.t);
  const L = KOL[ko.l],
    k = L[2],
    dr = (A) => {
      /* amit elrontottál, az gyakrabban jön elő */
      const B = A.filter((m) => A.length < 2 || m != ko.last),
        T = B.map((m) => 1 + 2 * (ko.W[m] || 0));
      let r = Math.random() * T.reduce((a, b) => a + b, 0),
        i = 0;
      while ((r -= T[i]) > 0 && i < B.length - 1) i++;
      return (ko.last = B[i]);
    };
  ko.i = 0;
  ko.miss = false;
  ko.c = k == 'f' ? 'f' : 'g';
  ko.lo = L[4];
  ko.hi = L[5];
  if (k == 'r') {
    let r;
    do r = pick(KOR);
    while (r == ko.r);
    ko.r = r;
    ko.N = [{ ...koNote(pick([64, 67, 69, 72])), l: r[2] }];
  } else if (k == 's') {
    let p = rnd(5);
    ko.N = [0, 1, 2, 3].map(() => {
      const n = koNote(L[3][p]);
      p = Math.max(0, Math.min(7, p + pick([-2, -1, -1, 1, 1, 2])));
      return n;
    });
  } else if (k == 'd') {
    ko.N = koMel();
    const M = ko.N.map((n) => n.m);
    ko.lo = Math.min(...M, 60);
    ko.hi = Math.max(...M, 71);
    while (!KOW.includes(ko.lo % 12)) ko.lo--;
    while (!KOW.includes(ko.hi % 12)) ko.hi++;
  } else if (k == 'x') {
    const a = pick(['s', 'b']);
    ko.N = [koNote(dr(L[3]) + (a == 's' ? 1 : -1) + (a == 'b' && ko.last == 60 ? 2 : 0) + (a == 'b' && ko.last == 65 ? 2 : 0), a)];
  } else {
    if (k == 'm' && rnd(2)) {
      ko.c = 'f';
      ko.lo = 48;
      ko.hi = 64;
      ko.N = [koNote(dr([48, 50, 52, 53, 55, 57, 59, 60]))];
    } else ko.N = [koNote(dr(L[3]))];
  }
  koDraw();
  koSay(k == 'd' && !ko.N.length ? 'Ebben a részben még nincs dallam. Generálj egy dalt, vagy írj egyet.' : k == 'r' ? 'Hány ütésig tart?' : ko.N.length > 1 ? 'Kezdd a kiemelt hanggal.' : 'Melyik hang ez?');
}

/** koSay: Üzenet a kottaolvasásnál. */
const koSay = (t) => ($('kom').textContent = t),
  /** koPts: A lecke pontjai, 10 pont a teljesített lecke. */
  koPts = () => Math.min(10, ko.pt[ko.l] || 0);

/** koDraw: A feladat kirajzolása. */
function koDraw() {
  const k = KOL[ko.l][2];
  $('kov').innerHTML = ko.N.length ? koStaff(ko.N, ko.c, ko.N.length > 1 ? ko.i : -1) : '';
  {
    const v = $('kov');
    v.scrollLeft = ko.N.length > 4 ? ((84 + ko.i * 46) * 190) / 140 - v.clientWidth / 2 : 0;
  }
  $('kob').innerHTML = k == 'r' ? `<div class="kor">${KOR.map(([, n, v]) => `<button data-kr="${v}"><b>${n}</b><small>${String(v).replace('.', ',')} ütés</small></button>`).join('')}</div>` : ko.N.length ? koPno(ko.lo, ko.hi) : '';
  $('koe').hidden = k == 'r' || !ko.N.length;
  $('kon').textContent = ko.nm ? 'Nevek nélkül' : 'Nevek a billentyűkön';
  $('kop').firstElementChild.style.width = koPts() * 10 + '%';
  $('kop').setAttribute('aria-valuenow', koPts());
}

/** koList: A leckék listája. */
function koList() {
  $('kos').innerHTML = KOL.map((x, i) => `<option value="${i}">${i + 1}. ${x[0]}${(ko.pt[i] || 0) >= 10 ? ' ✓' : ''}</option>`).join('');
  $('kos').value = ko.l;
  $('kot').textContent = KOL[ko.l][1];
}

/** koTone: Egy hang megszólaltatása zongorán. */
function koTone(m, z = 0, d = 0.7) {
  audio();
  const go = () => tone(ac, ko.g || ((ko.g = ac.createGain()), (ko.g.gain.value = 0.8), ko.g.connect(ac.destination), ko.g), m, ac.currentTime + 0.01 + z, d, 'ri_zong', 0.6, 1);
  const r = riLoad('ri_zong');
  if (r && !riZ('ri_zong')) r.then(go);
  else go();
}

/** koPoint: Pont jóváírása vagy levonása, leckeváltás. */
function koPoint(ok) {
  ko.pt[ko.l] = Math.max(0, Math.min(10, koPts() + (ok ? 1 : (ko.pt[ko.l] || 0) >= 10 ? 0 : -1)));
  koKeep();
  const full = koPts() >= 10 && ok && !ko.done;
  if (full) {
    ko.done = true;
    koList();
    toast('Megvan a lecke!');
  }
  return full;
}

/** koHit: Megnyomott billentyű ellenőrzése. */
function koHit(m) {
  koTone(m);
  if (ko.wait || !ko.N.length) return;
  const n = ko.N[ko.i],
    b = document.querySelector(`#kob [data-k="${m}"]`);
  if (m == n.m) {
    n.ok = true;
    n.tx = koNm(n);
    ko.W[m] = Math.max(0, (ko.W[m] || 0) - 1);
    ko.i++;
    if (ko.i < ko.N.length) {
      koDraw();
      return koSay(koNm(n) + ', jó. Jöhet a következő.');
    }
    const f = koPoint(!ko.miss);
    koDraw();
    ko.wait = true;
    koSay(f ? `Ügyes vagy, ez a lecke megvan.${KOL[ko.l + 1] ? ' Jöhet a következő: ' + KOL[ko.l + 1][0] + '.' : ''}` : `${koNm(n)}, jó!`);
    ko.t = setTimeout(
      () => {
        ko.wait = false;
        if ($('ko').hidden) return;
        if (f && KOL[ko.l + 1]) koGo(ko.l + 1);
        else koNext();
      },
      f ? 2200 : ko.N.length > 1 ? 1300 : 750,
    );
  } else {
    ko.miss = true;
    ko.W[n.m] = Math.min(3, (ko.W[n.m] || 0) + 1);
    if (!n.bad) koPoint(false);
    n.bad = true;
    koKeep();
    koDraw();
    const g = document.querySelector(`#kob [data-k="${n.m}"]`),
      w = koNote(m);
    koSay(`Ez ${/^[AEFIOÓÖU]/.test(koNm(w)) ? 'az' : 'a'} ${koNm(w)} volt. A keresett hang: ${koNm(n)}${n.m % 12 == m % 12 ? ', csak másik oktávban' : ''}. Megmutatom a zongorán.`);
    const q = document.querySelector(`#kob [data-k="${m}"]`);
    q && q.classList.add('bad');
    g && g.classList.add('hit');
    return;
  }
}

/** koGo: Egy lecke megnyitása. */
function koGo(i) {
  ko.l = i;
  ko.wait = false;
  ko.done = (ko.pt[i] || 0) >= 10;
  ko.last = null;
  koKeep();
  koList();
  koNext();
}

/** koOpen: A kottaolvasás megnyitása. */
function koOpen() {
  if (on) stop();
  $('ko').hidden = false;
  $('ko').scrollTop = 0;
  document.body.style.overflow = 'hidden';
  koGo(Math.min(KOL.length - 1, ko.l || 0));
  riLoad('ri_zong');
  $('kox').focus();
}

/** koClose: A kottaolvasás bezárása. */
function koClose() {
  clearTimeout(ko.t);
  ko.wait = false;
  $('ko').hidden = true;
  document.body.style.overflow = '';
}
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-ko]')) koOpen();
});
$('kox').onclick = koClose;
$('kos').onchange = (e) => koGo(+e.target.value);
$('kob').addEventListener('pointerdown', (e) => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  ko.pd = performance.now();
  koHit(+b.dataset.k);
});
$('kob').addEventListener('click', (e) => {
  const r = e.target.closest('[data-kr]'),
    k = e.target.closest('[data-k]');
  /* billentyűzetről vagy képernyőolvasóval nincs pointerdown */
  if (k && performance.now() - (ko.pd || 0) > 900) koHit(+k.dataset.k);
  if (!r || ko.wait) return;
  const n = ko.N[0];
  koTone(n.m, 0, n.l * 0.5);
  if (+r.dataset.kr == n.l) {
    n.ok = true;
    const f = koPoint(!ko.miss);
    koDraw();
    koSay(f ? 'Ügyes vagy, ez a lecke megvan.' : 'Jó!');
    ko.wait = true;
    ko.t = setTimeout(
      () => {
        ko.wait = false;
        if ($('ko').hidden) return;
        f ? koGo(ko.l + 1) : koNext();
      },
      f ? 2000 : 800,
    );
  } else {
    if (!ko.miss) koPoint(false);
    ko.miss = true;
    koDraw();
    koSay(`Ez a jel a ${ko.r[1].toLowerCase()} hang, próbáld újra.`);
  }
});
$('koh').onclick = () => {
  let z = 0;
  for (const n of ko.N) {
    koTone(n.m, z, (n.l || 1) * 0.5);
    z += (n.l || 1) * 0.5;
  }
};
$('kon').onclick = () => {
  ko.nm = !ko.nm;
  koKeep();
  koDraw();
};
$('ko').addEventListener('keydown', (e) => {
  if (e.key == 'Escape') koClose();
  e.stopPropagation();
});
