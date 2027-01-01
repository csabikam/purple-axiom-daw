"""A próbák közös részei. Az oldalakat a `node build.mjs` és a `node build.mjs --proba` készíti el."""
from pathlib import Path

GYOKER = Path(__file__).resolve().parent.parent
APP = (GYOKER / "index.html").as_uri()
PROBA = (GYOKER / "ideiglenes" / "proba.html").as_uri()
KEZDO = (GYOKER / "ideiglenes" / "kezdo.html").as_uri()
