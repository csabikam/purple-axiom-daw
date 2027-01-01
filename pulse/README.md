# Purple Axiom Pulse

Böngészőben futó ritmusjáték, a [Purple Axiom DAW](../README.md) testvére. Négy sávban érkeznek a hangok, és az ütemre koppintva te építed fel a zenét. A játék felülete angol, a kód megjegyzései magyarok.

## Indítás

Nyisd meg az `index.html` fájlt egy friss böngészőben. Telepíteni és összeállítani semmit nem kell.

Neten is elérhető, ha a GitHub Pages be van kapcsolva: https://csabikam.github.io/purple-axiom-daw/pulse/

Telefonon koppintani kell, számítógépen a D, F, J és K billentyű a négy sáv. A rekordok, a beállítások és a jam a böngészőben maradnak.

## Mit tud

- **Build:** minden jó találat erősíti a dobot, a basszust, az akkordot vagy a dallamot, a hibától visszaesik a réteg
- **Drums:** a zene szól, a dobokat te ütöd hozzá
- **Free jam:** szabad dobolás 1, 2 vagy 4 ütemes körben, rétegenként; kiírja, mennyit sietsz vagy késel, és a ritmus átvihető a DAW-ba
- **Practice:** egy kiválasztott rész ismétlése 50 és 100% közötti sebességgel, változatlan hangmagassággal
- **Kilenc beépített pálya** 76 és 174 BPM között: reggae, boom bap, synthwave, disco house, minimal, melodikus techno, progressive house, trap, drum and bass
- **Saját zene:** MP3 vagy WAV fájlból magától készül a pálya; a fájl a gépeden marad
- **Timing:** a hang késésének mérése, főleg Bluetooth-fülhallgatóhoz

## Ritmus átvitele a DAW-ba

A **Copy for DAW** gomb egy rövid kódot másol ki. Ezt a DAW-ban a Kezdés lap **Nulláról** részén, a **Ritmus a Pulse-ból** mezőbe kell beilleszteni.

```
PULSE1;tempó;swing;ütemek;kick;snare;hi-hat;tom
```

A négy dobsor ütemenként 16 számjegy: `0` csend, `1` ütés, `3` két gyors ütés egy lépésben (csak cinnél).

## A kód felépítése

Az egész játék egyetlen fájl, az `index.html`. Minden fontosabb funkció előtt magyar komment mondja meg, mit csinál: keresd a `/** név: leírás */` sorokat.

| Terület | Fontosabb funkciók |
| --- | --- |
| Beépített dalok | a `SONGS` lista, `compose`, `composeDrums` |
| Pálya készítése | `chart`, `drumCands`, `sections` |
| Saját zene | `load`, `analyze`, `fft` |
| Hangszerek | `voice`, `osc`, `burst`, `rig` |
| Játék | `start`, `pump`, `tap`, `hit`, `miss`, `lift`, `finish` |
| Gyakorlás | `openPrac`, `practice`, `stretch` |
| Free jam | `openJam`, `jstart`, `jpump`, `jtap`, `jcode` |
| Rajz | `size`, `draw`, `quad` |
| Időzítés | `clock`, `now`, `calTap` |

Új pályához elég egy új sor a `SONGS` listában: tempó, akkordok, dob-, basszus- és dallamminta.

### Próba

```
pip install playwright
playwright install chromium
python pulse/proba.py
```

A betűtípusokat a Google Fonts adja, más külső elem nincs benne. Minden hangot a program számol ki.
