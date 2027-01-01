"""Alappróba: minden állítás hibával áll le, ha nem teljesül."""
from kozos import *
from playwright.sync_api import sync_playwright

hibak = []
with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    g = b.new_page(viewport={"width": 390, "height": 844})
    g.on("pageerror", lambda e: hibak.append(str(e)))
    belul = lambda kod: g.evaluate("x => __e(x)", kod)
    g.goto(PROBA, wait_until="domcontentloaded")
    g.wait_for_timeout(600)

    # minden műfajban készül dal, dallammal és részekkel
    for mufaj in g.evaluate("[...ggn.options].map(o => o.value)"):
        g.evaluate("v => { ggn.value = v; GEN.click() }", mufaj)
        assert belul("S.parts.length") > 1, f"{mufaj}: nincsenek részek"
        assert belul("S.clips && S.clips.some(k => k.t == 'mel')"), f"{mufaj}: nincs dallam"

    # a visszavonás az előző dalt adja vissza
    elozo = belul("JSON.stringify(S.parts)")
    g.evaluate("GEN.click()")
    assert belul("JSON.stringify(S.parts)") != elozo
    belul("step(past, fut, '')")
    assert belul("JSON.stringify(S.parts)") == elozo, "a visszavonás nem az előző dalt adta"

    # Fülbemászó: a lezárt ütem marad, a többi új
    belul("fmOpen()")
    utem = lambda n: belul(f"JSON.stringify(fm.F[0].filter(x => x.s >> 3 == {n}))")
    g.click('[data-fb="1"]')
    zart, nyitott = utem(1), utem(0)
    for _ in range(5):
        g.click("#fmu")
        assert utem(1) == zart, "a lezárt ütem megváltozott"
    assert utem(0) != nyitott, "a nyitott ütem nem változott"
    belul("fmClose()")

    # a dal újratöltés után is megvan
    allapot = belul("JSON.stringify(S.parts)")
    g.wait_for_timeout(1200)
    g.reload(wait_until="domcontentloaded")
    g.wait_for_timeout(800)
    assert belul("JSON.stringify(S.parts)") == allapot, "az újratöltés elvesztette a dalt"

    # telefonon semmi sem lóg ki oldalra
    for ful in ["kezdes", "dallam", "dobok", "basszus", "szinti", "mixer", "dalok"]:
        g.evaluate("t => document.querySelector(`[data-tab=${t}]`).click()", ful)
        assert g.evaluate("document.documentElement.scrollWidth") <= 390, f"{ful}: kilóg oldalra"
    b.close()

assert not hibak, hibak
print("rendben")
