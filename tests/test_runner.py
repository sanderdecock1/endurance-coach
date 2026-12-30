"""Someone who only runs: no FTP, no swim pace, no pool. The builders, the Sunday check-in and the chat have to work without them."""
import json, os, sys, tempfile
from datetime import datetime
from pathlib import Path
REPO = Path(__file__).resolve().parents[1]; TMP = Path(tempfile.mkdtemp(prefix="ec_runner_")) / "t"; os.environ.update(COACH_ROOT=str(TMP), COACH_ZWIFT=str(TMP / "zwift"), DEMO_TODAY="2027-03-10", PYTHONUTF8="1"); sys.dont_write_bytecode = True
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")
sys.path[:0] = [str(REPO / "demo"), str(REPO / "app/tools/coachchat"), str(REPO / "app/tools")]
import make_demo; make_demo.make(TMP, runner=True)
import engine as X; C = X.C; bad = 0
def ok(n, c, more=""):
    global bad; bad += not c; print(("ok   " if c else "FAIL ") + n + ("" if c else f"  -> {str(more)[:700]}"))
snap = lambda f: json.loads((TMP / "snapshot" / f).read_text(encoding="utf-8")); acts = [a for a in snap("state.json")["activities"] if a["date"] < "2027-03-10"]
ok("only running and strength in the demo", {a["sport"] for a in acts} == {"run", "strength"}, {a["sport"] for a in acts})
data = (TMP / "site/data.js").read_text(encoding="utf-8"); ok("threshold pace is there, an FTP is not", '"threshold_pace"' in data and "FTP None" not in data and "None W" not in data)
import pool_check; MON, NEXT, EX = "2027-03-08", "2027-03-15", {"activities": acts, "health": snap("health.json")["days"], "comments": [], "moves": [], "matches": [], "checkins": []}; POOL = pool_check.hours(MON)
C.wr(C.PROP / f"{NEXT}_export.json", {**EX, "checkins": [{"week": MON, "updated_at": "2027-03-14T17:00:00Z", "overall": 4, "sleep": 4, "motivation": 4, "calf": 0, "shoulder": 0, "hours": 7}]})
w = C.context(NEXT, datetime(2027, 3, 14, 20)); ok("the Sunday check-in knows the sports and allows no swimming", w["sports"] == ["run", "strength"] and w["limits"]["swim_m"] == 0, (w["sports"], w["limits"]))
steps = lambda mins: ([{"name": "Easy", "dur": f"{mins} min", "target": "HR 134–146", "zone": "z2"}], [{"k": "work", "s": mins * 60, "hr": [134, 146]}])
def session(mins, **k): a, b = steps(mins); return {"sport": "run", "title": "Run — easy", "duration_min": mins, "load": round(mins * .95), "purpose": "Aerobic base", "steps": a, "exec": b, **k}
c = X.week_facts(MON, EX, datetime(2027, 3, 10, 9), POOL); key = next(q["key"] for q in c["planned_now"] if q["key"].startswith("2027-03-10:run"))
P = lambda s: {"week": MON, "summary": "An easy run instead of the hard one", "reason": "Tired legs", "changes": [{"op": "replace", "key": key, "session": s}]}
card, _, _, E = X.check(P(session(40)), c); ok("the chat can make a run easier", card and not E, E)
swim = {"sport": "swim", "title": "Swim — technique", "duration_min": 45, "load": 34, "distance": "2000 m", "pool_m": 25, "start": "07:00", "purpose": "Technique", "steps": [{"name": "Steady", "dur": "2000 m", "target": "Easy", "zone": "z2"}], "exec": [{"k": "work", "m": 2000}]}
E = X.check(P(swim), c)[3]; ok("a swim is refused for a runner", any("swimming" in str(e) for e in E), E)
g = X.FakeGarmin(); X.apply(P(session(40)), X.mark(P(session(40)), X.week_facts(MON, EX, datetime(2027, 3, 10, 9), POOL)), EX, datetime(2027, 3, 10, 9), POOL, g, lambda *a: 0, "tired"); s = [s for d in C.rd(C.PLAN)["days"] if d["date"] == "2027-03-10" for s in d["sessions"]]; ok("and the change reaches the plan and the stand-in Garmin", s[0]["duration_min"] == 40 and g.d["lib"], s)
make_demo.make(TMP / "fresh", fresh=True, runner=True); ok("a runner on day one, without history", (TMP / "fresh/site/data.js").exists())
import subprocess; live = TMP.parent / "live"; r = subprocess.run([sys.executable, str(REPO / "demo/build_live.py"), str(live)], capture_output=True, text=True, encoding="utf-8", env={k: v for k, v in os.environ.items() if k not in ("MOVES", "COACH_ROOT")})
ok("the live demo builds, for both sports", r.returncode == 0 and all((live / s / f).exists() for s in ("triathlon", "running") for f in ("index.html", "demo.js", "demo/state.json", "demo/chat.json", "routes-run.json")), r.stderr)
print(f"{bad} wrong" if bad else "runner: all fine"); sys.exit(bool(bad))
