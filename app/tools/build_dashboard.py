"""Build dashboard/data.js from a plan sessions JSON + nutrition rules.
Usage: python build_dashboard.py [plans/sessions.json]"""
import json, os, sys, re
from pathlib import Path
from datetime import datetime
ROOT = Path(os.environ.get("COACH_ROOT") or Path.home() / ".training")
import settings
CF = settings.load(); lack = [k for k in ("name", "sex", "birth_year", "height_cm", "weight_kg", "goal") if not CF.get(k)]
if lack: raise SystemExit("config.json still needs: " + ", ".join(lack))
KG, HEIGHT, AGE = CF["weight_kg"], CF["height_cm"], datetime.now().year - CF["birth_year"]
PRO, FAT = CF.get("protein_g") or round(1.8 * KG), CF.get("fat_g") or round(KG)
BASE = round((10*KG + 6.25*HEIGHT - 5*AGE + (5 if CF["sex"] == "male" else -161)) * 1.2)   # Mifflin-St Jeor, a day without training
HIDE = CF.get("public") is True and not CF.get("public_nutrition")   # food and weight stay off a public site unless you want them there
plan = json.loads((ROOT / (sys.argv[1] if len(sys.argv) > 1 else "plans/sessions.json")).read_text(encoding="utf-8"))
TH = plan["thresholds"]; FTP, LT, (E0, E1), TP, CSS = TH["ftp"], TH["lthr"], TH["easy_hr"], TH["threshold_pace"], TH["css"]
if not LT or not E1: raise SystemExit("plans/sessions.json still needs thresholds: at least lthr and easy_hr")
def kcal_of(s):
    sp, m = s["sport"], s["duration_min"]
    if sp == "bike": return 0.036 * FTP * s["load"] if FTP else 9 * m
    if sp == "run": return KG * (m / 6.0)            # ~6:00/km easy
    if sp == "swim":
        km = float(re.sub(r"[^\d]", "", s.get("distance", "2000")) or 2000) / 1000
        return 150 * km
    if sp == "strength": return 4.5 * m * 0.9
    return 5 * m
LIB = json.loads((ROOT / "library" / "swim_drills.json").read_text(encoding="utf-8")); LIB.pop("_about", None)
used = {}
def tag(steps):
    for st in steps:
        if "repeat" in st: tag(st["steps"]); continue
        text = (st.get("name", "") + " | " + st.get("target", "")).lower()
        ids = [k for k, v in LIB.items() if any(re.search(r"(?<![a-z])" + re.escape(a) + r"(?![a-z])", text) for a in v["aliases"])]
        if "pull_buoy" in ids and "sculling" in ids: ids.remove("pull_buoy")
        if "six_kick_switch" in ids and "kick_board" in ids: ids.remove("kick_board")
        if ids: st["drills"] = ids; used.update({k: LIB[k] for k in ids})
import strength_moves; missing = set()   # the 3D exercise behind the information button
for day in plan["days"]:
    ss = day["sessions"]
    for s in ss:
        if s["sport"] == "swim": tag(s.get("steps", []))
        if s["sport"] == "strength": CF.get("moves_host") and strength_moves.tag(s.get("steps", []), missing)
    kcal = BASE + sum(kcal_of(s) for s in ss)
    carbs = max((kcal - PRO*4 - FAT*9) / 4, 3.5*KG)
    kcal = PRO*4 + FAT*9 + carbs*4
    g = carbs / KG
    n = {"kcal": int(round(kcal, -1)), "carbs_g": int(round(carbs, -1)), "carb_g_per_kg": round(g, 1), "protein_g": PRO, "fat_g": FAT,
         "day_type": "Rest" if not ss else "Heavy" if g >= 7 else "Moderate" if g >= 4.5 else "Easy"}
    f = [f'{s["title"].split(" — ")[0]}: {s["fueling"]}' for s in ss if s.get("fueling")]
    if f: n["in_session"] = "; ".join(f)
    day["nutrition"] = n
data = {
 "updated": datetime.now().strftime("%Y-%m-%d %H:%M"),
 "athlete": {"name": CF["name"]}, "coach_name": CF.get("coach_name"), "place": CF.get("place"),
 "moves_host": CF.get("moves_host"), "routes": (ROOT / "routes/routes-run.json").exists(),
 "goal": CF["goal"], "races": CF.get("races") or [{"priority": "A", **CF["goal"]}],
 "block": {"name": plan["block"], "note": (f"Targets use FTP {FTP} W, " if FTP else "Targets use ") + f"LTHR {LT}, easy-run HR ≤{E1}."},
 "thresholds": {"ftp": FTP, "lthr": LT, "threshold_pace": TP},
 "zones": {"bike": f"Z1 <{round(FTP*.55)} W · Z2 {round(FTP*.65)}–{round(FTP*.72)} W · SS {round(FTP*.88)}–{round(FTP*.92)} W · FTP {FTP} W" if FTP else "FTP: set after the bike test",
           "run": f"Easy HR {E0}–{E1} · Threshold HR {LT} (~{TP}/km)", "swim": f"CSS {CSS} per 100 m" if CSS else "CSS: set after the swim test"},
 **({"readiness": json.loads((ROOT / "dashboard/readiness.json").read_text(encoding="utf-8"))} if (ROOT / "dashboard/readiness.json").exists() else {}),
 "nutrition_plan": {"goal": CF.get("nutrition_goal") or "Maintain / performance", **({} if HIDE else {"bodyweight_kg": KG})},
 "links": [{"label": "PB leaderboard", "href": "leaderboard.html", "icon": "🏆"}, {"label": "Weekly reports", "href": "reports.html", "icon": "📋"}],
 "days": plan["days"] if not HIDE else [{k: v for k, v in d.items() if k != "nutrition"} for d in plan["days"]],
 "drills": {k: {kk: v[kk] for kk in ("name", "how", "focus", "tip")} for k, v in used.items()},
 "decisions": json.loads((ROOT / "dashboard" / "decisions.json").read_text(encoding="utf-8")),
}
(ROOT / "dashboard" / "data.js").write_text("window.COACH_DATA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
if HIDE: (ROOT / "dashboard" / "nutrition_private.json").write_text(json.dumps({d["date"]: d["nutrition"] for d in plan["days"]}, indent=1), encoding="utf-8")
print("data.js written:", len(plan["days"]), "days")
if missing: print("No 3D exercise for:", "; ".join(sorted(missing)), "(add a rule to library/strength_moves.json)")
