"""The rules around the plan, with the invented athlete of the demo and a stand-in for Garmin: weekly check-in facts and limits, a change from the chat, the builders."""
import json, os, sys, tempfile
from datetime import datetime, timedelta
from pathlib import Path
REPO = Path(__file__).resolve().parents[1]; TMP = Path(tempfile.mkdtemp(prefix="ec_plan_")) / "t"; os.environ.update(COACH_ROOT=str(TMP), COACH_ZWIFT=str(TMP / "zwift"), DEMO_TODAY="2027-03-10", PYTHONUTF8="1"); sys.dont_write_bytecode = True
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")
sys.path[:0] = [str(REPO / "demo"), str(REPO / "app/tools/coachchat"), str(REPO / "app/tools")]
import make_demo; make_demo.make(TMP)
import engine as X, settings; C = X.C; bad = 0
def ok(n, c, more=""):
    global bad; bad += not c; print(("ok   " if c else "FAIL ") + n + ("" if c else f"  -> {str(more)[:700]}"))
MON, NOW = "2027-03-08", datetime(2027, 3, 10, 9, 0); snap = lambda f: json.loads((TMP / "snapshot" / f).read_text(encoding="utf-8")); acts = [a for a in snap("state.json")["activities"] if a["date"] < "2027-03-10"]
EX = {"activities": acts, "health": snap("health.json")["days"], "comments": [], "moves": [], "matches": [], "checkins": []}; import pool_check; POOL = pool_check.hours(MON)
ok("words in the prompts are filled in", (t := settings.fill("{NAME} {COACH} {GOAL}")) == "Alex Coach Puckie Lakeside Long Distance on 2027-09-12", t)
for f in ("coachchat/prompt.md", "sunday_checkin_prompt.md", "weekly_report_prompt.md"):
    left = [w for w in ("{NAME}", "{COACH}", "{GOAL}", "{TONE}") if w in settings.fill((REPO / "app/tools" / f).read_text(encoding="utf-8"))]; ok(f"nothing left to fill in: {f}", not left, left)
ok("no pool in the settings: every hour is open", POOL[0][0] == "00:00 - 23:59" and len(POOL) == 7)
c = X.week_facts(MON, EX, NOW, POOL); keys = {q["key"]: q for q in c["planned_now"]}; ride = "2027-03-10:bike:0"; ok("facts of the week", ride in keys and not keys[ride]["past"], list(keys))
new = {"sport": "bike", "title": "Bike — Easy indoor ride", "duration_min": 50, "load": 33, "purpose": "Easy aerobic work", "time_hint": "Indoor", "steps": [{"name": "Endurance", "dur": "50 min", "target": "140–155 W", "zone": "z2"}],
       "exec": [{"k": "warmup", "s": 600, "w": [100, 140]}, {"k": "work", "s": 2100, "w": [140, 155], "cad": 90}, {"k": "cooldown", "s": 300, "w": [90, 110]}]}
P = lambda **k: {"week": MON, "summary": "Easy ride instead of the hard one", "reason": "Tired legs", "changes": [{"op": "replace", "key": ride, "session": {**new, **k}}]}
card, _, _, E = X.check(P(), c); ok("a good change is accepted", card and not E, E); ok("a hard 'easy ride' is refused", bool(X.check(P(exec=[{"k": "work", "s": 3000, "w": [200, 215]}]), c)[3])); ok("health data in a public text is refused", bool(X.check(P(purpose="Easy because your HRV is low"), c)[3])); ok("a session that is over is refused", bool(X.check({**P(), "changes": [{"op": "remove", "key": "2027-03-08:strength:0"}]}, c)[3]))
g = X.FakeGarmin(); warn = X.apply(P(), X.mark(P(), X.week_facts(MON, EX, NOW, POOL)), EX, NOW, POOL, g, lambda *a: 0, "tired"); s = [s for d in C.rd(C.PLAN)["days"] if d["date"] == "2027-03-10" for s in d["sessions"]]
ok("the change is in the plan and on the stand-in Garmin", s[0]["title"] == "Bike — Easy indoor ride" and any("Easy indoor" in w["workoutName"] for w in g.d["lib"].values()), (warn, s))
C.wr(C.PROP / "2027-03-15_export.json", {**EX, "checkins": [{"week": MON, "updated_at": "2027-03-14T17:00:00Z", "overall": 4, "sleep": 4, "motivation": 4, "calf": 1, "shoulder": 0, "hours": 9}]}); w = C.context("2027-03-15", datetime(2027, 3, 14, 20)); ok("the Sunday check-in has its facts and limits", w["limits"]["minutes"] == 540 and w["form"] and w["planned_now"] and w["recovery"] in ("good", "careful", "poor"), w["limits"])
W = C.week("2027-03-15"); pk = [q["key"] for q in w["planned_now"]]; keep = {"week": "2027-03-15", "summary": "x", "days": [{"date": d, "sessions": [{"keep": k} for k in pk if k[:10] == d]} for d in W], "approvals": [], "thresholds": None, "questions": [], "loads": [], "changes": [], "log": {}, "public_decision": None}
try: out = C.check(keep, w); ok("more hours than the athlete has is refused", "minute" in str(out) or "hour" in str(out) or "540" in str(out), out)
except Exception as e: ok("the limits run", False, repr(e))
data = (TMP / "dashboard/data.js").read_text(encoding="utf-8"); ok("private site: food and weight are in the page data", '"kcal"' in data and "bodyweight_kg" in data)
import subprocess; cf = settings.load(); cf["public"] = True; (TMP / "config.json").write_text(json.dumps(cf), encoding="utf-8"); subprocess.run([sys.executable, str(REPO / "app/tools/build_dashboard.py")], check=True, capture_output=True); data = (TMP / "dashboard/data.js").read_text(encoding="utf-8"); ok("public site: they are not", '"kcal"' not in data and "bodyweight_kg" not in data)
make_demo.make(TMP, fresh=True); ok("day one, nothing done yet: every builder works", "null" in (TMP / "dashboard/pmc.js").read_text())
print("plan:", "all fine" if not bad else f"{bad} failed"); sys.exit(bool(bad))
