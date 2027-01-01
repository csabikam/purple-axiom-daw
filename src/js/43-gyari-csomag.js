/* név|lábdob|pergő|taps|cin|nyitott cin|a második ütem vége: k lábdob, s pergő, h cin, c taps, d lábdob nélkül */
const GYR = {
  house: `Pincelejárat|x...x...x...x...||....x.......x...|o.oxo.oxo.oxo.ox|..x...x...x...x.|k
Napfelkelte a tetőn|x...x...x...x...||....x.......x...|x.o.x.o.x.o.x.o.|..x...x...x...x.|h
Fapadló|x...x...x...x..x|.......o.o......|....x.......x...|oxo.oxo.oxo.oxox|..x...x...x...x.|s
Chicagói gép|x...x...x...x...|....x..x....x...|............x...|xoxoxoxoxoxoxoxo|......x.......x.|c
Hajnali büfé|x...x...x..xx...||....x.......x..o|..ox..ox..ox..ox|..x...x...x...x.|k
Tükörgömb|x...x...x...x...||....x.......x...|x.xxx.xxx.xxx.xx|..x...x...x...x.|h
Oldalra billen|x...x...x...x...|...o......o..o..|....x.......x...|..x..ox...x..ox.|..........x.....|s
Meleg lemez|x...x...x...x.o.||....x.......x...|o.x.o.xoo.x.o.xo|......x.......x.|d`,
  techno: `Vasöntöde|x...x...x...x...||............x...|..x...x...x...x.|..x...x...x...x.|h
Éjszakai műszak|x...x...x...x...||....x.......x...|xoxoxoxoxoxoxoxo||d
Alagútfúró|x..ox..ox..ox..o|||..x...x...x...x.|..............x.|k
Hideg beton|x...x...x...x...|......o..o....o.||oxoxoxoxoxoxoxox|..x...x...x...x.|s
Tizenhatodos futószalag|x...x...x...x...||....x.......x...|xxxxxxxxxxxxxxxx|..x...x...x...x.|d
Szikrakisülés|x...x...x.x.x...||.......x......x.|..xo..xo..xo..xo||c
Transzformátorház|x...x...x...x...|...x..x...x..x..||o.o.o.o.o.o.o.o.|..x...x...x...x.|s
Robotkar|x...x...x...x..x||....x.......x...|..xx..xx..xx..xr||h`,
  dub: `Ködlámpa|x...x...x...x...||....o.......o...|..x...x...x...x.||d
Nedves beton|x...x...x...x...|...........o....|....o.......o...|..x...x...x...x.||m
Kikötői daru|x...x...x...x...|......o.........||..o...o...o...o.|..........o.....|d
Távoli állomás|x...x...x...x...||............o...|o.x.o.x.o.x.o.x.||h
Hajnali csarnok|x...x...x...x...|...o.......o....||..x...x...x..ox.|..............o.|m`,
  minim: `Tűhegy|x...x...x...x...||....o.......o...|..x...x...x...x.||h
Halk lépcsőház|x...x...x...x...|.......o......o.|............x...|..xo..x...xo..x.||s
Csepegő csap|x...x...x...x...|...o......o.....|....x.......x...|o.x...x.o.x...xo||k
Papírvágó|x...x...x..x....||....x.......x...|..x..ox...x..ox.|..............o.|c
Üres galéria|x...x...x...x...|......o...o.....||o.o.x.o.o.o.x.o.||d
Három lépés oldalra|x..x..x.x...x...||....x.......x...|..x...x...x...x.||h
Zsebóra|x...x...x...x...|..o..o..o..o..o.||....x.......x...||s
Neoncső zúg|x...x...x...x.o.||....x..o....x...|.ox..ox..ox..ox.||k`,
  melt: `Távoli vihar|x...x...x...x...||............x...|..x...x...x...x.||d
Lassú dagály|x...x...x...x...||....x.......x...|o.x.o.x.o.x.o.x.|..............x.|h
Csillagtérkép|x...x...x...x...|.......o.......o|....x.......x...|..xo..xo..xo..xo||s
Fekete tó|x...x...x...x...|...o..o....o..o.||x.o.x.o.x.o.x.o.|..x...x...x...x.|k
Hosszú árnyék|x...x...x...x...||....x.......x...|..xx..xx..xx..xx||d
Harang a ködben|x...x...x..xx...||............x..o|o.x.o.x.o.x.o.x.|......x.......x.|c
Utolsó komp|x...x...x...x...|......o......o..|....x.......x...|xoxoxoxoxoxoxoxo||h
Északi fény|x...x...x...x...||....x.......x...|..x...x...x..ox.|..x...x...x...x.|k`,
  prog: `Nyitott országút|x...x...x...x...||....x.......x...|o.xoo.xoo.xoo.xo|..x...x...x...x.|h
Reggeli pára|x...x...x...x...|.......o........|....x.......x...|x.o.x.o.x.o.x.o.|..............x.|s
Kilátó|x...x...x...x..o||....x.......x...|..xo..xo..xo..xo|..x...x...x...x.|k
Vonatablak|x...x...x...x...|...o...o...o...o|....x.......x...|xoxoxoxoxoxoxoxo||d
Tengerszint|x...x...x...x...||....x.......x...|..x...x...x...x.|......x.......x.|h
Mély levegő|x...x...x...x...||............x...|o.x.o.x.o.x.o.x.||c
Aranyóra|x...x...x.o.x...||....x.......x...|xxoxxxoxxxoxxxox|..x...x...x...x.|k
Parti út|x...x...x...x...|......o..o......|....x.......x...|..xx..x...xx..x.|..x...x...x...x.|s`,
  trance: `Csúcsidő|x...x...x...x...||....x.......x...|xoxoxoxoxoxoxoxo|..x...x...x...x.|d
Szárnyalás|x...x...x...x...|...........o....|....x.......x...|x.xxx.xxx.xxx.xx|..x...x...x...x.|h
Lézerszövet|x...x...x...x...|..............o.|....x.......x...|o.o.o.o.o.o.o.o.|..x...x...x...x.|s
Napkitörés|x...x...x...x...|.............oxx|....x.......x...|xoxxxoxxxoxxxoxx|..x...x...x...x.|d
Végtelen híd|x...x...x...x...|.......o......o.|....x.......x...|..xo..xo..xo..xo|..x...x...x...x.|k
Fénysebesség|x...x...x...x.x.||....x.......x...|oxoxoxoxoxoxoxox|..x...x...x...x.|h`,
  trapn: `Éjféli kocsisor|x.....x...x.....|........x.......||x.x.x.x.x.x.rrx.||k
Arany lánc|x.........x..x..|........x.......||x.x.x.xxx.x.x.t.||h
Hideg telefon|x..x......x.....|........x.......|........x.......|x.x.rrx.x.x.x.x.||k
Üres parkoló|x.............x.|........x.......||x.x.x.x.x.t.x.rr|......x.........|s
Füst a tükörben|x.....x..x......|........x.....o.||xoxoxoxoxoxoxoxo||h
Kamera a sarkon|x..x..x.........|........x.......||x.x.x.x.t.x.x.xx||k
Lassú lift|x.........x.....|........x.......|........x.......|x...x...x...x.r.|......x.........|c
Gyémántpor|x.x.......x...x.|........x.......||xxx.xxx.x.x.t.t.||h`,
  drill: `Déli part|x..x......x..x..|........x.....x.||x..x..x.x..x..x.||h
Szürke tömb|x.....x....x....|........x.......||x..x..x.x..x.rx.||k
Kapucni|x....x....x.....|........x.....x.||x..x..xxx..x..x.||s
Bezárt kapu|x..x.........x..|........x......o||x.x..x.x..x.t.x.||h
Hosszú busz|x.........x.....|........x..x....||x..x..x.x..xr.x.||k
Neon a pocsolyában|x..x..x.........|........x.....x.|........x.......|x..x..x.x..x..rr||h`,
  boom: `Poros tasak|x......x..x.....|....x.......x..o||x.o.x.o.x.o.x.o.||k
Lépcsőház 93|x..x....x.x.....|....x..o....x...||x.x.x.x.x.x.x.x.||s
Zsebre tett kéz|x.......x.x....o|....x.......x...||x.oxx.oxx.oxx.ox||k
Kazetta B oldal|x.x....x..x.....|....x....o..x...||x.x.x.x.x.x.x.x.|..............x.|s
Rágógumi|x.....x...xx....|....x.......x..o||xoxoxoxoxoxoxoxo||k
Kőfal|x.........x.x...|....x..o.o..x...||x.o.x.o.x.o.x.o.|......x.........|s
Sarki bolt|x..x..x...x.....|....x.......x...|....x.......x...|x.x.x.x.x.x.x.xo||k
Metrópótló|x......xx.x.....|....x.......x.o.||x.ooxxooxxoox.oo||s`,
  lofih: `Esős ablak|x.........x.....|....x.......x...||x.o.x.o.x.o.x.o.||h
Kihűlt tea|x..x......x.....|....x.......x..o||o.x.o.x.o.x.o.x.||s
Macska a párkányon|x......x..x.....|....x.......x...||x.oxo.oxx.oxo.ox||k
Vasárnap délután|x.....x...x.....|....x.......x...|............o...|x...x...x...x...|......o.........|h
Régi füzet|x.x.......x.....|....x..o....x...||oxoxoxoxoxoxoxox||s
Takaró alatt|x.........xx....|....x.......x...||x.o.x.ooo.o.x.o.||k
Lámpafény|x.......x.x.....|....x.......x..o||x.x.x.x.x.x.x.x.|..............o.|h
Csendes könyvtár|x..o......x.....|....o.......x...||o.o.o.o.o.o.o.o.||s`,
  afrob: `Lagosi este|x...x...x...x...|...x..x...x.....||x.oox.oox.oox.oo|..............x.|k
Homokos lábak|x.....x...x.....|...x......x.x...||xoooxoooxoooxooo||s
Piactér|x...x.....x.x...|...x..x.....x...||x.xox.xox.xox.xo|......x.........|k
Tengerparti büfé|x..x....x.....x.|......x.....x...|...x......x.....|xoxoxoxoxoxoxoxo||h
Mangófa|x.......x.....x.|...x..x...x.x...||o.xoo.xoo.xoo.xo||k
Délutáni szél|x...x...x...x..x|...x......x.....|............x...|xooxooxoxooxooxo||s
Esti dobkör|x.....x.x.....x.|...x..x...x.....|...o......o.....|x.x.x.x.x.x.x.x.|..x.......x.....|c
Körtánc|x..x..x...x.....|......x...x.x...||xoxxoxxoxoxxoxxo||k`,
  brk: `Törött korlát|x.x.......xx....|....x..o.o..x..o||x.x.x.x.x.x.x.x.||s
Raktárépület|x..x......x.....|....x.......x...||xoxoxoxoxoxoxoxo|......x.......x.|k
Körhinta|x......x..x.....|....x..o.x..x...||x.oxx.oxx.oxx.ox||s
Gyorsforgalmi|x.x...x...x.....|....x.......x..x||x.x.x.x.x.x.x.x.|..............x.|h
Üvegszilánk|x.....x..xx.....|....x.o.....x.o.||oxoxoxoxoxoxoxox||k
Ugróiskola|x..x....x.x.....|....x..x....x...|....x.......x...|..x...x...x...x.|......x.......x.|s`,
  jazz: `Füstös klub|o.........o.....|......o........o||x...x.xox...x.xo||s
Séta a vízparton|o.......o.......|.......o......o.||x...x.x.x...x.x.|....x.......x...|s
Kései vonat|x.........o.....|....o.......o..o||x..xx..xx..xx..x||s
Bársonyfüggöny|o...o...o...o...|......o...o.....||x...x.xox...x.xo|....o.......o...|h
Macskaköves tánc|x.....o...x.....|...o..o....o..o.||x.o.x.o.x.o.x.o.||s
Hajnali szóló|o...............|....o..o....o...||x...x..xx...x..x||h`,
  neo: `Halk vallomás|x......x..x.....|....x.......x..o||xooxxooxxooxxoox||k
Meleg lakás|x..x......xx....|....x..o....x...||x.oxx.oxx.oxx.ox||s
Lassú tánc|x.........xx....|....x.......x.o.||xoxoxoxoxoxoxoxo||h
Késve érkezem|x......xx.......|....x..o.o..x...|....o.......o...|x.xox.xox.xox.xo||s
Gyertyák|x.....x...x..x..|....x.......x...||o.x.o.x.o.x.o.x.|......o.........|k
Vasárnapi lemez|x..o....x.x.....|....x....o..x..o||xxoxxxoxxxoxxxox||s`,
  regg: `Tengerparti út|x...x...x...x...|...x..x....x..x.||x.x.x.x.x.x.x.x.||s
Forró aszfalt|x...x...x...x...|...x..x....x..x.|............x...|xoxoxoxoxoxoxoxo||h
Neonpálmák|x...x...x..xx...|...x..x....x..x.||..x...x...x...x.|......x.......x.|k
Hátsó udvar|x.......x.......|...x..x....x..x.||x.ox.ox.x.ox.ox.||s
Sziesztaidő|x...x...x...x...|...x......x...x.|......x.........|o.x.o.x.o.x.o.x.||c
Éjszakai piac|x...x..xx...x...|...x..x....x..x.|....o.......o...|xooxxooxxooxxoox||s`,
};
/* basszus: 0 alaphang, 1 terc, 2 kvint, 3 szeptim, 4 oktáv; - kitart, . szünet; a-e ugyanez rácsúszva */
const GYB = {
  house: `Gumikerék|..0...0...0-.03.;..0...0...0-.42.
Ugró labda|0..0..4...0.4.2.;0..0..4...3.2.0.
Pincebasszus|0..00..3..0.0.4.;0..00..3..2.3.0.
Esti séta|0--.0.2.3--.2.0.;0--.0.2.3--.4-3.
Olajos lánc|..00..0...00..3a;..00..0...33..2a`,
  techno: `Gördülő kő|.000.000.000.000
Alagsori motor|..0...0...0...0.;..0...0...0..00.
Vontatókötél|.00..00..00..003;.00..00..00..000
Síndobogás|0.00.00.0.00.03.
Fúrófej|..00..00..00..4a`,
  dub: `Mélyvízi bója|..0...0.....0.0.;..0...0...0.....
Hosszú árnyék|0-....0-....3-..;0-....0-......2.
Alagsori pára|......0...0.....;......0...0...3.
Lassú dagály|0--...0-......0.`,
  minim: `Lábujjhegyen|0.....0...3.....;0.....0.....2.0.
Kopogtatás|..0..0....0..3..
Kis kavics|0..0......0..4..;0..0......3..2..
Csendes lépés|......0...0.....;......0...0..3a.
Gombostű|0.0....0..0....3`,
  melt: `Mély hullám|.000.000.000.000;.000.000.000.004
Sötét folyosó|..0-..0-..0-..0-;..0-..0-..0-..4-
Szívverés|0-..0-..0-..0-3a
Holdjárás|.00..00..00.0.4a
Fenékáram|..000.0...000.3.`,
  prog: `Hosszú táv|..0-..0-..0-..0-;..0-..0-..3-..2-
Lejtő|0-.0..0-.0..3-2-;0-.0..0-.0..4-3-
Sima aszfalt|.0.0.0.0.0.0.0.4
Kompátkelés|0--...0-0--...3a;0--...0-0--...2a
Kora reggel|..0..0....0..04.`,
  trance: `Ellenütem|..0...0...0...0.
Háromszoros vágta|.000.000.000.000;.000.000.000.044
Oktávugrás|..0.4.0...0.4.0.;..0.4.0...3.4.3.
Emelkedő|.00..00..00..04e`,
  trapn: `Mély csúszás|0-----0---0--c--;0-----0---0---e-
Remegő szélvédő|0---------0--0--;0---------3--c--
Lassú süllyedés|0--0------0-----;0--0------0---d-
Nehéz ajtó|0-------------2-;0-----0-------e-
Kettős ütés|0.0-------0---3a`,
  drill: `Csúszós kanyar|0--0------e--c--;0--0------2--d--
Hullámlemez|0-----e----c----;0-----2----d----
Sikátor|0----0----e---b-;0----0----2-----
Fékcsikorgás|0--0--e------c--`,
  boom: `Állj meg a sarkon|0-.....0..0-.3.4;0-.....0..0-.2.0
Bólogatós|0--0....0-2-..3.;0--0....0-2-..4.
Nagybőgős|0-..2-..3-..2-..;0-..2-..4-..3-..
Vastag zsinór|0-...0..3-0-....
Hátsó ülés|0-0....3..2-0...`,
  lofih: `Puha szék|0-----..2-....0.;0-----..3-....2.
Lassú eső|0--.....0-..2-..
Öreg nagybőgő|0-..0-..2-..3-..;0-..0-..3-..2-..
Félálom|0-------..0.2-..;0-------..3-....`,
  afrob: `Ringó csípő|0..0..2...3.2...;0..0..2...4.3...
Folyóparti|0-....0-..3-2-..
Napernyő|0..2..3...2.0...;0..2..4...3.2...
Lágy hullám|0-.0....0-.2..3.
Hátradőlve|..0...0.3...2.0.`,
  brk: `Kábelköteg|0-..0..0..3-....;0-..0..0..2-..4.
Szakadt hangfal|0---..0-..0---c-
Kerülőút|0-0....3..0-2...
Fordulat|0-.0....4-.3..2.`,
  jazz: `Sétáló basszus|0-..1-..2-..3-..;0-..2-..3-..2-..
Lépcsőn lefelé|0-..3-..2-..1-..;0-..1-..2-..1-..
Két ütés|0---....2---....;0---....2---..3.
Kanyargós|0-..2-.10-..2-..;0-..3-.24-..3-..`,
  neo: `Mély ölelés|0-----.0..2-..3.;0-----.0..3-..4.
Húzós láb|0--0...2-..0....;0--0...3-..2....
Sóhaj|0-------..0-3-2-
Félrelépés|0-..0..3-...2.0.;0-..0..4-...3.2.`,
  regg: `Három meg három|0--0--0-0--0--0-;0--0--0-2--2--3-
Guruló hullám|0..0..0.0..0..0.;0..0..0.3..3..2.
Hosszú part|0-----0-0---0---;0-----0-2---3---
Pálmaárnyék|0...0..00...0..3`,
};
/* dallam: 1-7 a moll skála foka, z y x w: 7 6 5 4 lent, a b c d e: 8 9 10 11 12; négy ütem, nyolcadokban */
const GYD = {
  house: `Integetés|5..3..5.4..3..1.5..3..5.7..5..4.
Kávézóterasz|1.3.5-..4.3.1-..1.3.5-..7.5.4-..
Piros szoknya|5.5..4.3-.1..3..5.5..4.7-.5..3..`,
  techno: `Riasztófény|1...1..3....1...1...1..3....z...
Monoton jel|5..5..5.5..5..4.5..5..5.5..5..3.
Fémhang|1.1..1..3.1..1..1.1..1..4.3..1..`,
  dub: `Távoli jel|..5..............3..............
Csepp a csőben|....1......5........4...........
Irányfény|......3.5.............1.........`,
  minim: `Két szó|1......3........1......z........
Kapucsengő|..5...4.......3...5...4.......1.
Papírhajó|1..5......4..3..1..5......3..z..`,
  melt: `Csillaghullás|5--3--1-7--5--3-6--5--3-4--3--z-
Éjjeli vonat|1-3-5-a-7---5---1-3-5-7-6---5---
Üzenet a palackban|a--7-5--6--5-3--4--3-1--3---z---
Utolsó fény|5---4-3-1-------5---4-3-7-------
Végtelen lépcső|1.3.5.7.3.5.7.a.z.2.4.6.z.2.5.7.
Mély kút|1-----3-z-------1-----4-3-------`,
  prog: `Hazafelé|3--4--5-5---3---4--3--1-1-------
Tágas égbolt|5---7-a-7-5-4---3---5-4-3-1-----
Gyertyafény|1--3--5-4--3--1-z--1--3-1-------
Ablaknyitás|5-5-7--5--4-3---4-4-5--3--1-z---
Vitorla|a---7---5---4-3-5---4---3-------`,
  trance: `Kitárt karok|5.5.7.a.7.5.4.3.4.4.5.7.5.4.3.1.
Szivárványhíd|a--7--5-6--5--3-4--5--6-7---5---
Zuhanás felfelé|1-3-5-7-a-7-5-3-1-4-6-a-b-7-5-4-
Ezer lámpás|5---a---7-5-4-5-6---a---7-------`,
  trapn: `Kihalt utca|5.4.3---5.4.1---5.4.3---6.5.4---
Zenélő doboz|a.7.5.3.a.7.5.3.a.6.5.3.7.6.5.2.
Fekete autó|1..1..3..1..z...1..1..3..5..4...
Hideg csengő|5-------3-1-------------4-3-z---`,
  drill: `Lefolyórács|1.1.3---1.1.z---1.1.3---5.4.3---
Szirénák messze|5---4---3---4-3-1---z---1-------
Rács mögött|a..7..5.6..5..3.a..7..5.4..3..1.`,
  boom: `Fütyülő szomszéd|5-3-4-1-..3-1-..5-3-4-7-..5-4-..
Zongora a pincében|1-3---5-4-3-1---1-3---7-5-4-3---
Régi mozi|a---7-5-4---5---a---7-5-3-------`,
  lofih: `Levél a zsebben|5--4--3-1-------4--3--1-z-------
Párás szemüveg|3-5-7---5-3-4---3-5-7---a-7-5---
Csendes kikötő|1---3---5-----4-3---1---z-------
Papírsárkány|5-7-5-4-3---1---4-5-4-3-1-------`,
  afrob: `Nevetés a parton|5.5.4.3..1.3..4.5.5.4.7..5.4..3.
Kagylófüzér|1.3.4.5...5.4.3.1.3.4.7...5.4.3.
Naplementetánc|5..4..3.4..3..1.5..4..3.7..5..4.`,
  brk: `Szétszórt fények|5-..4-3-....1-..5-..4-7-....5-..
Fordított idő|a--..7--..5--.4.a--..7--..4--.3.`,
  jazz: `Kérdő pillantás|..5-4.3.5...2-..1-..3.4.5-..7.5.
Elmosódott arcok|.5.7a-..7.5.4-...4.57-..5.4.3-..
Éjfél után|3.4.5-7.....5.4.3-..2.3.1-......
Kabát a széken|.1.35.7.a--.7.5..4.5.4.3.2--....`,
  neo: `Lágy ígéret|5.5434..3.1-..3.4.4345..7.5-....
Ujjhegyek|..34.5.75.4.3.....34.5.7a.7.5...
Halvány fény|5--43.1...3.4.5.5--43.1...z.1...
Két szoba|1.3.4543..1.3...1.3.4574..5.4...`,
  regg: `Integető tenger|5.4.3..35.4.3...4.3.1..14.3.1...
Sós levegő|3..3..4.5..4..3.1..1..3.4..3..1.
Csillagos strand|5..7..5.4.3.1...5..7..a.7.5.4...
Utolsó nyár|1.1.3.4.3..1....1.1.3.5.4..3....`,
};
/* akkordmenet: a moll fokai; 7 vagy 9 a színezés */
const GYA = {
  house: `Meleg fények|1:7 4:7 1:7 5:7
Félhomályos bár|1:9 6:7 4:7 5:7
Gospel a pincéből|6:7 7 1:7 1:7
Nyári terasz|4:7 5:7 1:7 3:7
Csillárfény|1:7 3:7 6:7 3:7|20202020
Táncparkett|1:7 4:7 7 5:7|01010101
Lemezjátszó|1:7 5:7 1:7 6:7|20020020`,
  techno: `Egyetlen gondolat|1 1 1 1
Hideg fordulat|1 1 6 1
Ipari köd|1 1 7 7`,
  dub: `Egy akkord, végtelen tér|1:9 1:9 1:9 1:9|00010000
Ködkürt|1:9 1:9 4:7 4:7|00010010
Hátsó udvar|1:7 1:7 1:7 7|01000000`,
  minim: `Félbehagyott mondat|1:7 1:7 4:7 1:7
Két szín|1:9 1:9 6:7 6:7`,
  melt: `Nagy érzés|1 6 3 7
Sötét szárnyak|1 6 4 5
Lebegés|6:7 7 1:9 1:9
Hosszú búcsú|1 3 7 4
Megérkezés|4 6 1 7
Újrakezdés|6 1 7 5|40004000
Távoli part|6 7 1 1|20202020
Tükörtenger|1:9 5:7 6:7 7|30030020`,
  prog: `Nyílt tenger|1:9 6:7 3:7 7
Hajnali pálya|6:7 3 7 1
Visszatérés|1:7 7 6:7 7
Tisztás|3:7 7 4:9 6:7
Kitartó remény|6 7 1 4|20202020
Hulló levelek|6 7 5 6
Szabadesés|4 1 3 7|20202020`,
  trance: `Himnusz|6 7 1 3
Könnyes fények|1 6 3 7
Csúcstámadás|4 6 7 1
Napfelkelte|6 3 7 4
Tárt kapuk|1 7 6 3|20202020
Hegytető|6 7 1 5|11111111`,
  trapn: `Sötét szoba|1 1 6 5
Fenyegetés|1 6 1 5
Távoli kórus|1 4 6 5
Két lépcső|6:7 5:7
Sötét kabát|1:9 6:7 4:7 5:7`,
  drill: `Szürke ég|1 6 4 5
Hátrapillantás|1 1 4 6`,
  boom: `Bakelitpor|1:9 4:7 1:9 5:7
Füstös szoba|4:7 1:7 6:7 5:7
Sarki lámpa|1:7 7 6:7 5:7`,
  lofih: `Elázott jegyzet|4:9 5:7 1:9 1:9
Kinti neszek|6:7 5:7 1:7 3:7
Halk nosztalgia|1:9 4:9 7:7 3:7
Pihenő|3:7 6:7 4:7 5:7
Esti ablak|6:9 5:7 1:9 1:9|80000000`,
  afrob: `Ringatózás|1:7 4:7 5:7 1:7
Meleg homok|6:7 7 1:7 4:7
Esti szellő|1:9 3:7 4:7 5:7`,
  brk: `Szürkület|1:9 7 6:7 4:7
Széles sáv|6 7 1 1`,
  jazz: `Klasszikus kör|2:7 5:7 1:7 6:7|30050000
Füstkarika|1:7 4:7 7:7 3:7|30050000
Kései rendelés|3:7 6:7 2:7 5:7|40004000
Zárás előtt|1:9 4:7 6:7 5:7|80000000`,
  neo: `Puha leszállás|6:7 1:7 7 4:7|30050000
Halk szavak|4:7 7 3:7 6:7|30050000
Selyem|6:7 5:7 1:9 1:9|80000000
Alkonyi ablak|1:9 6:7 3:7 7|30050000`,
  regg: `Nyári románc|1 6 3 7|80000000
Búcsúlevél|6 7 1 1|80000000
Szélcsend|4 1 7 6|30030020
Éjféli part|1 7 6 5|80000000`,
};
/* saját dobhangok: tizennégy kidolgozott készlet; a hangok csak akkor készülnek el, amikor először kellenek */
const GYK = {
  gy0: ['Bársonykalapács', [46, 210, 0.026, 0.46, 0.22, 1.5, 184, 2200, 0.16, 1350, 0.2, 8600, 0.042, 0.6, 0.3]],
  gy1: ['Vaskapu', [49, 340, 0.015, 0.34, 0.62, 3.1, 208, 1500, 0.17, 1650, 0.16, 7300, 0.05, 0.88, 0.27]],
  gy2: ['Mélytenger', [40, 150, 0.04, 0.72, 0.14, 1.3, 172, 2300, 0.18, 1150, 0.24, 8800, 0.05, 0.5, 0.36]],
  gy3: ['Kavics', [54, 260, 0.013, 0.2, 0.42, 1.6, 236, 2700, 0.09, 1900, 0.12, 9400, 0.026, 0.55, 0.18]],
  gy4: ['Klubfal', [50, 280, 0.018, 0.4, 0.5, 2.4, 198, 1900, 0.17, 1500, 0.19, 8000, 0.046, 0.66, 0.3]],
  gy5: ['Papírdoboz', [58, 170, 0.022, 0.17, 0.24, 1.9, 182, 1250, 0.12, 1050, 0.13, 5200, 0.05, 0.28, 0.18]],
  gy6: ['Üvegház', [48, 300, 0.015, 0.3, 0.36, 1.5, 244, 3100, 0.13, 2250, 0.17, 10200, 0.034, 0.8, 0.34]],
  gy7: ['Széntároló', [43, 230, 0.024, 0.52, 0.48, 4.2, 176, 1400, 0.21, 1300, 0.22, 6600, 0.058, 0.92, 0.3]],
  gy8: ['Selyemszál', [47, 170, 0.026, 0.32, 0.12, 1.2, 190, 2600, 0.12, 1450, 0.18, 9000, 0.036, 0.42, 0.26]],
  gy9: ['Csontkopogás', [62, 330, 0.011, 0.15, 0.55, 1.4, 262, 2400, 0.07, 2500, 0.09, 8400, 0.022, 0.7, 0.15]],
  gya: ['Hosszú 808', [39, 130, 0.05, 0.93, 0.2, 1.6, 166, 2500, 0.15, 1250, 0.21, 8300, 0.038, 0.82, 0.34]],
  gyb: ['Rövid pofon', [52, 310, 0.014, 0.22, 0.66, 2.2, 220, 1800, 0.11, 1750, 0.14, 7800, 0.03, 0.6, 0.2]],
  gyc: ['Raktárvisszhang', [45, 250, 0.021, 0.48, 0.4, 2.7, 188, 1700, 0.24, 1400, 0.3, 7500, 0.06, 0.75, 0.4]],
  gyd: ['Kopott bakelit', [56, 150, 0.028, 0.22, 0.16, 1.5, 164, 1550, 0.15, 1100, 0.15, 4700, 0.055, 0.24, 0.2]],
};
for (const k in GYK) Object.defineProperty(KD, k, { value: GYK[k][1], enumerable: false });
const GYT = ['lábdob', 'pergő', 'cin', 'taps', 'nyitott cin'];
/* két ütem dobból hangjegyek; a második ütem végén kis fordulat */

/** gyDrum: Gyári ritmus sorból hangjegyek. */
function gyDrum(L) {
  const [n, ...R] = L.split('|'),
    f = R.pop(),
    nm = ['KICK', 'SNARE', 'CLAP', 'HIHAT', 'OPEN HAT'],
    T = [];
  R.forEach((s, i) => {
    const a = (s || '').padEnd(16, '.').slice(0, 16),
      b = [...a],
      put = (q, c) => {
        if (b[q] == '.') b[q] = c;
      };
    if (f == 'k' && i == 0) put(R[0][14] == '.' ? 14 : 11, 'x');
    if (f == 's' && i == 1) {
      put(13, 'o');
      put(15, 'o');
    }
    if (f == 'h' && i == 3) b[14] = b[15] = 'r';
    if (f == 'c' && i == 2) {
      put(14, 'o');
      put(15, 'x');
    }
    if (f == 'd' && i == 0) for (let q = 12; q < 16; q++) b[q] = '.';
    if (f == 'd' && i == 4) put(14, 'x');
    const N = [];
    [...a, ...b].forEach((c, q) => {
      const t = q / 4,
        l = 0.2,
        m = 60;
      if (c == 'x' || c == 'o') N.push({ t, m, v: c == 'x' ? [118, 108, 104, q % 4 ? 92 : 104, 100][i] : 46, c: 9, l });
      if (c == 'r') for (const d of [0, 0.12]) N.push({ t: t + d, m, v: 88, c: 9, l: 0.1 });
      if (c == 't') for (const d of [0, 0.06, 0.12]) N.push({ t: t + d, m, v: 84, c: 9, l: 0.06 });
    });
    if (N.length) T.push({ name: nm[i], N });
  });
  return { n, T };
}

/** gyBass: Gyári basszusmenet hangjegyekké. */
function gyBass(L) {
  const [n, s] = L.split('|'),
    B = s.split(';'),
    a = B[0] + (B[1] || B[0]),
    N = [],
    I = [0, 3, 7, 10, 12];
  for (let q = 0; q < 32; q++) {
    const c = a[q],
      z = '01234'.indexOf(c),
      w = 'abcde'.indexOf(c),
      d = z >= 0 ? z : w;
    if (d < 0) continue;
    let l = 1;
    while (q + l < 32 && a[q + l] == '-') l++;
    if (w >= 0 && N.length) N[N.length - 1].l = q / 4 - N[N.length - 1].t + 0.15;
    N.push({ t: q / 4, m: 36 + I[d], v: q % 16 ? 96 : 116, c: 1, l: (l / 4) * (l > 1 ? 0.95 : 0.8) });
  }
  return { n, T: [{ name: '808', N }] };
}
const GYO = { w: -7, x: -5, y: -4, z: -2, 1: 0, 2: 2, 3: 3, 4: 5, 5: 7, 6: 8, 7: 10, a: 12, b: 14, c: 15, d: 17, e: 19 };

/** gyMel: Gyári dallam hangjegyekké. */
function gyMel(L) {
  const [n, s] = L.split('|'),
    N = [];
  for (let q = 0; q < 32; q++) {
    const o = GYO[s[q]];
    if (o == null) continue;
    let l = 1;
    while (q + l < 32 && s[q + l] == '-') l++;
    N.push({ t: q / 2, m: 60 + o, v: q % 8 ? (q % 2 ? 80 : 92) : 106, c: 2, l: (l / 2) * 0.94 });
  }
  return { n, T: [{ name: 'MELODY', N }] };
}

/** gyAcc: Gyári akkordmenet hangjegyekké, közeli fekvésekkel. */
function gyAcc(L) {
  const [n, s, ap] = L.split('|'),
    I = [0, 2, 3, 5, 7, 8, 10],
    N = [];
  let pr = null;
  s.split(' ').forEach((x, b) => {
    const [d, e] = x.split(':'),
      k = +d - 1,
      at = (i) => I[(k + i) % 7] + 12 * Math.floor((k + i) / 7),
      V = [0, 2, 4, ...(e ? [6] : []), ...(e == '9' ? [8] : [])].map((i) => (at(i) % 12) + 60);
    const root = 48 + I[k] - (I[k] > 5 ? 12 : 0);
    let W = [...new Set(V)].sort((p, q) => p - q);
    if (pr)
      W = W.map((m) => {
        const o = [m - 12, m, m + 12].filter((z) => z >= 55 && z <= 76);
        return o.sort((p, q) => Math.abs(p - pr) - Math.abs(q - pr))[0];
      });
    pr = W.reduce((a, m) => a + m, 0) / W.length;
    N.push({ t: b * 4, m: root, v: 92, c: 3, l: 3.9 });
    for (const m of new Set(W)) N.push({ t: b * 4, m, v: 78, c: 3, l: 3.9 });
  });
  return { n, ap, T: [{ name: 'CHORDS', N }] };
}
const PKF = [];
{
  const A = (O, f, g) => {
    for (const k in O)
      O[k].split('\n').forEach((l) => {
        const x = f(l);
        PKF.push({ ...x, d: GYM[k][0], g, b: GYM[k][1], k, gy: 1 });
      });
  };
  A(GYR, gyDrum, ['ritmus']);
  A(GYB, gyBass, ['bass']);
  A(GYD, gyMel, ['mel']);
  A(GYA, gyAcc, ['acc']);
}

/** gyL: A gyári dobhangok azonosítói. */
const gyL = () =>
    [0, 1, 3, 2, 4]
      .flatMap((t) => Object.keys(GYK).map((k) => `gy_${k}_${t}`))
      .concat(Array.from({ length: 24 }, (_, i) => `gy_p_${i % 6}_${(i / 6) | 0}`)),
  /** gyN: Egy gyári dobhang neve. */
  gyN = (id) => {
    const p = id.split('_');
    return p[1] == 'p' ? PN[+p[2]] + ' ' + PKN[+p[3]].toLowerCase() + ' ütős' : GYK[p[1]][0] + ' ' + GYT[+p[2]];
  };

/** pkAll: A gyári és a betöltött minták együtt. */
const pkAll = () => [...PKF, ...PKL];
