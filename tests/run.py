"""All tests, at the same time: python tests/run.py   (nothing real is touched, nothing goes online)"""
import shutil, subprocess, sys
from pathlib import Path
H = Path(__file__).parent; jobs = [[sys.executable, str(H / "test_setup.py")], [sys.executable, str(H / "test_plan.py")], [sys.executable, str(H / "test_runner.py")]] + ([[shutil.which("node"), "--no-warnings", str(H / x)] for x in ("test_docs.mjs", "test_team.mjs", "test_garmin.mjs", "test_insight.mjs", "test_coach.mjs", "test_daily.mjs", "test_page.mjs", "test_mcp.mjs", "test_moves.mjs", "test_share.mjs", "test_worker.mjs", "test_rules.mjs", "test_race.cjs")] if shutil.which("node") else [])
ps = [subprocess.Popen(j, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", env={**__import__("os").environ, "PYTHONUTF8": "1", "PYTHON": sys.executable}) for j in jobs]; rc = 0
for p in ps: print(p.communicate()[0]); rc |= p.returncode
sys.exit(rc)
