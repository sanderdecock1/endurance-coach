"""The settings of this athlete: config.json in the data folder (~/.training, or COACH_ROOT). The template is templates/config.json in the repo.
From a script:  python settings.py get goal.name        python settings.py fill prompt.md WEEK=2027-01-04 ...   (prints the text with {NAME}, {COACH} and the given words filled in)"""
import json, os, sys
from pathlib import Path
ROOT = Path(os.environ.get("COACH_ROOT") or Path.home() / ".training")

def load():
    f = ROOT / "config.json"
    if not f.exists(): raise SystemExit(f"{f} is missing. Run setup.py from the repo first.")
    return json.loads(f.read_text(encoding="utf-8"))
def get(path, default=None):
    v = load()
    for k in path.split("."):
        v = v.get(k) if isinstance(v, dict) else None
        if v is None: return default
    return v
def fill(text, **more):
    c = load(); goal = c.get("goal") or {}
    words = {"NAME": c.get("name") or "the athlete", "COACH": c.get("coach_name") or "Coach Puckie", "TONE": c.get("tone") or "Mentor",
             "GOAL": f"{goal['name']} on {goal['date']}" if goal.get("name") and goal.get("date") else "a goal that is in race_calendar.md", **more}
    for k, v in words.items(): text = text.replace("{" + k + "}", str(v))
    return text

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", newline="\n"); cmd, *a = sys.argv[1:] or [""]
    if cmd == "get": v = get(a[0], ""); print(v if isinstance(v, str) else json.dumps(v))
    elif cmd == "fill": print(fill(Path(a[0]).read_text(encoding="utf-8"), **dict(x.split("=", 1) for x in a[1:])))
    else: raise SystemExit(__doc__)
