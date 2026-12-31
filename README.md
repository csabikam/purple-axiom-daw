# Purple Axiom DAW

*digital sound of your soul*

Böngészőben futó zenekészítő app elektronikus zenéhez. Egy gombnyomásra teljes dalt készít, amit utána sávonként lehet szerkeszteni, cserélni, keverni és letölteni.

## Indítás

Nyisd meg az `index.html` fájlt egy friss böngészőben. Telepíteni nem kell semmit.

Neten is elérhető, ha a GitHub Pages be van kapcsolva: https://csabikam.github.io/purple-axiom-daw/

A dalok annak a böngészőnek a tárolójában maradnak, ahol elmentetted őket. Ha törlöd a böngésző adatait, ezek is elvesznek, ezért a fontos dalokat töltsd le.

## Mit tud

- **Generálás:** teljes dal intróval, kiállással, droppal; sávzárolás, három változat, korábbi dalok, négy dallamötlet, értékelésből tanuló ízlés
- **Dallam:** hangrács, 25 skála, akkordszerkesztő, vízszintes és fentről lefelé nézet
- **Dob, ütősök és basszus:** lépésszekvenszer halk ütésekkel, laza vagy hajtós időzítés, több készlet, külön basszusgép
- **Hangok:** hullámtáblás szintetizátor, sok beépített hangszín, saját hangminták
- **Keverés:** színpad (a hangszerek húzással helyezhetők el), hangszín szavakkal, mixer, sávonkénti effektek, burkológörbék, mastering
- **Műfajok:** progresszív house, melodikus techno, minimal, techno, house, trance, trap, drill, boom bap, lo-fi, afrobeat
- **Dal a nulláról:** üres loop, amelyet lépésenként töltesz meg (dob, basszus, akkordok, dallam), a végén teljes dal lesz belőle
- **Tanulj ebből:** egy betöltött dal tempójából, felépítéséből és hangzásából karakter készül az új dalokhoz; a felvétel a gépeden marad
- **MIDI- és hangböngésző:** ZIP-csomagok betöltése, előhallgatás, keresés, csillagozás
- **Gyári csomag:** 228 saját ritmus, basszus, dallam és akkordmenet 12 műfajhoz, és 94 dobhang
- **Keverés-ellenőrző:** megméri a dal legerősebb részét, közérthetően kiírja a hibákat, és egy gombbal kijavítja őket
- **Lábdob-műhely:** mélység, hossz, csattanás, teltség
- **MIDI betöltése:** dob, dallam, akkord vagy basszus .mid fájlból, a dal hangneméhez igazítva
- **Letöltés:** WAV, MP3, MIDI, sávonként is

## A kód felépítése

Minden az `index.html` fájlban van: felül a stílusok (CSS), középen a felület (HTML), alul a program (JavaScript). Minden elnevezett funkció előtt magyar komment mondja meg, mit csinál. Keresd a `/** név: leírás */` sorokat.

| Terület | Fontosabb funkciók |
| --- | --- |
| Dal generálása | `genSong`, `clubSong`, `ownSong`, `beatSong`, `nuStart`, `nuSong`, `tnRun`, `tnChar`, `genKeep`, `genBest` |
| Dallam | `motifMel`, `makeBars`, `genMel`, `mScore`, `answer` |
| Akkordok | `progGen`, `rootW`, `colBar`, `voicL` |
| Hangszerek | `synth`, `bvoice`, `drumBuf`, `hit`, `sampler` |
| Keverő és effektek | `mkbus`, `unit`, `rewire` |
| Lejátszás | `play`, `stop`, `tick`, `clipStep`, `frame` |
| Előre számolt hurkok | `makeLoop`, `loopOf`, `pump` |
| Mastering és letöltés | `finish`, `mxRun`, `mxTips`, `limit`, `exportA`, `midiBytes`, `midiRead`, `pkLoad`, `brShow`, `gyDrum`, `gyBass`, `gyMel`, `gyAcc` |
| Felület | `draw`, `trkView`, `songView`, `synView`, `basView` |
| Mentés és visszavonás | `keep`, `canon`, `step` |

A dal teljes állapota az `S` változóban van. A `draw()` ebből rajzolja újra a felületet, a `keep()` ezt menti.

## Külső elemek

- [lamejs](https://github.com/zhuker/lamejs) az MP3 készítéséhez, csak letöltéskor töltődik be
- Google Fonts a betűtípusokhoz
