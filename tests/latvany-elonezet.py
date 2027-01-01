"""Látványok előnézete: képes lista és mozgó előnézet zene nélkül."""
from kozos import *
from playwright.sync_api import sync_playwright

KAP = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"]
with sync_playwright() as p:
    b = p.chromium.launch(args=KAP)
    g = b.new_page(viewport={"width": 390, "height": 844})
    g.set_default_timeout(60000)
    g.on("pageerror", lambda e: print("ERR", e.stack[:600]))
    belul = lambda k: g.evaluate("x => __e(x)", k)
    jel = lambda: g.evaluate("() => { const c = document.createElement('canvas'); c.width = 24; c.height = 48; const x = c.getContext('2d'); x.drawImage(vc, 0, 0, 24, 48); return [...x.getImageData(0, 0, 24, 48).data].join() }")
    g.goto(PROBA, wait_until="domcontentloaded")
    g.wait_for_timeout(500)
    g.evaluate("GEN.click()")
    belul("on && stop()")
    g.click("#vzb")
    for m in (0, 1, 2, 3, 4, 5, 6, 13):
        belul("vWake()")
        g.click("#vgb")
        g.click(f"[data-vg='{m}']")
        g.wait_for_timeout(400)
        a = jel()
        g.wait_for_timeout(500)
        assert jel() != a, f"{m}: nem mozog"
        assert belul("S.vm") == m and not belul("on")
    assert g.is_visible("#vpi")
    belul("vWake()")
    g.wait_for_timeout(500)
    g.screenshot(path="elonezet.png")
    belul("vWake()")
    g.click("#vplay")
    g.wait_for_timeout(600)
    assert belul("!!on") and not g.is_visible("#vpi")
    belul("vWake()")
    g.click("#vplay")
    g.wait_for_timeout(400)
    assert g.is_visible("#vpi"), "megállás után nincs előnézet"
    belul("vWake()")
    g.click("#vgb")
    g.wait_for_function("document.querySelectorAll('[data-ok]').length == 20")
    g.evaluate("vg.scrollTo(0, 0)")
    g.screenshot(path="lista.png")
    n = g.evaluate("() => [...document.querySelectorAll('[data-vg] canvas')].map(v => { const d = v.getContext('2d').getImageData(0, 0, v.width, v.height).data, s = new Set(); for (let i = 0; i < d.length; i += 68) s.add(d[i] + '.' + d[i+1] + '.' + d[i+2]); return s.size })")
    print("színek csempénként", n)
    assert min(n) > 1
    g.click("#vgx")
    belul("vWake()")
    g.click("#vx")
    g.click("[data-tab=dalok]")
    g.locator("#vdo").scroll_into_view_if_needed()
    g.wait_for_timeout(400)
    g.click("#vdg")
    g.click("[data-vg='9']")
    assert g.input_value("#vdm") == "9"
    assert g.evaluate("document.documentElement.scrollWidth") <= 390
    b.close()
print("rendben")
