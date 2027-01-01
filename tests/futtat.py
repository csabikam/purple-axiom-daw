"""Lefuttatja a próbákat. Használat: python tests/futtat.py [név ...]

Előtte: pip install playwright pillow && playwright install chromium
Hibának számít a kivétel és az oldalon keletkezett programhiba; a mért értékeket a próbák kiírják.
"""
import subprocess
import sys
from pathlib import Path

itt = Path(__file__).resolve().parent
gyoker = itt.parent
for kapcsolo in ([], ["--proba"]):
    subprocess.run(["node", "build.mjs", *kapcsolo], cwd=gyoker, check=True)
nevek = sys.argv[1:] or ["alap"] + sorted(f.stem for f in itt.glob("*.py") if f.stem not in ("alap", "kozos", "futtat"))
rossz = []
for nev in nevek:
    try:
        r = subprocess.run([sys.executable, str(itt / f"{nev}.py")], cwd=gyoker / "ideiglenes", capture_output=True, text=True, timeout=400)
        ki, jo = r.stdout + r.stderr, r.returncode == 0 and not any(s.startswith("ERR") for s in r.stdout.splitlines())
    except subprocess.TimeoutExpired:
        ki, jo = "lejárt az idő", False
    print(("rendben  " if jo else "HIBA     ") + nev, flush=True)
    if not jo:
        rossz.append(nev)
        print(ki[-1500:])
    elif len(sys.argv) > 1:
        print(ki)
sys.exit(1 if rossz else 0)
