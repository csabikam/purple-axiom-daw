"""Hanggyár: sok véletlen szintihangot kever ki, leméri őket, és csak a jókat, egymástól eltérőket tartja meg.

Futtatás: node build.mjs --proba && python eszkozok/hanggyar.py
Az eredmény a src/js/03b-hanggyar.js fájl.
"""
import json
import random
import sys
from pathlib import Path

import numpy as np
from playwright.sync_api import sync_playwright

GY = Path(__file__).resolve().parent.parent
random.seed(2027)
R = random.randint
V = lambda *a: random.choice(a)
CS = ["ana", "pwm", "vow", "fm", "har", "met"]


def kozos(t1, t2, p2=0.6):
    y = {"t1": V(*t1), "p1": R(0, 100), "u1": V(1, 2, 3, 5), "d1": R(5, 40), "l1": 80}
    if y["t1"] == "ana" and random.random() < 0.7:
        y["p1"] = R(50, 100)
    if random.random() < p2:
        y.update(t2=V(*t2), p2=R(0, 100), l2=R(20, 70), o2=V(0, 0, 1, -1), u2=V(1, 1, 2, 3), d2=R(5, 30))
    if random.random() < 0.35:
        y["dr"] = 1
    if random.random() < 0.3:
        y["q24"] = 1
    return y


def penget():
    return kozos(CS, CS) | {"s": V(0, 0, 0, 8), "d": R(24, 52), "fc": R(24, 62), "fe": R(25, 80), "fd": R(18, 46), "fr": R(0, 38), "r": R(22, 55), "noi": V(0, 0, 0, R(3, 14))}


def stab():
    return kozos(["ana", "ana", "pwm", "har", "vow"], CS) | {"u1": V(3, 4, 5), "d1": R(14, 42), "s": R(0, 30), "d": R(34, 60), "fc": R(32, 66), "fe": R(10, 62), "fd": R(24, 55), "fr": R(0, 34), "r": R(22, 46), "drv": V(0, 0, R(5, 30))}


def bill():
    return kozos(["fm", "fm", "har", "ana", "pwm"], ["har", "fm", "met", "ana"], 0.8) | {"u1": V(1, 1, 2), "d1": R(4, 16), "s": R(10, 48), "d": R(50, 78), "fc": R(42, 76), "fe": R(0, 40), "fd": R(35, 60), "fr": R(0, 20), "r": R(22, 42)}


def lead():
    return kozos(["ana", "ana", "pwm", "vow", "fm"], CS, 0.7) | {"s": R(68, 100), "d": R(30, 60), "a": V(0, 0, R(4, 20)), "fc": R(50, 86), "fe": V(0, R(0, 35)), "fr": R(0, 40), "r": R(14, 34), "drv": V(0, 0, R(5, 35)), **V({}, {"lt": "pit", "ld": R(4, 11), "lr": "1/16"}, {"lt": "wt", "ld": R(15, 60), "lr": V("1/1", "1/2")})}


def szonyeg():
    return kozos(CS[:5], CS, 0.85) | {"u1": V(3, 4, 5), "d1": R(18, 46), "a": R(34, 64), "s": R(78, 100), "fc": R(34, 70), "fr": R(0, 26), "r": R(54, 74), "noi": V(0, 0, R(3, 12)), "lt": V("fc", "wt"), "ld": R(10, 55), "lr": V("1/1", "1/2")}


def harang():
    return kozos(["met", "har", "fm"], ["har", "met", "fm"], 0.9) | {"u1": V(1, 1, 2), "d1": R(3, 14), "s": 0, "d": R(58, 86), "fc": R(66, 96), "fe": V(0, R(0, 25)), "fr": R(0, 12), "r": R(48, 74), "o2": V(0, 1, 1, 2)}


def basszus():
    return kozos(["ana", "ana", "pwm", "fm", "har"], CS, 0.5) | {"o1": -1, "o2": V(-1, -1, 0), "u1": V(1, 1, 2), "d1": R(6, 30), "sub": R(20, 75), "s": V(R(0, 30), R(60, 100)), "d": R(28, 55), "fc": R(22, 52), "fe": R(0, 65), "fd": R(18, 45), "fr": R(0, 45), "r": R(8, 20), "drv": V(0, R(8, 48))}


def dub():
    return kozos(["ana", "ana", "pwm", "har"], ["ana", "pwm", "har", "vow"], 0.7) | {"u1": V(3, 4, 5), "d1": R(10, 32), "s": V(0, 0, R(0, 20)), "d": R(40, 62), "fc": R(24, 48), "fe": R(18, 60), "fd": R(28, 58), "fr": R(12, 46), "r": R(44, 64), "noi": V(0, R(2, 12)), "q24": V(0, 1)}


# név, gyártó, hangok, fényesség Hz (tól, ig), legnagyobb nyers 2,5–6 kHz arány dB, felfutás ms (tól, ig), szint 0,6 mp-nél dB (legfeljebb), minta a hangerőhöz
K = [
    ("Gyári pengetők", penget, [60, 67, 72], (250, 2600), -9, (0, 35), -9, 3),
    ("Gyári stabok", stab, [[57, 60, 64, 67]], (250, 1900), -11, (0, 45), -4, 4),
    ("Gyári billentyűk", bill, [[60, 63, 67]], (220, 1700), -12, (0, 45), 0, 4),
    ("Gyári leadek", lead, [67, 72], (500, 2800), -8, (0, 120), 6, 2),
    ("Gyári szőnyegek", szonyeg, [[57, 60, 64, 67]], (220, 1700), -12, (120, 1300), 9, 5),
    ("Gyári harangok", harang, [72, 79], (700, 4200), -3, (0, 30), 0, 6),
    ("Gyári basszusok", basszus, [36, 41], (45, 520), -17, (0, 60), 6, 0),
    ("Gyári dub hangok", dub, [[55, 58, 62, 65]], (200, 1100), -15, (0, 60), -4, 8),
]
NEV = [
    "Kavicsugrás,Nádszál,Esőláda,Porcelánmacska,Tűzfalmászó,Apró lámpások,Gombolyag,Hajnali csepp,Papírsárkány,Kristálycukor,Tölgylevél,Lépcsőkoptató,Jégszilánk,Gyöngysor,Zsebrádió,Nyári zápor,Ezüstpénz,Selyemszál,Szöcskeugrás,Macskakő,Tintacsepp,Fagyos ablak,Neongomba,Villanydrót,Üstökösfarok",
    "Raktárkapu,Betonhíd,Füstgép,Éjféli metró,Táncparkett,Hátsó bejárat,Ködkürt,Acélgerenda,Strobó nélkül,Három emelet,Gyárudvar,Mélygarázsajtó,Lézerfüst,Piros lámpa,Vasárnapi műszak,Oszlopsor,Tetőterasz,Zárt ajtók,Nagyterem,Erősítőfal,Rakpart,Fénypult,Utolsó villamos,Csarnoktető,Vészkijárat",
    "Régi bárpult,Meleg tej,Kanapésarok,Őszi kabát,Olvasólámpa,Félhomály,Kakaóhab,Bársonyfüggöny,Dohányfüst,Csendes szalon,Padlásszoba,Fahéj,Karosszék,Lemezborító,Kávéfolt,Kései vendég,Hotelhall,Esőkabát,Jazzpince,Gyertyafény,Tükörasztal,Vajszín,Téli kert,Porcicák,Nyitott ablak",
    "Országúti fény,Napfogyatkozás,Tűzmadár,Magasfeszültség,Sólyomröpt,Szélvédő,Vörös vonal,Kiáltás a völgyben,Karcolat,Lángnyelv,Távfutó,Űrsikló,Rézhuzal,Hajnalpír,Jeladó,Fordulatszám,Viharmadár,Aszfaltcsík,Tűhegyes,Kengyelfutó,Napvitorla,Zöld hullám,Élesztő,Délibáb,Messzelátó",
    "Mohaszőnyeg,Téli tenger,Lassú felhők,Alvó város,Hegyi pára,Mélykék,Északi part,Hosszú hajnal,Fátyolfelhő,Tejút,Holdudvar,Csendes eső,Végtelen mező,Ködsziget,Lassú folyó,Süllyedő nap,Kihalt strand,Lélegző erdő,Fagyos tó,Visszfény,Álmos délután,Üres katedrális,Felhőkarcoló,Távoli vihar,Fehér zászló",
    "Faluvégi torony,Hóesés,Üvegmadár,Kristálypohár,Ékszerdoboz,Éjféli óra,Jégpálya,Csillagszóró,Tündérkert,Ezüstkanál,Szánkócsengő,Porcelánóra,Harmatcsepp,Gyémántpor,Fémvirág,Oltárcsengő,Karácsonyfa,Téli ablak,Fagyöngy,Holdkő,Szélharang,Pezsgőbuborék,Zenélő kút,Opálfény,Üvegfúvó",
    "Pincefal,Vastüdő,Földszint alatt,Bányalift,Súlyemelő,Dízelmotor,Gránittömb,Aluljáró,Mély lélegzet,Vasajtó,Hajófenék,Kazánház,Kőfejtő,Nehézgép,Alagútszél,Sárkányfog,Traktorgumi,Páncélszekrény,Fekete víz,Talpfa,Ólomláb,Barlangmedve,Kipufogó,Földmoraj,Kikötőbak",
    "Ködlámpafény,Nedves tégla,Csővisszhang,Gőzfürdő,Lemezpor,Rozsdás híd,Hangárkapu,Alagútfény,Kazánszoba,Párás tükör,Éjjeli raktár,Füstös klub,Mólóvég,Betonpára,Kátránycsepp,Esti köd,Hűtőtorony,Parázsfény,Vizes aszfalt,Szalagzaj,Tompa fény,Ipari éjszaka,Kihűlt teázó,Gázlámpa,Mélyzöld",
]
NEV = [n.split(",") for n in NEV]
assert all(len(n) == len(set(n)) == 25 for n in NEV), [len(set(n)) for n in NEV]

MERO = """async ({Y, notes}) => {
  const sr = 32000, len = 1.6, chord = Array.isArray(notes[0]), N = chord ? [0] : notes, c = new OfflineAudioContext(1, sr * len * N.length, sr);
  window.__yy = Y; window.__cc = c;
  __e('synth');
  N.forEach((m, i) => (chord ? notes[0] : [m]).forEach((n) => { window.__a = [n, i * len + 0.01, chord ? 0.9 : 0.55, chord ? 0.25 : 0.5]; __e('synth(window.__cc, window.__cc.destination, window.__a[0], window.__a[1], window.__a[2], window.__a[3], {...SY0, ...window.__yy}, 5)') }));
  const x = (await c.startRendering()).getChannelData(0), b = new Uint8Array(x.buffer, x.byteOffset, x.byteLength);
  let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
  return btoa(s);
}"""
import base64

SR = 32000
SAV = np.geomspace(40, 14000, 27)


def mer(x, db):
    if not np.isfinite(x).all() or abs(x).max() < 1e-4:
        return None
    n = len(x) // db
    X = [x[i * n : (i + 1) * n] for i in range(db)]
    F = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2
    q = np.fft.rfftfreq(len(x), 1 / SR)
    ossz = F.sum()
    e = lambda a, b: 10 * np.log10(F[(q >= a) & (q < b)].sum() / ossz + 1e-9)
    w = int(0.01 * SR)
    env = np.sqrt(np.convolve(X[0] ** 2, np.ones(w) / w, "same"))
    top = env.max()
    att = (np.argmax(env > 0.8 * top) - 320) / SR * 1000
    l06 = 20 * np.log10(env[int(0.6 * SR)] / top + 1e-6)
    # súlyozott hangosság: a mély kevésbé számít
    su = 1 / (1 + (110 / np.maximum(q, 1)) ** 2)
    hang = 10 * np.log10((F * su).sum() / len(x) ** 2 + 1e-12)
    jel = []
    for a, b in ((0.01, 0.12), (0.12, 0.4), (0.4, 1.2)):
        y = X[0][int(a * SR) : int(b * SR)]
        G = np.abs(np.fft.rfft(y * np.hanning(len(y)))) ** 2
        g = np.fft.rfftfreq(len(y), 1 / SR)
        jel += [10 * np.log10(G[(g >= u) & (g < v)].sum() + 1e-7) for u, v in zip(SAV, SAV[1:])]
    jel = np.array(jel)
    jel = np.maximum(jel - jel.max(), -60)
    return dict(fény=float((F * q).sum() / ossz), nyers=e(2500, 6000), mely=e(0, 110), att=att, l06=l06, hang=hang, csucs=float(abs(x).max()), jel=jel)


CSAK = [int(x) for x in sys.argv[2:]]


def main():
    db_kat = int(sys.argv[1]) if len(sys.argv) > 1 else 420
    ki = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        g = b.new_page()
        g.goto((GY / "ideiglenes" / "proba.html").as_uri(), wait_until="domcontentloaded")
        g.wait_for_timeout(600)
        g.evaluate("__e('S.bpm=122')")
        hang = lambda y, n: np.frombuffer(base64.b64decode(g.evaluate(MERO, dict(Y=y, notes=n))), np.float32).astype(float)
        for i, (nev, gy, hk, feny, nyers, att, l06, minta) in enumerate(K):
            if CSAK and i not in CSAK:
                continue
            db = 1 if isinstance(hk[0], list) else len(hk)
            L = g.evaluate(f"__e('BK[{minta}][2].length')")
            regi = [mer(hang(g.evaluate(f"__e('bank({minta},{j})')"), hk), db) for j in range(0, L, 2 if L > 20 else 1)]
            regi = [r for r in regi if r]
            cel = float(np.median([r["hang"] for r in regi]))
            jo, ok = [], dict(ures=0, feny=0, nyers=0, mely=0, att=0, lecs=0)
            for _ in range(db_kat):
                y = gy()
                m = mer(hang(y, hk), db)
                if not m:
                    ok["ures"] += 1
                elif not feny[0] <= m["fény"] <= feny[1]:
                    ok["feny"] += 1
                elif m["nyers"] > nyers:
                    ok["nyers"] += 1
                elif i != 6 and m["mely"] > -14:
                    ok["mely"] += 1
                elif not att[0] <= max(0, m["att"]) <= att[1]:
                    ok["att"] += 1
                    ok.setdefault("pl", []).append(round(m["att"])) if len(ok.get("pl", [])) < 12 else None
                elif m["l06"] > l06:
                    ok["lecs"] += 1
                else:
                    vol = 10 ** ((cel - m["hang"]) / 20)
                    if 0.2 <= vol <= 6 and m["csucs"] * vol < (1.9 if db == 1 else 1.3):
                        jo.append((y, m, round(vol, 2)))
            # 25 csoportra bontja a jó hangokat, és mindegyikből a középsőt veszi: sokféle, de egyik sem szélsőséges
            J = np.array([m["jel"] for _, m, _ in jo])
            assert len(J) >= 75, f"{nev}: kevés a jó hang ({len(J)}), {ok}"
            T = np.sqrt(((J[:, None] - J[None]) ** 2).mean(2))
            val = [int(np.argmin(T.sum(1)))]
            while len(val) < 25:
                val.append(int(np.argmax(T[:, val].min(1))))
            for _ in range(30):
                cs = np.argmin(T[:, val], axis=1)
                uj = []
                for c in range(25):
                    G = np.where(cs == c)[0]
                    uj.append(int(G[np.argmin(T[np.ix_(G, G)].sum(1))]))
                if uj == val:
                    break
                val = uj
            D = np.array([[np.sqrt(((J[a] - J[c]) ** 2).mean()) for c in val if c != a] for a in val])
            print(nev, "jó:", len(jo), "/", db_kat, "kiesett:", ok, "legkisebb eltérés dB:", round(float(D.min()), 1), flush=True)
            val.sort(key=lambda k: jo[k][1]["fény"])
            ki.append((nev, [(NEV[i][n], jo[k][0], jo[k][2]) for n, k in enumerate(val)]))
        b.close()
    js = lambda y: "{ " + ", ".join(f"{k}: {json.dumps(v)}".replace('"', "'") for k, v in y.items() if v != 0 or k in ("s", "p1", "fc", "a", "d", "r")) + " }"
    o = ["/* gyári szintihangok: az eszkozok/hanggyar.py keverte ki és válogatta mérés alapján; minden sor: név, beállítások, hangerő */", "const HGY = ["]
    for nev, L in ki:
        o.append(f"  ['{nev}', [")
        o += [f"    ['{n}', {js(y)}, {v}]," for n, y, v in L]
        o.append("  ]],")
    o += ["];", "const HG0 = BK.length;", "for (const [n, L] of HGY) {", "  BG[BK.length] = L.map((x) => x[2]);", "  BK.push([n, {}, L.map(([a, y]) => [a, y])]);", "}", ""]
    (GY / "src" / "js" / "03b-hanggyar.js").write_text("\n".join(o))


main()
