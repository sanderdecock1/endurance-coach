"""Plan changes from the chat: facts for the coach, the check of a proposed change, and putting it in the plan and on Garmin.
Claude only proposes (mcp_server.py). Nothing changes until the athlete taps "Use this" (bridge.py calls apply).
The limits are those of the Sunday check-in (coachweek.check). A change is refused for what it makes worse, not for what was already so.
COACH_ROOT is the data folder. Any other folder than ~/.training gets a stand-in for Garmin, so a test can never reach the real calendar."""
import copy, json, os, re, shutil, subprocess, sys, urllib.request
from datetime import datetime, timedelta
from pathlib import Path
HERE = Path(__file__).resolve().parent; TOOLS = HERE.parent; REPO = TOOLS.parent; sys.path.insert(0, str(TOOLS))
import coachweek as C
ROOT, CHAT, LIVE = C.T, C.T / "chat", C.T.resolve() == (Path.home() / ".training").resolve()
C.PROP = CHAT / "week"   # own copies of the facts, so the files of the Sunday check-in are never touched
if not LIVE: C.ZWIFT = CHAT / "zwift"
OPS = ("replace", "remove", "add", "move"); SITE, KEY = os.environ.get("COACH_SITE", ""), ROOT / "secrets/coach_admin_key.txt"
monday = lambda s: (C.D(s) - timedelta(C.D(s).weekday())).isoformat()
nice = lambda s: C.D(s).strftime("%A ") + str(C.D(s).day) + C.D(s).strftime(" %B")

def site(method, path, body=None, timeout=40):
    r = urllib.request.Request(SITE + path, method=method, data=json.dumps(body).encode() if body is not None else None, headers={"authorization": "Bearer " + KEY.read_text().strip(), "content-type": "application/json", "user-agent": "coach-pc"})
    try:
        with urllib.request.urlopen(r, timeout=timeout) as x: return json.load(x)
    except urllib.error.HTTPError as e: raise RuntimeError(f"site: {e.code} {e.read().decode(errors='replace')[:200]}")

# ---------------------------------------------------------------- facts
def pool_hours(mon, now):
    f = CHAT / f"week/{mon}_pool.json"; c = C.rd(f)
    if c and now - datetime.fromisoformat(c["at"]) < timedelta(hours=6): return c["pool"]
    try: import pool_check; p = [[*x] for x in pool_check.hours(mon)]
    except Exception: return c["pool"] if c else None
    f.parent.mkdir(parents=True, exist_ok=True); C.wr(f, {"at": now.isoformat(), "pool": p}); return p

def suggestions(mon):
    """a week without a plan has light suggestions; they get keys like planned sessions"""
    w = next((x for x in (C.rd(ROOT / f"{d}/suggested/{mon}.json") for d in ("plans", "reports")) if x), None); n, out = {}, []
    for i in w["items"] if w else []:
        k = n.get((i["date"], i["sport"]), 0); n[i["date"], i["sport"]] = k + 1
        s = {"sport": i["sport"], "title": i["title"], "duration_min": i.get("min") or 45, "load": round((i.get("min") or 45) * .6), "purpose": i.get("target", ""), "notes": i.get("note", ""), "steps": []}
        if i.get("distance"): s["distance"] = i["distance"].split("–")[-1]
        out.append({"key": f'{i["date"]}:{i["sport"]}:{k}', "date": i["date"], "on_garmin": True, "test": False, "moved_by_athlete_to": None, "session": s, "item": i})
    return out

def ticked(items, acts, taken=()):
    """which workout the dashboard counts for which suggestion: the same rule as suggested() in brain.js"""
    used, out = set(taken), [None] * len(items); gap = lambda a, i: abs((C.D(a["date"]) - C.D(i["date"])).days)
    for later in (False, True):
        for n, i in enumerate(items):
            ok = [a for a in acts if a["sport"] == i["sport"] and a["id"] not in used and (a["date"] == i["date"] or (later and (not i.get("after") or (a.get("start_local") or a["date"]) > i["after"])))]
            if out[n] is None and ok: out[n] = min(ok, key=lambda a: (gap(a, i), a["date"])); used.add(out[n]["id"])
    return out

def week_facts(mon, export, now=None, pool="ask", said=""):
    """the facts of the Sunday check-in, for a change during the week"""
    now = now or datetime.now(); today = now.date().isoformat(); C.PROP.mkdir(parents=True, exist_ok=True); C.wr(C.PROP / f"{mon}_export.json", export)
    p = pool_hours(mon, now) if pool == "ask" else pool; c = C.context(mon, now, p or []); c["pool"] = c["pool"] or None
    c["suggested_week"] = not c["planned_now"]
    if c["suggested_week"]: c["planned_now"] = suggestions(mon)
    acts = {}
    for a in export["activities"]: acts.setdefault((a["date"], a["sport"]), []).append(a)
    linked = {m["session_key"] for m in export.get("matches", []) if m["session_key"]}; seen = {}
    for q in c["planned_now"]:
        d = q["day"] = q["moved_by_athlete_to"] or q["date"]; i = seen.get((d, q["session"]["sport"]), 0); seen[d, q["session"]["sport"]] = i + 1
        q["done"] = q["key"] in linked or len(acts.get((d, q["session"]["sport"]), [])) > i; q["past"] = d < today
    c["did"] = sorted((a for a in export["activities"] if a["date"] in c["days"]), key=lambda a: a.get("start_local") or a["date"])
    if c["suggested_week"]:
        for q, a in zip(c["planned_now"], ticked([q["item"] for q in c["planned_now"]], c["did"], {m["activity_id"] for m in export.get("matches", []) if m["session_key"]})): q["ticked_by"] = a and a["date"]; q.pop("item")
    c.update(today=today, can_change_from=c["days"][0], next_week_starts_block=None)   # the day itself is checked per session, below
    c["limits"].pop("without_block_ok", None); c["limits"]["minutes"] += 30   # an easy ride takes longer than the run it replaces. The load limit stays strict
    if said: c["session_notes"] = [*c["session_notes"], {"text": said}]   # the words from the chat may not end up in public texts either
    return c

def brief(c, full_days=()):
    """one week in a few lines for the prompt"""
    L = c["limits"]; out = [f"### Week of {c['week']}" + (" (no plan yet, only light suggestions)" if c["suggested_week"] else f" ({c['phase']['name']})" if c["phase"] else "")]
    for d in c["days"]:
        for q in [q for q in c["planned_now"] if q["day"] == d]:
            s = q["session"]; out.append(f"- {nice(d)}: `{q['key']}` {s['title']}, {s['duration_min']} min, load {s['load']}" + (f", {s['distance']}" if s.get("distance") else "") + ("".join(t for t, on in ((" [DONE]", q["done"]), (" [PAST, not done]", q["past"] and not q["done"]), (" [TEST]", q["test"]), (" [moved here by the athlete]", bool(q["moved_by_athlete_to"])), (f" [the dashboard ticks this off with what was done on {nice(q['ticked_by'])} and shows it there]" if q.get("ticked_by") else "", bool(q.get("ticked_by") and q["ticked_by"] != q["day"]))) if on)))
            if d in full_days: out.append("  " + json.dumps({k: s[k] for k in ("purpose", "notes", "steps", "time_hint", "start", "pool_m") if s.get(k)}, ensure_ascii=False))
    out.append("Done this week: " + ("; ".join(f"{nice(a['date'])} {(a.get('start_local') or '')[11:16]} {a['sport']} {round((a.get('duration_s') or 0) / 60)} min" for a in c["did"]) or "nothing yet"))
    if c["pool"]: out.append("Pool hours (50 m / 25 m): " + "; ".join(f"{C.D(d).strftime('%a')} {p['50']} / {p['25']}" for d, p in c["pool"].items()))
    out.append(f"Limits this week: at most {L['minutes']} min in total" + (f", load {L['load']}" if L["load"] is not None else "") + f", longest run {L['long_run_min']} min, swimming {L['swim_m']} m" + (f". No hard {', '.join(L['no_hard'])}" if L["no_hard"] else "") + f". Recovery: {c['recovery']}{' (' + '; '.join(c['recovery_signs']) + ')' if c['recovery_signs'] else ''}. Pain: calf {c['pain']['calf']}/10, shoulder {c['pain']['shoulder']}/10.")
    return "\n".join(out)

def weather():
    p = C.settings.get("place") or {}
    if not p.get("lat"): return "Weather: not available."
    u = f"https://api.open-meteo.com/v1/forecast?latitude={p['lat']}&longitude={p['lon']}&timezone=auto&forecast_days=3&hourly=temperature_2m,precipitation_probability,precipitation,wind_speed_10m"
    try: h = json.load(urllib.request.urlopen(u, timeout=8))["hourly"]
    except Exception: return "Weather: not available."
    now = datetime.now().isoformat()[:13]; r = [f"{t[8:10]}/{t[5:7]} {t[11:13]}h {a:.0f}° {b}% {m}mm {w:.0f}km/h" for t, a, b, m, w in zip(h["time"], *[h[k] for k in ("temperature_2m", "precipitation_probability", "precipitation", "wind_speed_10m")]) if t[:13] >= now and 6 <= int(t[11:13]) <= 21]
    return "Weather at home (hour, temperature, chance of rain, rain, wind): " + "; ".join(r[:34])

# ---------------------------------------------------------------- a proposed change
def build(prop, c):
    """the week with the change in it, in the shape that coachweek.check wants. Returns (week proposal, moves, items for the card, errors)"""
    E, items, moves, freed = [], [], [], []; P = {q["key"]: q for q in c["planned_now"]}; days = {d: [] for d in c["days"]}
    for q in c["planned_now"]: days[q["date"]].append({"keep": q["key"]})
    def late(d): return f"{nice(d)} is over, so it can't change" if d < c["today"] else None if d in days else f"{d} is not in the week of {c['week']}. One proposal changes one week"
    ch = prop.get("changes")
    if not isinstance(ch, list) or not 1 <= len(ch) <= 6: return None, [], [], ["changes must be a list of 1 to 6 changes"]
    used = set()
    for x in ch:
        op, k, s = x.get("op"), x.get("key"), copy.deepcopy(x.get("session"))
        if op not in OPS: E.append(f"op must be one of {', '.join(OPS)}"); continue
        if op != "add":
            if k not in P: E.append(f"{k} is not a session of the week of {c['week']}. Its keys: {', '.join(P) or 'none'}"); continue
            q = P[k]; label = f"{k} ({q['session']['title']})"
            if k in used: E.append(f"{label} is used twice"); continue
            used.add(k)
            if q["done"]: E.append(f"{label} is already done"); continue
            if q["past"]: E.append(f"{label} was on {nice(q['day'])}, which is over. Use op add on a later day"); continue
        if op in ("replace", "add"):
            if not isinstance(s, dict) or not s.get("exec"): E.append(f"{op} needs a full session, with steps and exec"); continue
            if s.get("sport") not in C.SPORTS: E.append(f"sport must be one of {', '.join(C.SPORTS)}"); continue
        at = {"keep": k}; it = {"op": op}
        if op != "add": it["before"] = {**{f: q["session"].get(f) for f in ("sport", "title", "duration_min", "distance")}, "date": q["day"]}; it["test"] = q["test"]
        if op == "move":
            to = x.get("to"); e = late(str(to))
            if e: E.append(e); continue
            if c["suggested_week"]: E.append("this week has suggestions only: use replace or remove and add"); continue
            if to == q["day"]: E.append(f"{label} is on that day already"); continue
            sw = q["session"]
            if sw["sport"] == "swim" and c["pool"] and sw.get("pool_m") and c["pool"][to].get(str(sw["pool_m"])) == "closed": E.append(f"the {sw['pool_m']} m pool is closed on {nice(to)}"); continue
            moves.append((k, to)); it["after"] = {**it["before"], "date": to}
        elif op == "remove": days[q["date"]].remove(at); freed += [k] if q["moved_by_athlete_to"] else []
        elif op == "replace" and s["sport"] == q["session"]["sport"]: L = days[q["date"]]; L[L.index(at)] = s; it["after"] = {**s, "date": q["day"]}
        elif op == "replace": days[q["date"]].remove(at); days[q["day"]].append(s); freed += [k] if q["moved_by_athlete_to"] else []; it["after"] = {**s, "date": q["day"]}
        else:
            d = str(x.get("date")); e = late(d)
            if e: E.append(e); continue
            days[d].append(s); it["after"] = {**s, "date": d}
        if it.get("after"): it["after"].pop("exec", None)
        it["date"] = (it.get("after") or it["before"])["date"]; items.append(it)
    if E: return None, [], [], E
    if not 10 <= len(str(prop.get("summary", ""))) <= 140: E.append("summary: one line of 10 to 140 characters")
    if not str(prop.get("reason", "")).strip(): E.append("reason is missing (private, for the coaching log)")
    return {"week": c["week"], "summary": str(prop.get("summary", "")), "days": [{"date": d, "sessions": days[d]} for d in c["days"]], "questions": [], "loads": [], "changes": [], "log": {}, "approvals": [], "freed": freed}, moves, items, E

def check(prop, c):
    """(card, week proposal, moves, errors)"""
    try:
        w, moves, items, E = build(prop, c)
        if E: return None, None, [], E
        cc = copy.deepcopy(c); gone = set(w["freed"]) | {x["key"] for x in prop["changes"] if x["op"] in ("replace", "remove")}
        cc["tests_this_week"] = [k for k in c["tests_this_week"] if k not in gone]   # a tap on the card is the athlete's OK, and the card says that it is a test
        for q in cc["planned_now"]: q["moved_by_athlete_to"] = None if q["key"] in w["freed"] else q["moved_by_athlete_to"]
        same = {**w, "days": [{"date": d, "sessions": [{"keep": q["key"]} for q in c["planned_now"] if q["date"] == d]} for d in c["days"]], "summary": "Nothing changes in this week"}
        shape = lambda e: re.sub(r"\d+(\.\d+)?", "#", e); old = {shape(e): e for e in C.check(same, c)}; nums = lambda e: [float(n) for n in re.findall(r"\d+(?:\.\d+)?", e)]
        for e in C.check(w, cc):
            o = old.get(shape(e))
            if o and (o == e or nums(e)[:1] <= nums(o)[:1]): continue   # it was like this before, and does not get worse
            if "a test that was not in the plan" in e: continue
            E.append(e)
        mins = lambda p: sum(s["duration_min"] for d in C.resolve(p, c) for s in d["sessions"])
        for i in items: i["test"] = bool(i.get("test")) or bool(i.get("after") and C.is_test({"steps": i["after"].get("steps")}))
        return {"summary": w["summary"], "week": c["week"], "items": items, "minutes": [mins(same), mins(w)]}, w, moves, E
    except (KeyError, TypeError, ValueError, AttributeError, IndexError) as e: return None, None, [], [f"the proposal cannot be read ({type(e).__name__}: {e})"]

def mark(prop, c):
    """what the change is about, as it is now. Different later: the plan changed in between, so the proposal is out of date"""
    t = {x.get("key") for x in prop["changes"]}; dd = {x.get("date") or x.get("to") for x in prop["changes"]}
    return json.dumps([[q["key"], q["day"], q["session"], q["done"]] for q in c["planned_now"] if q["key"] in t or q["day"] in dd], sort_keys=True, ensure_ascii=False)

# ---------------------------------------------------------------- the change itself
class GarminError(Exception): pass
class FakeGarmin:
    """keeps the workouts in a file, for tests and the test address"""
    def __init__(s): s.f = CHAT / "garmin_standin.json"; d = C.rd(s.f) or {"n": 1000, "lib": {}, "cal": {}, "log": []}; s.d = d
    def _w(s, t): s.d["log"].append(t); C.wr(s.f, s.d)
    def connectapi(s, p): return {"functionalThresholdPower": 272}
    def upload_workout(s, w): s.d["n"] += 1; s.d["lib"][str(s.d["n"])] = w; s._w(f"upload {w['workoutName']}"); return {"workoutId": s.d["n"], "workoutName": w["workoutName"]}
    def schedule_workout(s, i, d): s.d["cal"][str(50000 + int(i))] = [i, d]; s._w(f"schedule {i} {d}")
    def get_scheduled_workouts(s, y, m): return {"calendarItems": [{"itemType": "workout", "id": k, "workoutId": v[0], "date": v[1]} for k, v in s.d["cal"].items() if v[1].startswith(f"{y}-{m:02d}")]}
    def get_workout_by_id(s, i): return s.d["lib"].get(str(i)) or {"workoutName": "AEC · from before the test"}
    def unschedule_workout(s, i): s.d["cal"].pop(str(i), None); s._w(f"unschedule {i}")
    def delete_workout(s, i): s.d["lib"].pop(str(i), None); s.d["cal"] = {k: v for k, v in s.d["cal"].items() if v[0] != i}; s._w(f"delete {i}")

def apply(prop, was, export, now=None, pool="ask", g=None, say=print, asked="", mover=None):
    """Garmin first (undone when it fails), then the plan. Returns warnings for the athlete"""
    now = now or datetime.now(); c = week_facts(prop["week"], export, now, pool, asked)
    if mark(prop, c) != was: raise ValueError("Your plan changed since I made this proposal, so I didn't use it. Ask me again and I'll look at the plan as it is now.")
    card, w, moves, E = check(prop, c)
    if E: raise ValueError("This change no longer fits the limits of the week: " + E[0])
    mon, days, ids = c["week"], C.resolve(w, c), C.rd(C.IDS, {}); K = C.keyed(days); raw = dict(zip(K, [s for d in w["days"] for s in d["sessions"]])); moved = {q["key"]: q["moved_by_athlete_to"] for q in c["planned_now"] if q["key"] not in w["freed"]}
    new = [(k, moved.get(k) or d, s, raw[k]) for k, (d, s) in K.items() if raw[k].get("exec")]
    old = [k for k in ids if monday(k[:10]) == mon and (k in {q["key"] for q in c["planned_now"]} | set(K)) and (k not in K or raw[k].get("exec"))]
    B = ROOT / f"plans/backups/chat_{datetime.now():%Y%m%d-%H%M%S-%f}"; B.mkdir(parents=True); sug = ROOT / f"plans/suggested/{mon}.json"
    for f in (C.PLAN, C.IDS, sug, ROOT / "metrics/planned_load.csv", ROOT / "coaching_notes.md"):
        if f.exists(): shutil.copy2(f, B / f.name)
    warn = [];
    if new or old:
        try: left = C.push(g or (C.login() if LIVE else FakeGarmin()), new, old, ids, say)
        except Exception as e: raise GarminError(repr(e))
        C.wr(C.IDS, ids); warn += ["An old workout is still on Garmin: remove it by hand (" + x.split(":")[0] + ")." for x in left]
    plan = C.rd(C.PLAN)
    if C.ZWIFT.exists():
        for k in old:
            for f in C.ZWIFT.glob(f"AEC-{moved.get(k) or k[:10]}-*.zwo") if k.split(":")[1] == "bike" else []: shutil.move(str(f), B / f.name)
        for k, d, s, r in new:
            if s["sport"] == "bike" and all("s" in q for q in C.exec_flat(r["exec"])): C.zname(d, s).write_text(C.zwo(d, s, r, plan["thresholds"]["ftp"]), encoding="utf-8")
    if c["suggested_week"]:
        was_items = {q["key"]: i for q, i in zip(c["planned_now"], (C.rd(sug) or C.rd(ROOT / f"reports/suggested/{mon}.json") or {"items": []})["items"])}; out = []
        for (k, (d, s)) in K.items(): out.append(was_items[raw[k]["keep"]] if raw[k].get("keep") else {"date": d, "sport": s["sport"], "title": re.sub(r"^(Swim|Bike|Run|Strength)\s*—\s*(.)", lambda m: m[2].upper(), s["title"]), "min": s["duration_min"], **({"distance": s["distance"]} if s.get("distance") else {}), "target": s["purpose"], **({"note": s["notes"]} if s.get("notes") else {}), "after": f"{now:%Y-%m-%d %H:%M:%S}"})
        sug.parent.mkdir(parents=True, exist_ok=True); C.wr(sug, {"week": mon, "source": "Your coach", "items": out})
    else:
        bl = ROOT / f"plans/baseline/{mon}.json"
        if not bl.exists(): bl.parent.mkdir(parents=True, exist_ok=True); C.wr(bl, {"days": [d for d in plan["days"] if d["date"] in c["days"]]})
        plan["days"] = sorted([d for d in plan["days"] if d["date"] not in c["days"]] + days, key=lambda d: d["date"]); C.wr(C.PLAN, plan)
        import csv
        pl = [r for r in C.rows(ROOT / "metrics/planned_load.csv") if r["date"] not in c["days"]] + [dict(date=d["date"], sport=s["sport"], load=s["load"], method="planned", activity_id="", note=s["title"]) for d in days for s in d["sessions"]]
        with open(ROOT / "metrics/planned_load.csv", "w", newline="", encoding="utf-8") as f: o = csv.DictWriter(f, ["date", "sport", "load", "method", "activity_id", "note"], lineterminator="\n"); o.writeheader(); o.writerows(sorted(pl, key=lambda r: r["date"]))
    for k, to in [*moves, *[(k, k[:10]) for k in w["freed"]]]:   # the site keeps moved days and moves the workout on Garmin itself
        try:
            r = (mover or (lambda k, to: site("PUT", "/api/move", {"session_key": k, "to_date": to})))(k, to)
            if k not in w["freed"] and LIVE and r.get("garmin") and not r["garmin"].get("ok"): warn.append(r["garmin"]["msg"])
        except Exception as e: warn.append(f"The session could not be moved on the site ({e}).")
    with open(ROOT / "coaching_notes.md", "a", encoding="utf-8") as f: f.write(f"\n## {now.date().isoformat()} — Changed in the chat: {card['summary']}\n**Trigger:** the athlete wrote: \"{asked[:300]}\"\n**Decision:** {prop['reason']}\n" + "".join(f"- {i['op']}: {(i.get('before') or {}).get('title', '–')} → {(i.get('after') or {}).get('title', '–')} ({i['date']})\n" for i in card["items"]))
    return warn

def rebuild():
    env = {**os.environ, "PYTHONUTF8": "1", "COACH_ROOT": str(ROOT)}; (ROOT / "dashboard").mkdir(exist_ok=True)
    for a in ([str(C.PMC), "--root", str(ROOT)], [str(TOOLS / "build_dashboard.py")]): subprocess.run([sys.executable, *a], check=True, env=env, stdout=subprocess.DEVNULL)
