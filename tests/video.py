"""Videókészítés: a fájl érvényes, a hang és a kép a helyén van."""
import json
import subprocess
from kozos import *
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    g = b.new_page(viewport={"width": 390, "height": 844})
    g.set_default_timeout(240000)
    g.on("pageerror", lambda e: print("ERR", e.stack[:600]))
    belul = lambda k: g.evaluate("x => __e(x)", k)
    g.goto(PROBA, wait_until="domcontentloaded")
    g.wait_for_timeout(600)
    g.evaluate("ggn.value='house';GEN.click()")
    belul("on && stop()")
    g.click("[data-tab=dalok]")
    g.locator("#vdo").scroll_into_view_if_needed()
    g.wait_for_timeout(400)
    print("részek", g.evaluate("[vds.options.length, vds.selectedOptions[0].text]"))
    g.fill("#vdt", "Neonéjszaka")
    for alak, latvany in [("9x16", "5"), ("1x1", "4"), ("16x9", "0")]:
        g.select_option("#vda", alak)
        g.select_option("#vdm", latvany)
        g.select_option("#vdl", "15")
        g.locator("#vdo").screenshot(path=f"video_{alak}.png")
        t = g.evaluate("() => { const t = performance.now(); return __e('vdMake()').then(k => [k, performance.now() - t]) }")
        print(alak, t[0], f"{t[1] / 1000:.1f} s", g.inner_text("#vdi"))
        with g.expect_download() as d:
            g.click("#vdd")
        d.value.save_as(f"video_{alak}.mp4")
        r = json.loads(subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-show_streams", "-show_format", "-of", "json", f"video_{alak}.mp4"], capture_output=True, text=True, check=True).stdout)
        print({s["codec_type"]: (s["codec_name"], s.get("width"), s.get("height"), s["duration"], s["nb_read_frames"]) for s in r["streams"]})
        assert abs(float(r["streams"][0]["duration"]) - float(r["streams"][1]["duration"])) < 0.15
    g.click("#vdk")
    g.wait_for_timeout(500)
    g.click("#vdx")
    g.wait_for_function("!vdk.disabled")
    print("mégse:", g.inner_text("#vdi"))
    b.close()
