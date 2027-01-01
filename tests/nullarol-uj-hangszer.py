"""Nulláról épített dal: új hangszer a Dallam és a Dal összerakása között."""
from kozos import *
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    g = b.new_page(viewport={"width": 390, "height": 844})
    g.set_default_timeout(8000)
    g.on("pageerror", lambda e: print("ERR", e.stack[:600]))
    belul = lambda k: g.evaluate("x => __e(x)", k)
    g.goto(PROBA, wait_until="domcontentloaded")
    g.wait_for_timeout(500)
    g.click("[data-kezd=zero]")
    g.click("#nub")
    for t in ("drum", "bass", "acc", "mel"):
        g.click(f"[data-nu=gen][data-t={t}]")
    cimek = lambda: g.locator("#nup .nus b").all_inner_texts()
    assert cimek()[3:] == ["4. Dallam", "+ Új hangszer", "5. Dal összerakása"], cimek()
    g.select_option("#nuxr", "ctr")
    g.select_option("#nuxs", "i:ri_vonos")
    g.click("#nuxa")
    g.select_option("#nuxr", "arp")
    g.select_option("#nuxs", "c:3:3")
    g.click("#nuxa")
    g.select_option("#nuxr", "perc")
    assert not g.locator("#nuxl").is_visible()
    g.click("#nuxa")
    print(cimek(), g.inner_text("#num"))
    assert cimek()[-1] == "8. Dal összerakása"
    X = belul("S.xt.map(x => x.id)")
    assert belul("S.xi[S.xt[0].id]") == "ri_vonos" and belul("S.sns[S.xt[1].id]") == "c:3:3"
    assert all(belul(f"nuHas('{x}')") for x in X)
    for x in X[:2]:
        elott = belul(f"JSON.stringify(notesOf('{x}'))")
        g.click(f"[data-nx=gen][data-t={x}]")
        assert belul(f"JSON.stringify(notesOf('{x}'))") != elott, "a Másikat nem adott újat"
    g.select_option(f"[data-nxs={X[0]}]", "i:ri_fuvola")
    assert belul(f"S.xi['{X[0]}']") == "ri_fuvola"
    g.evaluate("document.getElementById('nul').scrollIntoView()")
    g.evaluate("scrollBy(0, 330)")
    g.wait_for_timeout(200)
    g.screenshot(path="ujh.png")
    g.click("[data-nz=song]")
    g.wait_for_timeout(300)
    drop = belul("S.sec.find(x => x.n == 'Drop').s")
    for x in X:
        assert belul(f"S.clips.some(k => k.t == '{x}' && k.s == {drop})"), "nem szól a dropban"
    assert belul("S.clips.every(k => k.l > 0 && (k.t == 'fx' || PD(k.p)))")
    print("klipek", belul("S.xt.map(x => x.name + ' ' + S.clips.filter(k => k.t == x.id).map(k => S.sec.find(q => k.s >= q.s && k.s < q.s + q.l).n).join('+')).join(' | ')"))
    g.click(f"[data-nx=own][data-t={X[1]}]")
    assert g.evaluate("location.hash") == "#v-dallam" and belul("S.nt") == X[1]
    g.click("[data-tab=kezdes]")
    g.click(f"[data-nx=del][data-t={X[1]}]")
    assert cimek()[-1] == "7. Dal összerakása"
    g.click("#undo")
    assert cimek()[-1] == "8. Dal összerakása"
    g.reload(wait_until="domcontentloaded")
    g.wait_for_timeout(700)
    assert cimek()[-1] == "8. Dal összerakása", cimek()
    assert g.evaluate("document.documentElement.scrollWidth") <= 390
    b.close()
print("rendben")
