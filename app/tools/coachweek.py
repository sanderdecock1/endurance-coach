"""The automatic Sunday check-in, everything except the thinking. Claude writes a proposal; this file does the rest.
Run with the Garmin tool's Python (it has garminconnect):  sunday_checkin.sh does that.
  context <monday>          read the export, plan, load and pool -> proposals/<monday>_context.json (facts and limits for Claude)
  check   <monday>          check proposals/<monday>.json against the fixed limits (exit 1 + a list when something is wrong)
  apply   <monday> [--dry]  Garmin, Zwift, plan, load, nutrition, log, questions. --dry only shows what would happen
Garmin goes first and is undone when an upload fails, so a failed run leaves the old plan as it was.
Only workouts listed in plans/garmin_ids.json whose name starts with "AEC" are ever changed or removed."""
import csv, hashlib, importlib.util, json, os, re, shutil, subprocess, sys
from datetime import date, datetime, timedelta
from pathlib import Path
from xml.sax.saxutils import escape

T = Path(os.environ.get("COACH_ROOT") or Path.home() / ".training")
CODE = Path(__file__).resolve().parent; sys.path.insert(0, str(CODE)); import settings
PLAN, IDS, PROP = T / "plans/sessions.json", T / "plans/garmin_ids.json", T / "proposals"
ZWIFT = Path(os.environ.get("COACH_ZWIFT") or settings.get("zwift_dir") or T / "no-zwift")   # config.json: your folder Documents/Zwift/Workouts/<number>
PMC = next(p for p in (Path.home() / ".claude/skills/adaptive-endurance-coach/scripts/pmc.py", CODE.parents[1] / "skills/adaptive-endurance-coach/scripts/pmc.py") if p.exists())
SPORTS = {"swim": (4, "swimming"), "bike": (2, "cycling"), "run": (1, "running"), "strength": (5, "strength_training")}
CATS = set("""BENCH_PRESS CALF_RAISE CARDIO CARRY CHOP CORE CRUNCH CURL DEADLIFT FLYE HIP_RAISE HIP_STABILITY HIP_SWING HYPEREXTENSION LATERAL_RAISE
LEG_CURL LEG_RAISE LUNGE OLYMPIC_LIFT PLANK PLYO PULL_UP PUSH_UP ROW SHOULDER_PRESS SHOULDER_STABILITY SHRUG SIT_UP SQUAT TOTAL_BODY TRICEPS_EXTENSION WARM_UP""".split())
HARD = {"ss", "z4", "test"}   # z5 counts only when it lasts: strides are not a hard run
MAX_RAMP, LONG_PLUS, SWIM_PLUS, PAIN_OK, POOR_CUT = 7.0, 10, 1.10, 3, 0.80

def rd(p, default=None):
    p = Path(p); return json.loads(p.read_text(encoding="utf-8")) if p.exists() else default
def wr(p, o): p = Path(p); p.parent.mkdir(parents=True, exist_ok=True); q = p.with_suffix(p.suffix + ".new"); q.write_text(json.dumps(o, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"); os.replace(q, p)
def D(s): return date.fromisoformat(s)
def plus(s, n): return (D(s) + timedelta(days=n)).isoformat()
def week(mon): return [plus(mon, i) for i in range(7)]
def rows(p): return list(csv.DictReader(open(p, newline="", encoding="utf-8"))) if Path(p).exists() else []
def pmc():
    s = importlib.util.spec_from_file_location("pmc", PMC); m = importlib.util.module_from_spec(s); sys.modules["pmc"] = m; s.loader.exec_module(m); return m

def keyed(days):
    """{key: (date, session)}; same keys as the site: date, sport, place among that sport's sessions of the day"""
    out = {}
    for d in days:
        n = {}
        for s in d.get("sessions", []):
            i = n.get(s["sport"], 0); n[s["sport"]] = i + 1; out[f'{d["date"]}:{s["sport"]}:{i}'] = (d["date"], s)
    return out
def flat(steps):
    for s in steps or []:
        if "repeat" in s: yield from flat(s["steps"])
        else: yield s
def secs(t):
    return sum(float(a) * {"h": 3600, "min": 60, "s": 1}[u] for a, u in re.findall(r"(\d+(?:\.\d+)?)\s*(h|min|s)\b", str(t)))
def is_test(s): return any(x.get("zone") == "test" for x in flat(s.get("steps")))
def is_hard(s): return s["sport"] != "strength" and any(x.get("zone") in HARD or (x.get("zone") == "z5" and secs(x.get("dur")) > 60) for x in flat(s.get("steps")))
def metres(s):
    m = re.search(r"(\d[\d.,]*)\s*(km|m)\b", str(s.get("distance", "")))
    if not m: return 0
    return float(m[1].replace(",", ".")) * 1000 if m[2] == "km" else float(re.sub(r"[.,]", "", m[1]))

# ---------------------------------------------------------------- facts and limits
def context(mon, now=None, pool=None):
    now = now or datetime.now(); ex = rd(PROP / f"{mon}_export.json"); plan = rd(PLAN); W = week(mon)
    if not ex or "activities" not in ex: raise SystemExit("no usable export from the site")
    first = now.date().isoformat() if now.hour < 7 else plus(now.date().isoformat(), 1)
    cur = {d["date"]: d for d in plan["days"]}; base = rd(T / f"plans/baseline/{mon}.json")
    approved = base["days"] if base else [cur[x] for x in W if x in cur]
    sess = [s for d in approved for s in d["sessions"]]; ref = None
    if sess: ref = {"minutes": sum(s["duration_min"] for s in sess), "load": sum(s["load"] for s in sess), "swim_m": sum(metres(s) for s in sess if s["sport"] == "swim"),
                    "long_run_min": max([s["duration_min"] for s in sess if s["sport"] == "run"], default=0)}
    forms = {c["week"]: c for c in ex.get("checkins", [])}; form = forms.get(os.environ.get("COACH_FORM_WEEK") or plus(mon, -7))   # another week only in a dry run
    acts, H = ex["activities"], [h for h in ex.get("health", []) if h["date"] < mon]
    notes = [c for c in ex.get("comments", []) if c.get("updated_at", "")[:10] >= plus(mon, -7)]; sport_of = {f'act:{a["id"]}': a["sport"] for a in acts}
    # pain: the form, or a later note under a run or a swim
    def pain(field, sport): return max([form.get(field) or 0 if form else 0] + [c["pain"] for c in notes if c.get("pain") and (sport_of.get(c["target"]) or c["target"].split(":")[-2]) == sport and c["updated_at"][:10] >= plus(mon, -3)])
    calf, shoulder = pain("calf", "run"), pain("shoulder", "swim")
    # recovery: one weak sign = careful, two = poor. Never on a single number.
    signs = []; hv = [h for h in H if h.get("hrv_weekly") and h.get("hrv_lo")][-3:]
    if len(hv) == 3 and D(hv[-1]["date"]) >= D(mon) - timedelta(4) and all(h["hrv_weekly"] < h["hrv_lo"] for h in hv): signs.append("7-day HRV below the normal range three days running")
    rh = [h["rhr"] for h in H if h.get("rhr")]
    if len(rh) >= 14 and sum(rh[-3:]) / 3 >= sorted(rh[-31:-3])[len(rh[-31:-3]) // 2] + 5: signs.append("resting HR 5 or more above normal")
    sl = [h["sleep_s"] / 3600 for h in H[-7:] if h.get("sleep_s")]
    if len(sl) >= 4 and sum(sl) / len(sl) < 6.5: signs.append("less than 6.5 h sleep a night")
    if form and (form.get("overall", 3) <= 2 or form.get("motivation", 3) <= 2): signs.append("the athlete rated the week or motivation 2 or lower")
    if form and form.get("sleep", 3) <= 1: signs.append("the athlete rated sleep 1 out of 5")
    recovery = "poor" if len(signs) >= 2 else "careful" if signs else "good"
    # what the last weeks really were
    past = [a for a in acts if a["date"] < mon]; run21 = [a["duration_s"] / 60 for a in past if a["sport"] == "run" and a["date"] >= plus(mon, -21)]
    sw = {}
    for a in past:
        if a["sport"] == "swim": k = (D(a["date"]) - timedelta(D(a["date"]).weekday())).isoformat(); sw[k] = sw.get(k, 0) + (a.get("distance_m") or 0)
    course = rd(T / "plans/season_outline.json").get("course") or {}; dry = bool(course) and not course.get("swim_m") and not sw   # a race without swimming, and never in the pool
    lw = [r for r in rows(T / "metrics/daily_load.csv") if plus(mon, -21) <= r["date"] < mon]; avg_load = sum(float(r["load"]) for r in lw) / 3
    seas = rd(T / "plans/season_outline.json"); wk = lambda m: (D(m) - D(seas["start"])).days // 7
    phase = lambda m: next((p for p in seas["phases"] if p["from"] <= wk(m) <= p["to"]), None)
    ph, nx = phase(mon), phase(plus(mon, 7)); new_block = bool(ph and ph["from"] == wk(mon) and not ref)
    prev = [d for d in plan["days"] if plus(mon, -28) <= d["date"] < mon]; pw = {}
    for d in prev: k = (D(d["date"]) - timedelta(D(d["date"]).weekday())).isoformat(); a = pw.setdefault(k, [0, 0]); a[0] += sum(s["duration_min"] for s in d["sessions"]); a[1] += sum(s["load"] for s in d["sessions"])
    top = max(pw.values(), default=[420, avg_load or 300], key=lambda a: a[1])
    lim = {"minutes": ref["minutes"] if ref else round(float(seas["sketch"].get(str(wk(mon)), 8)) * 60), "load": None, "ramp": MAX_RAMP}
    if ref is None and new_block: lim["without_block_ok"] = {"minutes": top[0], "load": round(top[1])}
    if form and form.get("hours") is not None: lim["minutes"] = round(form["hours"] * 60)
    if not form: lim["load"] = ref["load"] if ref else round(min(top[1], avg_load or top[1]))
    if recovery == "poor": c = round(POOR_CUT * (ref["load"] if ref else top[1])); lim["load"] = min(c, lim["load"] or c)
    lim["long_run_min"] = round(max(ref["long_run_min"] if ref else 0, max(run21, default=0) + LONG_PLUS)); lim["swim_m"] = round(max(ref["swim_m"] if ref else 0, SWIM_PLUS * max(sw.values(), default=0), 0 if ref or dry else 3000))
    if calf > PAIN_OK: lim["long_run_min"] = min(40, lim["long_run_min"])
    lim["no_hard"] = sorted({s for s, bad in (("run", calf > PAIN_OK), ("swim", shoulder > PAIN_OK), ("bike", False)) if bad} | ({"run", "bike", "swim"} if recovery == "poor" else set()))
    if pool is None:
        import pool_check
        try: pool = [[*p] for p in pool_check.hours(mon)]
        except Exception as e: pool = None; print("pool hours not available:", e)
    ids = rd(IDS, {}); keys = keyed([cur[x] for x in W if x in cur]); moves = {m["session_key"]: m["to_date"] for m in ex.get("moves", [])}
    asked = rd(T / "plans/questions.json", {"asked": []})["asked"]
    sports = sorted({k for k, c in (("swim", "swim_m"), ("bike", "bike_km"), ("run", "run_km")) if course.get(c)} | {s["sport"] for d in plan["days"] if d["date"] >= plus(mon, -56) for s in d["sessions"]} | {a["sport"] for a in past if a["date"] >= plus(mon, -56) and a["sport"] in ("swim", "bike", "run", "strength")})
    return {"week": mon, "days": W, "sports": sports, "made_at": now.isoformat(timespec="seconds"), "can_change_from": max(first, mon), "form": form, "form_missing": not form, "earlier_forms": [f for k, f in forms.items() if k < plus(mon, -7)],
            "session_notes": notes, "recovery": recovery, "recovery_signs": signs, "pain": {"calf": calf, "shoulder": shoulder}, "limits": lim, "approved_week": ref,
            "planned_now": [{"key": k, "date": d, "on_garmin": k in ids, "test": is_test(s), "moved_by_athlete_to": moves.get(k), "session": s} for k, (d, s) in keys.items()],
            "tests_this_week": [k for k, (d, s) in keyed(approved).items() if is_test(s)], "pool": dict(zip(W, [{"50": p[0], "25": p[1], "note": p[2]} for p in pool])) if pool else None,
            "thresholds": plan["thresholds"], "phase": ph, "hours_range": seas["range"].get(str(wk(mon))), "new_block": new_block, "next_week_starts_block": nx if nx and nx["from"] == wk(plus(mon, 7)) else None,
            "questions_asked": asked[-12:], "last_loads": lw[-20:], "logged_activity_ids": [r["activity_id"] for r in rows(T / "metrics/daily_load.csv") if r["activity_id"]]}

# ---------------------------------------------------------------- the proposal, made complete
def resolve(prop, ctx):
    """days with full sessions: a `keep` is replaced by the session as it is planned now, so it cannot change by accident"""
    now = {p["key"]: p["session"] for p in ctx["planned_now"]}; days = []
    for d in prop["days"]:
        ss = []
        for s in d["sessions"]:
            x = {k: v for k, v in s.items() if k not in ("keep", "exec", "garmin")}
            if s.get("keep"): x = {**json.loads(json.dumps(now[s["keep"]])), **{k: v for k, v in x.items() if k in ("start", "pool_m")}}
            ss.append({"status": "planned", **x})
        days.append({"date": d["date"], "sessions": ss})
    return days
def ok_given(prop, ctx, what):
    """the athlete's OK: a tapped answer that belongs to this change, or the athlete's own words from a form or note"""
    forms = [f for f in [ctx["form"], *ctx["earlier_forms"]] if f]; own = " ".join(str(v) for o in forms + ctx["session_notes"] for v in o.values() if isinstance(v, str)); squeeze = lambda t: re.sub(r"\s+", " ", t).strip().lower()
    for a in prop.get("approvals", []):
        if a.get("what") != what: continue
        if what == "new_block" and a.get("question") and a["question"] != "block-" + ctx["week"]: continue   # a yes to one block is not a yes to the next
        if a.get("question"):   # the answer has to be on the form that asked it, at most three weeks ago
            for q in ctx["questions_asked"]:
                if q["id"] != a["question"] or q["week"] < plus(ctx["week"], -21): continue
                o = next((o for o in q.get("options", []) for f in forms if f["week"] == q["week"] and f.get("q_" + q["id"]) == o["label"]), None)
                if o and o.get("approves") == what: return o.get("value") or True
        elif len(squeeze(a.get("quote", ""))) >= 8 and squeeze(a["quote"]) in squeeze(own): return {"quote": a["quote"]}
    return None

def exec_total(steps, k):
    return sum(st["x"] * exec_total(st["do"], k) if "x" in st else st.get(k, 0) or 0 for st in steps)
def exec_flat(steps):
    for st in steps:
        if "x" in st: yield from exec_flat(st["do"])
        else: yield st

def check(prop, ctx):
    E = []; bad = E.append; L, th = ctx["limits"], ctx["thresholds"]; now = {p["key"]: p for p in ctx["planned_now"]}
    for k in ("week", "summary", "days", "log", "questions", "loads", "changes"):
        if k not in prop: bad(f"field '{k}' is missing")
    if E: return E
    if prop["week"] != ctx["week"] or [d.get("date") for d in prop["days"]] != ctx["days"]: return ["days must be exactly Monday to Sunday: " + ", ".join(ctx["days"])]
    for d in prop["days"]:
        for s in d["sessions"]:
            if s.get("keep"):
                if s["keep"] not in now: bad(f"keep '{s['keep']}' is not a planned session")
                elif s["keep"][:10] != d["date"]: bad(f"{s['keep']}: a kept session stays on its own date (write it out in full to move it)")
            elif [k for k in ("sport", "title", "duration_min", "load", "purpose", "steps") if k not in s]: bad(f"{d['date']}: a new session needs sport, title, duration_min, load, purpose and steps")
            elif s["sport"] not in SPORTS: bad(f"{d['date']}: sport '{s['sport']}' is not possible")
    if E: return E
    kept = [s["keep"] for d in prop["days"] for s in d["sessions"] if s.get("keep")]
    if len(kept) != len(set(kept)): return ["the same session is kept twice"]
    days = resolve(prop, ctx); K = keyed(days); raw = dict(zip(K, [s for d in prop["days"] for s in d["sessions"]])); S = [s for _, s in K.values()]
    for k, r in raw.items():
        if r.get("keep") and r["keep"] != k: bad(f"{r['keep']}: keep the sessions of one sport in the same order on that day")
    for d in ctx["days"]:   # nothing changes on a day that has started
        if d < ctx["can_change_from"] and [r.get("keep") for k, r in raw.items() if k[:10] == d] != [k for k in now if k[:10] == d]: bad(f"{d} has already started: keep it as it is")
    for k, p in now.items():
        if p["moved_by_athlete_to"] and k not in K: bad(f"{k}: the athlete moved this session to {p['moved_by_athlete_to']}. Keep a {k.split(':')[1]} session on {k[:10]} in your answer (it follows that move)")
    mins, load = sum(s["duration_min"] for s in S), sum(s["load"] for s in S)
    if mins > L["minutes"]: bad(f"{mins} minutes planned, the limit is {L['minutes']}")
    if L["load"] is not None and load > L["load"]: bad(f"load {load}, the limit is {L['load']} ({'recovery is poor' if ctx['recovery'] == 'poor' else 'no form'})")
    if L.get("without_block_ok") and not ok_given(prop, ctx, "new_block"):
        o = L["without_block_ok"]
        if mins > o["minutes"] or load > o["load"]: bad(f"the new block has no OK yet: at most {o['minutes']} minutes and load {o['load']}")
    lr, sm = max([s["duration_min"] for s in S if s["sport"] == "run"], default=0), sum(metres(s) for s in S if s["sport"] == "swim")
    if lr > L["long_run_min"]: bad(f"longest run {lr} min, the limit is {L['long_run_min']}")
    if sm > L["swim_m"]: bad(f"{sm:.0f} m of swimming, the limit is {L['swim_m']}")
    r = ramp(ctx, prop, days)
    if r > L["ramp"]: bad(f"fitness would rise by {r:.1f} points, the limit is {L['ramp']}")
    for k, s in K.items():
        s = s[1]; r = raw[k]; n = f"{k} ({s['title']})"
        if not (0 < s["duration_min"] <= 480 and 0 <= s["load"] <= 500): bad(f"{n}: duration or load is not possible")
        if is_hard(s) and s["sport"] in L["no_hard"]: bad(f"{n}: no hard {s['sport']} this week (pain or recovery)")
        for st in flat(s["steps"]):
            if not {"name", "dur", "target", "zone"} <= set(st): bad(f"{n}: every step needs name, dur, target and zone"); break
        if s["sport"] == "swim" and ctx["pool"]:
            m = re.fullmatch(r"(\d\d):(\d\d)", str(s.get("start", ""))); w = ctx["pool"][((now.get(k) or {}).get("moved_by_athlete_to")) or k[:10]].get(str(s.get("pool_m")), "closed") if m and s.get("pool_m") in (25, 50) else None
            if w is None: bad(f"{n}: a swim needs pool_m (25 or 50) and start (HH:MM), also when it is kept")
            elif w == "closed": bad(f"{n}: the {s['pool_m']} m pool is closed that day")
            else:
                a, b = [int(x[:2]) * 60 + int(x[3:]) for x in w.split(" - ")]; t = int(m[1]) * 60 + int(m[2])
                if t < a or t + s["duration_min"] > b or t > b - 30: bad(f"{n}: starts {s['start']} for {s['duration_min']} min, but the {s['pool_m']} m pool is open {w}")
        elif s["sport"] == "swim" and not r.get("keep"): bad(f"{n}: pool hours are not known, so keep swims as they were or leave them out")
        E += check_exec(n, s, r, k in now and now[k]["on_garmin"] and r.get("keep"), th)
    for k in ctx["tests_this_week"]:
        if k in K and is_test(K[k][1]): continue
        if k.split(":")[1] in L["no_hard"] or L["minutes"] < (ctx["approved_week"] or {}).get("minutes", 0) * 0.6: continue
        if k[:10] < ctx["can_change_from"]: continue
        if not ok_given(prop, ctx, "move_test"): bad(f"{k} is a test: moving or dropping it needs the athlete's OK. Keep it, and ask a question")
    for k, (d, s) in K.items():
        if is_test(s) and k not in ctx["tests_this_week"] and not ok_given(prop, ctx, "move_test"): bad(f"{k}: a test that was not in the plan needs the athlete's OK")
    if prop.get("thresholds"):
        v = ok_given(prop, ctx, "thresholds"); new = prop["thresholds"]
        if set(new) - set(th): bad(f"thresholds can only be {sorted(th)}")
        if not v: bad("new thresholds need the athlete's OK. Ask a question with the new values, and use the old ones now")
        elif "quote" in v:
            if any(re.sub(r"\D", "", str(x)) not in re.sub(r"[^\d ]", "", v["quote"]) for x in new.values()): bad("the quote does not contain these new threshold values")
        elif any(v.get(a) != b for a, b in new.items()): bad(f"the athlete said yes to {v}, not to {new}")
    if ctx["next_week_starts_block"] and not any(q.get("id") == "block-" + plus(ctx["week"], 7) for q in prop["questions"]): bad(f"next week starts a new block: ask a question with id 'block-{plus(ctx['week'], 7)}' and an option that approves 'new_block'")
    if len(prop["questions"]) > 3: bad("at most 3 questions")
    for q in prop["questions"]:
        if not re.fullmatch(r"[a-z0-9-]{3,40}", str(q.get("id", ""))) or not q.get("text") or len(q["text"]) > 260: bad("a question needs an id (a-z, 0-9, -) and a text of at most 260 characters")
        for o in q.get("options", []):
            if not o.get("label") or o.get("approves") not in (None, "move_test", "thresholds", "new_block"): bad(f"question {q.get('id')}: options need a label, and approves can be move_test, thresholds or new_block")
            if o.get("approves") == "thresholds" and not (isinstance(o.get("value"), dict) and set(o["value"]) <= set(th)): bad(f"question {q.get('id')}: an option that approves thresholds needs value, with keys from {sorted(th)}")
    if not 10 <= len(prop["summary"]) <= 140: bad("summary: one line of 10 to 140 characters")
    E += private(prop, ctx, [s for k, (_, s) in K.items() if not raw[k].get("keep")])
    done = set(map(str, ctx["logged_activity_ids"]))
    for x in prop["loads"]:
        if not (re.fullmatch(r"\d{4}-\d\d-\d\d", str(x.get("date"))) and x.get("sport") in (*SPORTS, "other") and x.get("method") in ("power", "pace", "swim_css", "hr", "rpe", "garmin") and str(x.get("activity_id", "")).isdigit() and 0 < float(x.get("load") or 0) < 600): bad(f"load row is not complete: {x}")
        elif str(x["activity_id"]) in done: bad(f"activity {x['activity_id']} is already in the load file")
    return E

def private(prop, ctx, new):
    """the site is public: no health data and none of the athlete's own words in what everyone can read, nor in the push"""
    E = []; words = lambda t: re.findall(r"\w+", t.lower()); own = set()
    for o in [ctx["form"] or {}, *ctx["session_notes"]]:
        for k in ("constraints", "notes", "niggle_other", "text"): w = words(str(o.get(k) or "")); own |= {" ".join(w[i:i + 4]) for i in range(len(w) - 3)}
    def look(where, t):
        w = words(t)
        if re.search(r"\bHRV\b|resting (hr|heart)|readiness|\bslept\b|hangover|motivation|\b\d+\s*/\s*10\b", t, re.I): E.append(f"{where}: this text is public, so no health data")
        elif any(" ".join(w[i:i + 4]) in own for i in range(len(w) - 3)): E.append(f"{where}: this text is public, so do not quote the form or the notes")
    look("summary", prop["summary"]); look("public_decision", " ".join(str(v) for v in (prop.get("public_decision") or {}).values()))
    for s in new: look(s["title"], " ".join([s["title"], s["purpose"], s.get("notes", ""), s.get("time_hint", ""), s.get("fueling", ""), *[f"{x.get('name')} {x.get('target')} {x.get('note', '')}" for x in flat(s["steps"])]]))
    return E

def check_exec(n, s, r, on_garmin, th):
    x = r.get("exec")
    if not x: return [] if on_garmin else [f"{n}: is not on Garmin yet, so it needs exec"]
    if on_garmin: return [f"{n}: is kept and already on Garmin, so leave exec out"]
    E = []; easy = not is_hard(s)
    try:
        for st in exec_flat(x):
            if st.get("k") not in ("warmup", "work", "recover", "rest", "cooldown"): E.append(f"{n}: k must be warmup, work, recover, rest or cooldown")
            if sum(q in st for q in ("s", "m", "reps", "lap")) != 1: E.append(f"{n}: every exec step needs exactly one of s, m, reps, lap")
            for q in ("hr", "w"):
                if q in st and not (len(st[q]) == 2 and 0 < st[q][0] < st[q][1]): E.append(f"{n}: {q} must be [low, high]")
            if "w" in st and (s["sport"] != "bike" or st["w"][1] > 2.0 * (th["ftp"] or 0)): E.append(f"{n}: watts are not possible here")
            if "pace" in st and not mps(st["pace"][0], s["sport"]) < mps(st["pace"][1], s["sport"]): E.append(f"{n}: pace must be [slow, fast]")
            if easy and s["sport"] == "run" and "hr" in st and st["hr"][1] > th["easy_hr"][1]: E.append(f"{n}: an easy run stays at {th['easy_hr'][1]} bpm or lower")
            if easy and s["sport"] == "bike" and "w" in st and st.get("s", 0) > 60 and th["ftp"] and st["w"][1] > 0.77 * th["ftp"]: E.append(f"{n}: an easy ride stays under {round(.77 * th['ftp'])} W")
        if s["sport"] in ("run", "bike") and not any("m" in q or "lap" in q for q in exec_flat(x)):
            t = exec_total(x, "s") / 60
            if abs(t - s["duration_min"]) > max(3, .06 * s["duration_min"]): E.append(f"{n}: exec adds up to {t:.0f} min, but duration_min is {s['duration_min']}")
        if s["sport"] == "swim" and abs(exec_total(x, "m") - metres(s)) > max(100, .06 * metres(s)): E.append(f"{n}: exec adds up to {exec_total(x, 'm')} m, but distance is {s.get('distance')}")
        if s["sport"] == "swim" and any(q.get("m", 0) % (s.get("pool_m") or 25) for q in exec_flat(x)): E.append(f"{n}: distances must fit a {s.get('pool_m')} m pool")
        if not E: workout(s, r, 250)
    except (KeyError, TypeError, ValueError, IndexError) as e: E.append(f"{n}: exec cannot be read ({type(e).__name__}: {e})")
    return E

def ramp(ctx, prop, days):
    P = pmc(); root = T / "metrics"; act = P.read_loads(root / "daily_load.csv"); sun = D(ctx["week"]) - timedelta(1)
    for x in prop.get("loads", []): act[D(x["date"])][x["sport"]] += float(x["load"])
    pl = {}
    for d in days:
        if d["sessions"]: pl[D(d["date"])] = {}; [pl[D(d["date"])].__setitem__(s["sport"], pl[D(d["date"])].get(s["sport"], 0) + s["load"]) for s in d["sessions"]]
    act = {d: v for d, v in act.items() if d <= sun}; R = {r["date"]: r["ctl"] for r in P.compute(act, pl, 0.0, 0.0, sun)}
    end = R.get(plus(ctx["week"], 6)) or R[max(R)]; return end - R[sun.isoformat()]

# ---------------------------------------------------------------- Garmin and Zwift
def mps(p, sport): m, s = str(p).split(":"); return (100 if sport == "swim" else 1000) / (int(m) * 60 + float(s))
STEP = {"warmup": (1, "warmup"), "cooldown": (2, "cooldown"), "work": (3, "interval"), "recover": (4, "recovery"), "rest": (5, "rest")}
def workout(s, r, garmin_ftp):
    """exec -> Garmin workout. Watts become % of the FTP that Garmin has, so the watch shows the planned watts."""
    sid, skey = SPORTS[s["sport"]]; sport = {"sportTypeId": sid, "sportTypeKey": skey}; n = [0]
    def one(st):
        n[0] += 1; o = n[0]
        if "x" in st: return {"type": "RepeatGroupDTO", "stepOrder": o, "stepType": {"stepTypeId": 6, "stepTypeKey": "repeat"}, "numberOfIterations": int(st["x"]), "smartRepeat": False,
                              "endCondition": {"conditionTypeId": 7, "conditionTypeKey": "iterations"}, "endConditionValue": float(st["x"]), "workoutSteps": [one(q) for q in st["do"]]}
        a, b = STEP[st["k"]]; c = {"s": (2, "time"), "m": (3, "distance"), "reps": (10, "reps"), "lap": (1, "lap.button")}; q = next(q for q in c if q in st)
        w = {"type": "ExecutableStepDTO", "stepOrder": o, "stepType": {"stepTypeId": a, "stepTypeKey": b}, "endCondition": {"conditionTypeId": c[q][0], "conditionTypeKey": c[q][1]}, "targetType": {"workoutTargetTypeId": 1, "workoutTargetTypeKey": "no.target"}}
        if q != "lap": w["endConditionValue"] = float(st[q])
        txt = ". ".join(t for t in (st.get("ex"), st.get("txt")) if t)
        if txt: w["description"] = txt[:500]
        if "hr" in st: w.update(targetType={"workoutTargetTypeId": 4, "workoutTargetTypeKey": "heart.rate.zone"}, targetValueOne=float(st["hr"][0]), targetValueTwo=float(st["hr"][1]))
        elif "w" in st: w.update(targetType={"workoutTargetTypeId": 2, "workoutTargetTypeKey": "power.zone"}, targetValueOne=round(st["w"][0] / garmin_ftp * 100, 1), targetValueTwo=round(st["w"][1] / garmin_ftp * 100, 1), targetValueUnit={"unitId": 253, "unitKey": "percent", "factor": 1.0})
        elif "pace" in st: w.update(targetType={"workoutTargetTypeId": 6, "workoutTargetTypeKey": "pace.zone"}, targetValueOne=round(mps(st["pace"][0], s["sport"]), 4), targetValueTwo=round(mps(st["pace"][1], s["sport"]), 4))
        if s["sport"] == "strength" and st.get("cat") in CATS: w["category"] = st["cat"]; w["exerciseName"] = ""
        return w
    steps = [one(st) for st in r["exec"]]; short = re.sub(r"^(Swim|Bike|Run|Strength)\s*(—|-|:)?\s*", "", s["title"]).strip() or s["title"]
    d = {"workoutName": f"AEC · {s['sport'].capitalize()} · {short}"[:80], "description": " ".join(t for t in (s.get("purpose", "").rstrip(".") + ".", s.get("notes", "")) if t)[:900], "sportType": sport, "workoutSegments": [{"segmentOrder": 1, "sportType": sport, "workoutSteps": steps}]}
    if s["sport"] == "swim": d.update(poolLength=float(s.get("pool_m") or 25), poolLengthUnit={"unitId": 1, "unitKey": "meter", "factor": 100.0})
    return d
def zwo(day, s, r, ftp):
    out = []
    def one(st):
        t, w, c = st.get("s"), st.get("w"), f' Cadence="{int(st["cad"])}"' if st.get("cad") else ""
        if not t: raise ValueError("a Zwift step needs seconds")
        p = lambda v: f"{v / ftp:.2f}"
        if not w: return f'  <FreeRide Duration="{int(t)}" FlatRoad="1"/>'
        if st["k"] == "warmup": return f'  <Warmup Duration="{int(t)}" PowerLow="{p(w[0])}" PowerHigh="{p(w[1])}"/>'
        if st["k"] == "cooldown": return f'  <Cooldown Duration="{int(t)}" PowerLow="{p(w[1])}" PowerHigh="{p(w[0])}"/>'
        return f'  <SteadyState Duration="{int(t)}" Power="{p(sum(w) / 2)}"{c}/>'
    def walk(ss):
        for st in ss:
            if "x" in st: [walk(st["do"]) for _ in range(int(st["x"]))]
            else: out.append(one(st))
    walk(r["exec"]); name = s["title"].split(" — ")[-1]
    return "\n".join(['<?xml version="1.0"?>', "<workout_file>", " <author>AEC coach</author>", f" <name>{escape(f'AEC {day} {name}')}</name>", f" <description>{escape(s.get('purpose', '') + ' ' + s.get('notes', ''))}</description>",
                      " <sportType>bike</sportType>", f" <ftpOverride>{ftp}</ftpOverride>", " <workout>", *out, " </workout>", "</workout_file>", ""])
def zname(day, s): return ZWIFT / f"AEC-{day}-{re.sub(r'[^a-z0-9]+', '-', s['title'].split(' — ')[-1].lower().replace('′', '')).strip('-')}.zwo"

def login():
    from garminconnect import Garmin
    g = Garmin(); g.login(os.path.expanduser("~/.garminconnect")); return g
def garmin_ftp(g):
    r = g.connectapi("/biometric-service/biometric/latestFunctionalThresholdPower/CYCLING"); return float(r["functionalThresholdPower"])
def on_calendar(g, dates):
    out = {}
    for ym in sorted({d[:7] for d in dates}):
        for x in g.get_scheduled_workouts(int(ym[:4]), int(ym[5:])).get("calendarItems", []):
            if x.get("itemType") == "workout" and x.get("date") in dates: out.setdefault(str(x["workoutId"]), []).append((x["id"], x["date"]))
    return out

def todo(prop, ctx, days, ids):
    """what has to change on Garmin: new workouts to make, old ones to take away"""
    K = keyed(days); raw = dict(zip(K, [s for d in prop["days"] for s in d["sessions"]])); moved = {p["key"]: p["moved_by_athlete_to"] for p in ctx["planned_now"]}
    new = [(k, moved.get(k) or d, s, raw[k]) for k, (d, s) in K.items() if raw[k].get("exec")]; mine = [k for k in ids if k[:10] in ctx["days"] and k[:10] >= ctx["can_change_from"]]
    return new, [k for k in mine if k not in K or raw[k].get("exec")]

def push(g, new, old, ids, say):
    """upload everything first; only when all of it is there, put it on the calendar and take the old ones away"""
    ftp = garmin_ftp(g); made = []; res = {}
    try:
        for k, day, s, r in new:
            w = g.upload_workout(workout(s, r, ftp)); made.append(w["workoutId"]); res[k] = {"id": w["workoutId"], "name": w.get("workoutName"), "exec": r["exec"], "garmin_ftp": ftp, "day": day}
        for k, x in res.items(): g.schedule_workout(x["id"], x["day"])
        cal = on_calendar(g, {x["day"] for x in res.values()}) if res else {}
        gone = [x["name"] for x in res.values() if str(x["id"]) not in cal]
        if gone: raise RuntimeError("not on the calendar after scheduling: " + ", ".join(gone))
    except Exception:
        for i in made:
            try: g.delete_workout(i)
            except Exception as e: say(f"could not remove the half-made workout {i}: {e}")
        raise
    left = []
    for k in old:   # the new week is safe now; a leftover is reported, not fatal
        x = ids[k]
        try:
            w = g.get_workout_by_id(x["id"])
            if not str(w.get("workoutName", "")).startswith("AEC"): raise RuntimeError("not a workout of the coach")
            for sid, _ in on_calendar(g, set(week((D(k[:10]) - timedelta(D(k[:10]).weekday())).isoformat()))).get(str(x["id"]), []): g.unschedule_workout(sid)
            g.delete_workout(x["id"])
        except Exception as e: left.append(f"{x.get('name') or k}: {e}")
        ids.pop(k)
    ids.update(res); return left

# ---------------------------------------------------------------- apply
def apply(mon, dry=False, g=None, say=print, after=True):
    ctx, prop = rd(PROP / f"{mon}_context.json"), rd(PROP / f"{mon}.json"); E = check(prop, ctx)
    if E: raise SystemExit("not applied, the proposal breaks a limit:\n- " + "\n- ".join(E))
    days, ids, plan = resolve(prop, ctx), rd(IDS, {}), rd(PLAN); new, old = todo(prop, ctx, days, ids)
    for k, d, s, _ in new: say(f"  Garmin: + {d} {s['title']}")
    for k in old: say(f"  Garmin: - {k[:10]} {ids[k].get('name')}")
    if not new and not old: say("  Garmin: nothing to change")
    th = {**plan["thresholds"], **(prop.get("thresholds") or {})}; zw = [(zname(d, s), zwo(d, s, r, th["ftp"])) for k, d, s, r in new if s["sport"] == "bike" and all("s" in q for q in exec_flat(r["exec"]))]
    if dry: say(f"  {sum(s['duration_min'] for d in days for s in d['sessions'])} min, load {sum(s['load'] for d in days for s in d['sessions'])}, fitness {ramp(ctx, prop, days):+.1f}"); return []
    B = T / f"plans/backups/{mon}_{datetime.now():%Y%m%d-%H%M%S-%f}"; B.mkdir(parents=True)
    for f in (PLAN, IDS, T / "metrics/daily_load.csv", T / "metrics/planned_load.csv", T / "metrics/thresholds.csv", T / "dashboard/decisions.json", T / "coaching_notes.md", T / "plans/questions.json"):
        if f.exists(): shutil.copy2(f, B / f.name)
    left = []
    if new or old: left = push(g or login(), new, old, ids, say); wr(IDS, ids)
    if ZWIFT.exists():
        for k in old:
            for f in ZWIFT.glob(f"AEC-{k[:10]}-*.zwo") if k.split(":")[1] == "bike" else []: shutil.move(str(f), B / f.name)
        for f, t in zw: f.write_text(t, encoding="utf-8")
    bl = T / f"plans/baseline/{mon}.json"
    if not bl.exists() and ctx["planned_now"]: wr(bl, {"days": [d for d in plan["days"] if d["date"] in ctx["days"]]})
    plan["days"] = sorted([d for d in plan["days"] if d["date"] not in ctx["days"]] + days, key=lambda d: d["date"]); plan["thresholds"] = th; plan["ftp"] = th["ftp"]
    if ctx["phase"]: plan["block"] = ctx["phase"]["name"]
    wr(PLAN, plan)
    today = date.today().isoformat()
    with open(T / "metrics/daily_load.csv", "a", newline="", encoding="utf-8") as f:
        csv.writer(f, lineterminator="\n").writerows([x["date"], x["sport"], x["load"], x["method"], x["activity_id"], x.get("note", "")] for x in prop["loads"])
    pl = [r for r in rows(T / "metrics/planned_load.csv") if r["date"] not in ctx["days"]] + [dict(date=d["date"], sport=s["sport"], load=s["load"], method="planned", activity_id="", note=s["title"]) for d in days for s in d["sessions"]]
    with open(T / "metrics/planned_load.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, ["date", "sport", "load", "method", "activity_id", "note"], lineterminator="\n"); w.writeheader(); w.writerows(sorted(pl, key=lambda r: r["date"]))
    if prop.get("thresholds"):
        with open(T / "metrics/thresholds.csv", "a", newline="", encoding="utf-8") as f: csv.writer(f, lineterminator="\n").writerows([today, "", k, v, "", "athlete's OK", "automatic check-in"] for k, v in prop["thresholds"].items())
    if prop.get("public_decision"):
        dec = rd(T / "dashboard/decisions.json", []); dec.insert(0, {"date": today, **{k: prop["public_decision"].get(k, "") for k in ("decision", "trigger", "expected")}}); wr(T / "dashboard/decisions.json", dec[:8])
    L = prop["log"]; txt = f"\n## {today} — Automatic check-in, week of {mon}\n" + "\n".join(f"**{k.capitalize()}:** {L[k]}" for k in ("trigger", "data", "decision", "expected") if L.get(k)) + "\n" + "".join(f"- {c}\n" for c in prop["changes"]) + "".join(f"- Left on Garmin, remove by hand: {x}\n" for x in left)
    with open(T / "coaching_notes.md", "a", encoding="utf-8") as f: f.write(txt)
    q = rd(T / "plans/questions.json", {"asked": []}); q["asked"] = [a for a in q["asked"] if not (a["week"] == mon)] + [{**x, "week": mon} for x in prop["questions"]]; q["week"], q["now"] = mon, prop["questions"]; wr(T / "plans/questions.json", q)
    wr(PROP / f"{mon}_applied.json", {"at": datetime.now().isoformat(timespec="seconds"), "form_at": (ctx["form"] or {}).get("updated_at"), "summary": prop["summary"], "changes": prop["changes"], "left": left, "backup": str(B)})
    if after:
        subprocess.run([sys.executable, str(PMC), "--root", str(T)], check=True); subprocess.run([sys.executable, str(CODE / "build_dashboard.py")], check=True, env={**os.environ, "PYTHONUTF8": "1"})
    return left

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8"); cmd, mon = sys.argv[1], sys.argv[2]; assert D(mon).weekday() == 0, "give a Monday"
    if cmd == "context":
        c = context(mon); wr(PROP / f"{mon}_context.json", c); print(f"recovery {c['recovery']} {c['recovery_signs']}; form {'missing' if c['form_missing'] else 'there'}; limits {c['limits']}")
    elif cmd == "check":
        try: E = check(rd(PROP / f"{mon}.json") or {}, rd(PROP / f"{mon}_context.json"))
        except (json.JSONDecodeError, KeyError, TypeError, AttributeError) as e: E = [f"the file cannot be read as a proposal ({type(e).__name__}: {e})"]
        print("\n".join("- " + e for e in E) if E else "all limits are fine"); sys.exit(bool(E))
    elif cmd == "apply":
        left = apply(mon, dry="--dry" in sys.argv)
        if left: print("LEFT=" + "; ".join(left))
