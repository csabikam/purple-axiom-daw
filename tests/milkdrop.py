"""MilkDrop-látványok: mind kirajzolódik élőben, álló képen és videóban."""
import subprocess
from kozos import *
from playwright.sync_api import sync_playwright

KAP = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"]
with sync_playwright() as p:
    b = p.chromium.launch(args=KAP)
    g = b.new_page(viewport={"width": 390, "height": 844})
    g.set_default_timeout(380000)
    g.on("pageerror", lambda e: print("ERR", e.stack[:600]))
    g.on("console", lambda m: "shader" in m.text.lower() and print("konzol", m.text[:200]))
    belul = lambda k: g.evaluate("x => __e(x)", k)
    g.goto(PROBA, wait_until="domcontentloaded")
    g.wait_for_timeout(600)
    g.click("#GEN")
    g.click("#vzb")
    print("látványok", belul("VM.length"))
    for i in range(6, belul("VM.length")):
        belul("vWake()")
        g.click("#vgb")
        g.click(f"[data-vg='{i}']")
        g.wait_for_timeout(500)
        # a kép nem egyszínű
        sz = g.evaluate("() => { const c = document.createElement('canvas'); c.width = 24; c.height = 48; const x = c.getContext('2d'); x.drawImage(vc, 0, 0, 24, 48); const d = x.getImageData(0, 0, 24, 48).data, s = new Set(); for (let i = 0; i < d.length; i += 4) s.add((d[i] >> 4) + '.' + (d[i+1] >> 4) + '.' + (d[i+2] >> 4)); return s.size }")
        print(belul(f"VM[{i}]"), "színek", sz)
        if i == 7:
            g.screenshot(path="md_elo.png")
    assert not belul("mdBad")
    belul("vWake()")
    g.click("#vplay")
    g.wait_for_timeout(300)
    g.screenshot(path="md_allo.png")
    belul("vWake()")
    g.click("#vx")
    g.click("[data-tab=dalok]")
    g.locator("#vdo").scroll_into_view_if_needed()
    g.wait_for_timeout(500)
    g.select_option("#vdl", "15")
    g.select_option("#vda", "1x1")
    g.select_option("#vdm", "6")
    g.fill("#vdt", "Folyékony arany")
    t = g.evaluate("() => { const t = performance.now(); return __e('vdMake()').then(k => [k, performance.now() - t]) }")
    print("videó", t, g.inner_text("#vdi"))
    assert t[0]
    with g.expect_download() as d:
        g.click("#vdd")
    d.value.save_as("md.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "9", "-i", "md.mp4", "-frames:v", "1", "md_video.png"], check=True)
    b.close()
print("rendben")
