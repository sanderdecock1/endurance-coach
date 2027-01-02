"""Make the folder that goes to Cloudflare: app/web/dist (the files of the dashboard, the guide of the coach, the settings).  python app/tools/build_cloud.py
Cloudflare runs this after every push (docs/cloud.md). MOVES = the folder with the 3D exercises (web_next/moves/pack.mjs), when there is one. D1_ID = the id of the database, D1_NAME = its name (coach)."""
import json, os, re, shutil, subprocess, sys
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]; WEB = REPO / "app/web"; OUT = WEB / "dist"; PUB = OUT / "public"
if OUT.exists(): shutil.rmtree(OUT)
shutil.copytree(REPO / "app/web_next/public", PUB, ignore=shutil.ignore_patterns("data.js", "pmc.js", "season.js", "reports.js"))
subprocess.run([sys.executable, str(REPO / "app/web_next/tools/stamp.py"), str(PUB)], check=True)
shutil.copy2(REPO / "templates/dashboard/leaderboard.js", PUB); (PUB / "coach").mkdir()
for f in (WEB / "coach").glob("*.md"): shutil.copy2(f, PUB / "coach")
for f in ("training-methods", "load-and-recovery", "nutrition", "race-execution"): shutil.copy2(REPO / f"skills/adaptive-endurance-coach/references/{f}.md", PUB / "coach")
shutil.copy2(REPO / "app/library/swim_drills.json", PUB / "coach")
if os.environ.get("MOVES"):   # after stamp.py: these files have a folder name of their own (v1) and never change
    M = Path(os.environ["MOVES"]); shutil.copytree(M / "v1", PUB / "v1")
    for f in ("LICENSE.txt", "gym3d-LICENSE.txt"): shutil.copy2(M / f, PUB / "v1")
    c = json.loads((REPO / "app/web_next/public/moves.json").read_text(encoding="utf-8")); g = dict(c["groups"]); r = json.loads((REPO / "app/library/strength_moves.json").read_text(encoding="utf-8")); ids = {e["i"] for e in c["list"]}
    gone = [i for v in r["rules"].values() for i in v if i not in ids] + [i for i in ids for s in ("male", "female") if not (PUB / f"v1/clips/{i}-{s}.gz").exists() or not (PUB / f"v1/thumbs/{i}-{s}.webp").exists()]
    if gone: sys.exit(f"3D exercises: {len(gone)} missing, such as {gone[:5]}")
    (PUB / "coach/moves.json").write_text(json.dumps({"list": [[e["i"], e["n"], g[e["g"]], c["muscles"][e["m"][0][0]]] for e in c["list"]], "rules": r["rules"], "notes": r["notes"]}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
t = (WEB / "wrangler.cloud.toml").read_text(encoding="utf-8").replace("DATABASE_ID", os.environ.get("D1_ID", "local")); t = re.sub(r'database_name = ".*"', f'database_name = "{os.environ.get("D1_NAME", "coach")}"', t)
(OUT / "wrangler.toml").write_text(t, encoding="utf-8"); print("app/web/dist is ready:", sum(1 for f in PUB.rglob("*") if f.is_file()), "files")
