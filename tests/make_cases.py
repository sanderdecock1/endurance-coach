"""Answers of the Python rules (coachweek.py, engine.py, pmc.py) for the invented athlete, so test_rules.mjs can compare the JavaScript with them: python make_cases.py <out.json> [triathlete|runner]"""
import copy, json, os, sys, tempfile
from datetime import date, datetime
from pathlib import Path
REPO = Path(__file__).resolve().parents[1]; TMP = Path(tempfile.mkdtemp(prefix="ec_cases_")) / "t"; os.environ.update(COACH_ROOT=str(TMP), COACH_ZWIFT=str(TMP / "zwift"), DEMO_TODAY="2027-03-10", PYTHONUTF8="1"); sys.dont_write_bytecode = True
sys.path[:0] = [str(REPO / "demo"), str(REPO / "app/tools/coachchat"), str(REPO / "app/tools")]
import make_demo
OUT = {"sets": []}
def state(C):
    per = lambda d: {f.stem: C.rd(f) for f in (TMP / d).glob("*.json")} if (TMP / d).exists() else {}
    return {"config": C.rd(TMP / "config.json"), "plan": C.rd(C.PLAN), "ids": C.rd(C.IDS, {}), "season": C.rd(TMP / "plans/season_outline.json"), "questions": C.rd(TMP / "plans/questions.json"), "daily": C.rows(TMP / "metrics/daily_load.csv"), "planned": C.rows(TMP / "metrics/planned_load.csv"), "baseline": per("plans/baseline"), "suggested": per("plans/suggested")}

for runner in ([w == "runner" for w in sys.argv[2:]] or (False, True)):
    make_demo.make(TMP, runner=runner)
    import engine as X; C, P = X.C, X.C.pmc(); snap = lambda f: json.loads((TMP / "snapshot" / f).read_text(encoding="utf-8")); MON, NXT = "2027-03-08", "2027-03-15"
    plan = C.rd(C.PLAN); K = C.keyed(plan["days"]); ids = {k: {"id": 7000 + i, "name": "AEC · " + s["title"], "day": d} for i, (k, (d, s)) in enumerate(K.items()) if "2027-03-08" <= d <= "2027-03-21" and i % 4}; C.wr(C.IDS, ids)
    q = {"asked": [{"id": "swim-test", "week": MON, "text": "Move it?", "options": [{"label": "Yes", "approves": "move_test"}]}, {"id": "ftp", "week": MON, "text": "New FTP?", "options": [{"label": "Yes, 230", "approves": "thresholds", "value": {"ftp": 230}}]}]}; C.wr(TMP / "plans/questions.json", q)
    C.wr(TMP / "plans/suggested/2027-03-29.json", {"week": "2027-03-29", "items": [{"date": "2027-03-30", "sport": "run", "title": "Easy run", "min": 40, "target": "Easy"}, {"date": "2027-04-01", "sport": "strength", "title": "Core", "note": "Short"}]})
    acts = [a for a in snap("state.json")["activities"] if a["date"] < "2027-03-10"]; H = snap("health.json")["days"]
    base = {"activities": acts, "health": H, "comments": [], "moves": [], "matches": [], "checkins": []}
    form = {"week": MON, "updated_at": "2027-03-14T17:00:00Z", "overall": 4, "sleep": 4, "motivation": 4, "calf": 1, "shoulder": 0, "hours": 9, "notes": "The hotel has a small gym on Friday", "q_swim-test": "Yes", "q_ftp": "Yes, 230"}
    bad_h = [{**h, "rhr": h["rhr"] + (9 if h["date"] > "2027-03-06" else 0), "hrv_weekly": 40, "hrv_lo": 50, "sleep_s": 21000} for h in H]
    some = acts[-1]["id"]; run = next(a["id"] for a in reversed(acts) if a["sport"] == "run")
    exs = {"plain": base, "form": {**base, "checkins": [form]}, "tired": {**base, "checkins": [{**form, "motivation": 1, "sleep": 1, "hours": None}]}, "poor": {**base, "health": bad_h}, "one sign": {**base, "health": [{**h, "sleep_s": 21000} for h in H]},
           "pain": {**base, "checkins": [{**form, "calf": 5, "shoulder": 6}]}, "note": {**base, "comments": [{"target": f"act:{run}", "text": "My left calf hurts after ten minutes", "pain": 6, "rpe": 7, "updated_at": "2027-03-14T08:00:00Z"}, {"target": "plan:2027-03-13:swim:0", "text": "", "pain": 4, "rpe": None, "updated_at": "2027-03-13T08:00:00Z"}]},
           "moved": {**base, "moves": [{"session_key": k, "to_date": C.plus(k[:10], 1)} for k in K if k[:10] in ("2027-03-11", "2027-03-16")], "matches": [{"activity_id": some, "session_key": next(k for k in K if k[:10] == "2027-03-12")}]}}
    S = {"name": "runner" if runner else "triathlete", "state": state(C), "ex": exs, "context": [], "check": [], "facts": [], "change": [], "workout": [], "pmc": []}
    def ctx(ex, mon, now):
        C.PROP = TMP / "proposals"; C.wr(C.PROP / f"{mon}_export.json", exs[ex]); return C.context(mon, now)
    for ex in exs:
        for mon, now in ((NXT, datetime(2027, 3, 14, 20)), (MON, datetime(2027, 3, 10, 5)), ("2027-03-29", datetime(2027, 3, 28, 20)), ("2027-04-05", datetime(2027, 4, 4, 9)), ("2027-02-01", datetime(2027, 1, 31, 20))):
            S["context"].append({"ex": ex, "mon": mon, "now": now.isoformat(), "out": ctx(ex, mon, now)})
    # ---- proposals for a week
    easy = {"sport": "run", "title": "Run — easy", "duration_min": 40, "load": 38, "purpose": "Easy running.", "steps": [{"name": "Easy", "dur": "40 min", "target": "HR 134–146", "zone": "z2"}], "exec": [{"k": "work", "s": 2400, "hr": [134, 146]}]}
    ride = {"sport": "bike", "title": "Bike — easy", "duration_min": 50, "load": 33, "purpose": "Easy", "steps": [{"name": "Easy", "dur": "50 min", "target": "140 W", "zone": "z2"}], "exec": [{"k": "warmup", "s": 600, "w": [100, 140]}, {"k": "work", "s": 2100, "w": [140, 155], "cad": 90}, {"k": "cooldown", "s": 300, "w": [90, 110]}]}
    swim = {"sport": "swim", "title": "Swim — technique", "duration_min": 40, "load": 28, "distance": "1500 m", "pool_m": 25, "start": "07:00", "purpose": "Form", "steps": [{"name": "Steady", "dur": "1500 m", "target": "easy", "zone": "z2"}], "exec": [{"x": 10, "do": [{"k": "work", "m": 150, "pace": ["2:10", "2:00"], "txt": "long"}, {"k": "rest", "s": 20}]}]}
    gym = {"sport": "strength", "title": "Strength — core", "duration_min": 30, "load": 18, "purpose": "Core", "notes": "Stay tall.", "steps": [{"name": "Plank", "dur": "3×30 s", "target": "RPE 6", "zone": "strength"}], "exec": [{"x": 3, "do": [{"k": "work", "reps": 10, "ex": "Plank", "cat": "PLANK"}, {"k": "rest", "lap": True}]}]}
    hard = {**easy, "title": "Run — threshold", "steps": [{"name": "Hard", "dur": "40 min", "target": "HR 165", "zone": "z4"}], "exec": [{"k": "work", "s": 2400, "pace": ["5:05", "4:50"]}]}
    test = {**ride, "title": "Bike — test", "steps": [{"name": "All out", "dur": "20 min", "target": "max", "zone": "test"}]}
    def props(c):
        ks = [p["key"] for p in c["planned_now"]]; ok = {p["key"]: p for p in c["planned_now"]}
        def kept(k): return {"keep": k, **({} if ok[k]["on_garmin"] else {"exec": {"run": easy, "bike": ride, "swim": swim, "strength": gym}[k.split(":")[1]]["exec"]}), **({"pool_m": 25, "start": "07:00"} if ":swim:" in k else {})}
        good = {"week": c["week"], "summary": "The week stays as planned", "days": [{"date": d, "sessions": [kept(k) for k in ks if k[:10] == d]} for d in c["days"]], "approvals": [], "thresholds": None, "questions": [], "loads": [], "changes": [], "log": {}, "public_decision": None}
        yield good
        def v(**k): return {**copy.deepcopy(good), **k}
        def day(i, s, keep=True): p = v(); L = p["days"][i]["sessions"]; p["days"][i]["sessions"] = (L if keep else []) + [copy.deepcopy(s)]; return p
        for s in (easy, ride, swim, gym, hard, test):
            for i in (2, 5): yield day(i, s, False); yield day(i, s)
        yield {k: x for k, x in good.items() if k != "log"}; yield v(week="2027-01-04"); yield v(days=good["days"][:6]); yield v(summary="Short"); yield v(summary="Your HRV is low, so an easy week"); yield v(summary="The hotel has a small gym on Friday, so strength there")
        yield v(days=[{**d, "sessions": []} for d in good["days"]]); yield day(3, {"keep": "2027-03-01:run:0"}); yield day(3, {"sport": "run"}); yield day(3, {**easy, "sport": "row"})
        if ks: yield day(6, kept(ks[0])); yield day(c["days"].index(ks[0][:10]), kept(ks[0]))
        for ch in ({"duration_min": 500}, {"load": 501}, {"duration_min": 240, "load": 400}, {"steps": [{"name": "x"}]}, {"purpose": "Motivation 3/10"}, {"exec": []}, {"exec": [{"k": "go", "s": 2400}]}, {"exec": [{"k": "work", "s": 2400, "m": 100}]}, {"exec": [{"k": "work", "s": 2400, "hr": [150, 140]}]},
                   {"exec": [{"k": "work", "s": 2400, "hr": [140, 160]}]}, {"exec": [{"k": "work", "s": 2400, "w": [100, 120]}]}, {"exec": [{"k": "work", "s": 2400, "pace": ["4:50", "5:05"]}]}, {"exec": [{"k": "work", "s": 1200}]}, {"exec": [{"k": "work", "m": 7000}]}): yield day(5, {**easy, **ch}, False)
        if c["thresholds"]["ftp"]:
            for w in ([200, 215], [140, 500]): yield day(5, {**ride, "exec": [{"k": "work", "s": 3000, "w": w}]}, False)
        for ch in ({"start": None}, {"start": "23:40"}, {"pool_m": 33}, {"distance": "3000 m"}, {"distance": "1.5 km"}, {"pool_m": 50}, {"distance": "9000 m", "exec": [{"k": "work", "m": 9000}]}): yield day(5, {**swim, **ch}, False)
        qn = {"id": "ftp-new", "text": "New FTP?", "options": [{"label": "Yes", "approves": "thresholds", "value": {"ftp": 230}}]}
        yield v(questions=[qn]); yield v(questions=[qn] * 4); yield v(questions=[{"id": "X", "text": ""}]); yield v(questions=[{**qn, "options": [{"label": "", "approves": "all"}]}]); yield v(questions=[{**qn, "options": [{"label": "Yes", "approves": "thresholds", "value": {"vo2": 60}}]}])
        yield v(thresholds={"ftp": 230}); yield v(thresholds={"ftp": 230}, approvals=[{"what": "thresholds", "question": "ftp"}]); yield v(thresholds={"ftp": 240}, approvals=[{"what": "thresholds", "question": "ftp"}]); yield v(thresholds={"vo2": 1}); yield v(thresholds={"ftp": 240}, approvals=[{"what": "thresholds", "quote": "the hotel has a small gym"}])
        yield v(days=[{**d, "sessions": [s for s in d["sessions"] if s["keep"] not in c["tests_this_week"]]} for d in good["days"]]); yield {**v(days=[{**d, "sessions": [s for s in d["sessions"] if s["keep"] not in c["tests_this_week"]]} for d in good["days"]]), "approvals": [{"what": "move_test", "question": "swim-test"}]}
        L = {"date": "2027-03-09", "sport": "run", "load": 48, "method": "hr", "activity_id": "99", "note": "x"}
        yield v(loads=[L]); yield v(loads=[{**L, "method": "guess"}]); yield v(loads=[{**L, "activity_id": str(some)}]); yield v(loads=[{**L, "load": 0}]); yield v(public_decision={"decision": "Less, resting heart rate is up"})
    for ex, mon, now in [(e, NXT, datetime(2027, 3, 14, 20)) for e in exs] + [("plain", MON, datetime(2027, 3, 10, 5)), ("form", "2027-03-29", datetime(2027, 3, 28, 20)), ("plain", "2027-03-29", datetime(2027, 3, 28, 20))]:
        c = ctx(ex, mon, now)
        for p in props(c): S["check"].append({"ex": ex, "mon": mon, "now": now.isoformat(), "prop": copy.deepcopy(p), "out": C.check(p, c)})
    # ---- changes during a week
    NOW = datetime(2027, 3, 10, 9); C.PROP = X.CHAT / "week"
    import pool_check
    for ex in exs:
        for mon in (MON, NXT, "2027-03-29"):
            f = lambda: X.week_facts(mon, exs[ex], NOW, pool_check.hours(mon), "my legs are really very tired today"); c = f(); S["facts"].append({"ex": ex, "mon": mon, "now": NOW.isoformat(), "out": c}); ks = [p["key"] for p in c["planned_now"]]; W = c["days"]; ch = []
            for k in ks:
                ch += [[{"op": "remove", "key": k}], [{"op": "move", "key": k, "to": W[6]}], [{"op": "move", "key": k, "to": k[:10]}]] + [[{"op": "replace", "key": k, "session": s}] for s in (easy, ride, swim, gym, hard, test)]
            ch += [[{"op": "add", "date": d, "session": s}] for d in (W[1], W[4], "2027-05-01") for s in (easy, swim, {**easy, "exec": []}, {**easy, "sport": "row"}, {**easy, "duration_min": 300, "load": 280})]
            ch += [[], [{"op": "swap"}], [{"op": "remove", "key": "nope"}], [{"op": "add", "session": easy}], [{"op": "remove", "key": ks[-1]}] * 2, [{"op": "remove", "key": ks[-1]}, {"op": "add", "date": W[6], "session": {**easy, "purpose": "Because my legs are really very tired"}}]]
            for x in ch:
                p = {"week": mon, "summary": "An easier day this week", "reason": "Tired legs", "changes": x}; card, w, moves, E = X.check(copy.deepcopy(p), c); S["change"].append({"ex": ex, "mon": mon, "now": NOW.isoformat(), "prop": p, "card": card, "moves": moves, "out": E})
            p = {"week": mon, "summary": "x", "reason": "", "changes": [{"op": "remove", "key": ks[-1]}]}; S["change"].append({"ex": ex, "mon": mon, "now": NOW.isoformat(), "prop": p, "card": X.check(p, c)[0], "moves": [], "out": X.check(p, c)[3]})
    for s in (easy, ride, swim, gym, hard): S["workout"].append({"s": s, "ftp": 231, "out": C.workout(s, s, 231)})
    for t in ("2027-03-10", "2027-03-31", "2026-10-01"):
        a = {d: v for d, v in P.read_loads(TMP / "metrics/daily_load.csv").items() if d.isoformat() <= t}; b = {d: v for d, v in P.read_loads(TMP / "metrics/planned_load.csv").items() if d.isoformat() > t}; r = P.compute(a, b, 32, 32, date.fromisoformat(t)); S["pmc"].append({"today": t, "rows": r, "summary": P.summarize(r, None)})
    OUT["sets"].append(S)
Path(sys.argv[1]).write_text(json.dumps(OUT, ensure_ascii=False), encoding="utf-8"); print(sum(len(s[k]) for s in OUT["sets"] for k in ("context", "check", "facts", "change", "workout", "pmc")), "cases")
