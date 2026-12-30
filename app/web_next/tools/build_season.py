"""Season outline + the coach's light-week suggestions -> season.js for the dashboard.
Usage: python build_season.py [output folder]   (default ~/.training/dashboard)
Suggestions: plans/suggested/<monday>.json, or reports/suggested/<monday>.json written by the Monday report."""
import json, os, re, sys
from pathlib import Path
T = Path(os.environ.get("COACH_ROOT") or Path.home() / ".training")
out = Path(sys.argv[1]) if len(sys.argv) > 1 else T / "dashboard"
S = json.loads((T / "plans" / "season_outline.json").read_text(encoding="utf-8")); S.pop("_about", None)
SPORTS = {"swim", "bike", "run", "strength", "other"}
weeks = {}
for d in (T / "reports" / "suggested", T / "plans" / "suggested"):   # hand-made ones win
    for f in sorted(d.glob("????-??-??.json")) if d.exists() else []:
        try:
            w = json.loads(f.read_text(encoding="utf-8")); items = []
            for x in w["items"]:
                if x.get("sport") not in SPORTS or not re.fullmatch(r"\d{4}-\d\d-\d\d", x.get("date", "")) or not x.get("title"): raise ValueError(f"bad item {x}")
                items.append({k: x[k] for k in ("date", "sport", "title", "min", "distance", "target", "note", "after") if x.get(k)})
            weeks[f.stem] = {"source": w.get("source", ""), "items": items}
        except Exception as e:  # a broken suggestion file must never stop the dashboard
            print(f"skipped {f.name}: {e}", file=sys.stderr)
S["suggested"] = weeks
(out / "season.js").write_text("window.COACH_SEASON = " + json.dumps(S, ensure_ascii=False) + ";\n", encoding="utf-8")
print("season.js written,", len(weeks), "suggested week(s)")
