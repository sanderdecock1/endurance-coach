"""Make the folder that goes to Cloudflare: app/web/dist (the files of the dashboard, the guide of the coach, the settings).  python app/tools/build_cloud.py
Cloudflare runs this after every push (docs/cloud.md). D1_ID = the id of the database, D1_NAME = its name (coach)."""
import os, re, shutil, subprocess, sys
from pathlib import Path
REPO = Path(__file__).resolve().parents[2]; WEB = REPO / "app/web"; OUT = WEB / "dist"; PUB = OUT / "public"
if OUT.exists(): shutil.rmtree(OUT)
shutil.copytree(REPO / "app/web_next/public", PUB, ignore=shutil.ignore_patterns("data.js", "pmc.js", "season.js", "reports.js"))
subprocess.run([sys.executable, str(REPO / "app/web_next/tools/stamp.py"), str(PUB)], check=True)
shutil.copy2(REPO / "templates/dashboard/leaderboard.js", PUB); (PUB / "coach").mkdir()
for f in (WEB / "coach").glob("*.md"): shutil.copy2(f, PUB / "coach")
for f in ("training-methods", "load-and-recovery", "nutrition", "race-execution"): shutil.copy2(REPO / f"skills/adaptive-endurance-coach/references/{f}.md", PUB / "coach")
shutil.copy2(REPO / "app/library/swim_drills.json", PUB / "coach")
t = (WEB / "wrangler.cloud.toml").read_text(encoding="utf-8").replace("DATABASE_ID", os.environ.get("D1_ID", "local")); t = re.sub(r'database_name = ".*"', f'database_name = "{os.environ.get("D1_NAME", "coach")}"', t)
(OUT / "wrangler.toml").write_text(t, encoding="utf-8"); print("app/web/dist is ready:", sum(1 for f in PUB.rglob("*") if f.is_file()), "files")
