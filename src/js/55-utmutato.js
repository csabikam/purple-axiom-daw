/* használati útmutató: feladatok szerint, mindegyikhez lépések és egy gomb, amely odavisz */

/** utK: Odagörget a Kezdés lap egy részéhez, és kiemeli. */
const utK = (m, id) => {
  go('kezdes');
  kmSet(m);
  setTimeout(() => {
    const e = $(id);
    if (!e) return;
    const d = e.closest('details');
    if (d) d.open = true;
    if (e.tagName == 'DETAILS') e.open = true;
    const y = e.getBoundingClientRect().top + scrollY - $('topb').offsetHeight - 14;
    scrollTo(0, Math.max(0, y));
    e.classList.add('utp');
    setTimeout(() => e.classList.remove('utp'), 2600);
  }, 60);
};
const UTG = [
  [
    'Rögtön egy kész dalt szeretnék',
    [
      'A Kezdés lapon válaszd a Generálást, aztán a műfajt és a hosszt.',
      'Nyomd meg a nagy gombot. A dal azonnal szól.',
      'Ha nem tetszik, nyomd meg újra. A Jó és a Nem jó gombokból az app megtanulja, mit szeretsz.',
    ],
    'Megmutatom',
    () => utK('gen', 'kmd'),
  ],
  [
    'Van egy dallam a fejemben',
    [
      'Az Ötleteknél koppints a Dúdolásra, és dúdold el, egyszerre egy hangot.',
      'Hallgasd meg, jól értettem-e.',
      'A „Dal ebből” teljes dalt épít köré.',
    ],
    'Dúdolok',
    () => hmOpen(),
  ],
  [
    'Fülbemászó dallamot szeretnék',
    [
      'Az Új dallam gomb négy friss, egymástól különböző dallamot ad.',
      'Válassz hosszt, oktávot és hangszert. A csúszkákkal egyszerűbb vagy meglepőbb lesz.',
      'Ha két perc múlva is el tudod dúdolni, az jó dallam. Kérhetsz rá emlékeztetőt is.',
    ],
    'Fülbemászó',
    () => fmOpen(),
  ],
  [
    'Szép akkordokat keresek',
    [
      'Az Akkordkeresőben válassz alaphangot, skálát, és 4 vagy 8 akkordot.',
      'Ami tetszik, azt rögzítsd. Az „Új akkordok” csak a többit cseréli.',
      'Kérj rá dallamot, és mentsd el az ötletet, vagy építs belőle dalt.',
    ],
    'Akkordkereső',
    () => akOpen(),
  ],
  [
    'Magam raknám össze',
    [
      'A Nulláról úton négy lépés van: dob, basszus, akkordok, dallam.',
      'Mindegyiknél kérhetsz egy kész ötletet, választhatsz a listából, vagy megírhatod.',
      'Ha jól szól a loop, a „Dal ebből a loopból” gomb teljes dalt csinál belőle.',
    ],
    'Nulláról',
    () => utK('zero', 'kmd'),
  ],
  [
    'Jammelni szeretnék',
    [
      'A Jam lapon indítsd el a mostani dalt, vagy csak a dobot.',
      'Az ütőpárnák mind a dal hangnemében szólnak, nem tudsz mellényúlni.',
      'A „+ Réteg” felveszi, amit játszol, és körben szól tovább. Jöhet rá a következő.',
      'A Jelenet fülön részeket váltogathatsz, és abból is dal lehet.',
    ],
    'Ütőpárnák',
    () => {
      go('kezdes');
      kmSet('jam');
      jpOpen();
    },
  ],
  [
    'Felvettem valamit zongorán vagy gitáron',
    [
      'Az Ötleteknél nyisd meg a Hangszerfelvételt, és válaszd ki a fájlt. Legfeljebb fél perc fér bele.',
      'Hallgasd vissza, jól értettem-e. Egyetlen hangszerrel, zaj nélkül a legpontosabb.',
      'Építs belőle dalt, vagy tedd minden hangját külön sávra.',
    ],
    'Hangszerfelvétel',
    () => hmOpen(true),
  ],
  [
    'Van egy loopom, azt tenném a dalba',
    [
      'A Loop ablakban válaszd ki a hangfájlt.',
      'Az app felismeri a tempóját, és a dalodhoz nyújtja. A hangmagasság megmarad.',
      'Ha furcsán gyors vagy lassú, állíts más ütemszámot.',
    ],
    'Loop',
    () => lqOpen(),
  ],
  [
    'Gazdagabb hangzást szeretnék',
    [
      'A Mixerben a hangszer alatt nyomd meg a „+ Második hang” gombot.',
      'Válaszd ki, mi szóljon alatta. Zongora alá jól illik egy lágy szőnyeg.',
      'A csúszkával állítsd be, mennyire hallatsszon.',
    ],
    'Mixer',
    () => {
      go('mixer');
      setTimeout(() => $('snd').scrollIntoView({ block: 'start' }), 80);
    },
  ],
  [
    'Megtanulnék kottát olvasni',
    [
      'A Kottaolvasás három hanggal kezdődik, és leckénként bővül.',
      'Nézd meg a hangot a vonalakon, és nyomd meg a zongorán.',
      'A végén a saját dalod dallamát is kottából játszhatod.',
    ],
    'Kottaolvasás',
    () => koOpen(),
  ],
  [
    'Ráénekelnék a dalra',
    [
      'Tegyél be fülhallgatót, hogy a zene ne kerüljön a felvételre.',
      'Válaszd ki, melyik részre énekelsz, és nyomd meg a Felvétel gombot.',
      'Az app a dal hangneméhez igazítja a hangodat. Kérhetsz duplázást, harmóniát vagy robothangot is.',
    ],
    'Énekes sáv',
    () => enOpen(),
  ],
  [
    'Változtatnék a dalon',
    [
      'A Kezdés lap alján a Finomításnál kérj sötétebb vagy energikusabb hangulatot, másik dallamot vagy szerkezetet.',
      'A Sávoknál zárold, ami tetszik. Új generálásnál az megmarad.',
      'Ha elrontottál valamit, fent a Vissza gomb lépésenként visszahozza.',
    ],
    'Finomítás',
    () => utK('gen', 'fin'),
  ],
  [
    'Szóljon jobban',
    [
      'A Mixerben a „Keverés ellenőrzése” megmondja, mi túl hangos vagy túl halk, és egy gombbal kijavítja.',
      'Kézzel is állíthatod: a csúszka a hangerő, a Szóló csak azt az egy hangszert hagyja szólni.',
    ],
    'Mixer',
    () => {
      go('mixer');
      setTimeout(() => scrollTo(0, 0), 60);
    },
  ],
  [
    'Saját MIDI-ket használnék',
    [
      'A böngészőben a „Csomag betöltése” gombbal adj be zipet vagy .mid fájlokat.',
      'Szűrj műfajra, hangnemre, tempóra, és a háromszöggel hallgass bele.',
      'A Betölt gomb a mostani dalba teszi.',
    ],
    'Böngésző',
    () => brOpen('midi'),
  ],
  [
    'Elmenteném vagy letölteném',
    ['A Dal fülön adj nevet a dalnak, és nyomd meg a Mentést.', 'Ugyanitt töltheted le MP3, WAV vagy MIDI fájlként.'],
    'Dal fül',
    () => {
      go('dalok');
      setTimeout(() => {
        const e = [...document.querySelectorAll('h2')].find((x) => /Library/.test(x.textContent));
        if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY - $('topb').offsetHeight - 14);
      }, 80);
    },
  ],
  [
    'Videót csinálnék a dalból',
    ['A Dal fülön, a Zenélő videónál válassz látványt, alakot és hosszt.', 'A Videó készítése gomb után nézd meg, majd töltsd le.'],
    'Zenélő videó',
    () => {
      go('dalok');
      setTimeout(() => scrollTo(0, $('vdo').getBoundingClientRect().top + scrollY - $('topb').offsetHeight - 14), 80);
    },
  ],
];
const UTF = [
    ['Kezdés', 'innen indul minden: új dal, jam, finomítás'],
    ['Dallam', 'a dallam hangjai, rácson rajzolva'],
    ['Dobok', 'dobritmus és dobkészlet'],
    ['Basszus', 'a mély szólam és a hangja'],
    ['Szinti', 'a hangszerek hangszíne'],
    ['Mixer', 'hangerők, effektek, térbeli elhelyezés'],
    ['Dal', 'a részek sorrendje, mentés, letöltés'],
  ],
  UTS = [
    ['Loop', 'rövid, körbe ismétlődő zenerész.'],
    ['Ütem', 'a zene lépése, általában négy dobbanás.'],
    ['BPM', 'a tempó: hány dobbanás jut egy percre.'],
    ['Skála', 'azok a hangok, amelyek jól szólnak együtt. Az app végig ebben tart.'],
    ['Akkord', 'több hang egyszerre, ez adja az érzést a dallam alá.'],
    ['Drop', 'a dal csúcspontja, ahol minden berobban.'],
    ['Sáv', 'egy hangszer a dalban, külön hangerővel.'],
  ],
  UTH = [
    [
      'Nem hallok semmit',
      'Nézd meg a telefon médiahangerejét és azt, hogy nincs-e némítva. iPhone-on az oldalsó némító kapcsoló is számít.',
    ],
    ['Nem látom az összes fület', 'Egyszerű nézetben vagy. A Kezdés lap alján a „Mutasd az összes funkciót” gomb előhozza őket.'],
    ['Nem ad mikrofont', 'A Claude telefonos appja nem engedi. Tölts be egy hangfelvételt, vagy használd a webes változatot.'],
    ['Akadozik a hang', 'Zárj be más appokat, és kapcsolj ki néhány sávot a Mixerben.'],
  ];

/** utOpen: A használati útmutató megnyitása. */
function utOpen() {
  $('utl').innerHTML = UTG.map(
    ([t, L, b], i) =>
      `<details class="ac"${i ? '' : ' open'}><summary><b>${t}</b></summary><div class="acb"><ol>${L.map((x) => `<li>${x}</li>`).join('')}</ol><button data-ut="${i}" class="main">${b}</button></div></details>`,
  ).join('');
  const dl = (A) => A.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('utf').innerHTML = dl(UTF);
  $('uts').innerHTML = dl(UTS);
  $('uth').innerHTML = dl(UTH);
  $('ut').hidden = false;
  $('ut').scrollTop = 0;
  document.body.style.overflow = 'hidden';
  $('utx').focus();
  try {
    localStorage.setItem('axiom-utmutato', '1');
  } catch (e) {}
  utNew();
}

/** utClose: A használati útmutató bezárása. */
function utClose() {
  $('ut').hidden = true;
  document.body.style.overflow = '';
}
/* amíg nem nyitotta meg senki, a gomb kiemelt */

/** utNew: Az útmutató gombjának kiemelése első alkalommal. */
function utNew() {
  let z = false;
  try {
    z = !localStorage.getItem('axiom-utmutato');
  } catch (e) {}
  $('utb').classList.toggle('new', z);
}
$('ut').addEventListener('click', (e) => {
  const i = e.target.dataset.ut;
  if (i != null) {
    utClose();
    UTG[+i][3]();
  }
});
$('utx').onclick = utClose;
$('ut').addEventListener('keydown', (e) => {
  if (e.key == 'Escape') utClose();
  e.stopPropagation();
});
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-uto]')) utOpen();
});
