"""Where are street lights? Lamps, roads marked lit or unlit, and built-up areas from OpenStreetMap, for the area of the runs. Writes <root>/routes/light.json. Asks for a region, not for the address."""
import json, os, sys, urllib.parse, urllib.request
from pathlib import Path
ROOT = Path(os.environ.get("COACH_ROOT") or Path.home() / ".training") / "routes"; H = json.loads((ROOT / "home.json").read_text(encoding="utf-8")); a, b = round(H["lat"], 1), round(H["lon"], 1); box = f"({a-.13:.2f},{b-.22:.2f},{a+.17:.2f},{b+.21:.2f})"
def ask(q): return json.load(urllib.request.urlopen(urllib.request.Request("https://overpass-api.de/api/interpreter", data=urllib.parse.urlencode({"data": f"[out:json][timeout:90];({q});out geom qt;"}).encode(), headers={"User-Agent": "coach-routes/1.0"}), timeout=100))["elements"]
E = ask(f'node["highway"="street_lamp"]{box};way["highway"]["lit"]{box};way["landuse"="residential"]{box};relation["landuse"="residential"]{box};'); pt = lambda g: [[round(p["lat"], 5), round(p["lon"], 5)] for p in g if p]
o = {"lamps": [[round(e["lat"], 5), round(e["lon"], 5)] for e in E if e["type"] == "node"], "lit": [], "unlit": [], "built": []}
for e in E:
    if e["type"] == "way" and "highway" in e["tags"]: o["unlit" if e["tags"]["lit"] in ("no", "disused") else "lit"].append(pt(e["geometry"]))
    elif e["type"] == "way": o["built"].append(pt(e["geometry"]))
    elif e["type"] == "relation": o["built"] += [pt(m["geometry"]) for m in e["members"] if m.get("role") == "outer" and m.get("geometry") and m["geometry"][0] == m["geometry"][-1]]
(ROOT / "light.json").write_text(json.dumps(o, separators=(",", ":")), encoding="utf-8"); print(box, {k: len(v) for k, v in o.items()})
