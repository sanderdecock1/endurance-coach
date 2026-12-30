"""An existing data folder (~/.training, or COACH_ROOT) as SQL for the coach in the cloud:  python to_cloud.py out.sql [--snapshot folder]
Load it once into an empty database: npx wrangler d1 execute coach --remote --file out.sql. The file is private: delete it afterwards. --snapshot: activities and health from the invented athlete (demo/make_demo.py)."""
import csv, json, os, sys
from datetime import datetime, timezone
from pathlib import Path
ROOT = Path(os.environ.get("COACH_ROOT") or Path.home() / ".training"); NOW = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
def v(x): return "NULL" if x is None or x == "" else str(int(x)) if isinstance(x, bool) else repr(x) if isinstance(x, (int, float)) else "'" + str(x).replace("'", "''") + "'"
def row(t, **k): return f"INSERT INTO {t}({','.join(k)}) VALUES({','.join(v(x) for x in k.values())});"
def js(p, d=None): p = ROOT / p; return json.loads(p.read_text(encoding="utf-8")) if p.exists() else d
def text(p): p = ROOT / p; return p.read_text(encoding="utf-8") if p.exists() else ""

def sql(snapshot=None):
    out = []
    def doc(path, body):
        if not body: return
        t = body if isinstance(body, str) else json.dumps({k: x for k, x in body.items() if k != "_about"} if isinstance(body, dict) else body, ensure_ascii=False, separators=(",", ":"))
        out.append(row("docs", path=path, body=t[:20000], updated_at=NOW)); out.extend(f"UPDATE docs SET body=body||{v(t[i:i + 20000])} WHERE path={v(path)};" for i in range(20000, len(t), 20000))   # D1 takes at most 100 KB in one statement
    for path, f in dict(config="config.json", plan="plans/sessions.json", ids="plans/garmin_ids.json", season="plans/season_outline.json", questions="plans/questions.json", decisions="dashboard/decisions.json").items(): doc(path, js(f))
    for kind, d in (("suggested", "reports/suggested"), ("baseline", "plans/baseline"), ("suggested", "plans/suggested")):
        for f in sorted((ROOT / d).glob("????-??-??.json")): out[:] = [x for x in out if f"'{kind}:{f.stem}'" not in x[:80] + x[-80:]]; doc(f"{kind}:{f.stem}", js(f))
    for path, f in dict(profile="athlete_profile", injuries="injuries", preferences="preferences", race_calendar="race_calendar", facilities="facilities", nutrition="nutrition").items(): doc(path, text(f + ".md"))
    if text("coaching_notes.md").strip(): out.append(row("log", at=NOW, kind="note", text=text("coaching_notes.md")[-20000:]))
    p = ROOT / "metrics/daily_load.csv"; done = set()
    for r in csv.DictReader(open(p, newline="", encoding="utf-8")) if p.exists() else []:
        if not (r["load"] or "").strip(): continue
        i = r["activity_id"] if r["activity_id"] not in done else None; done.add(i); out.append(row("loads", date=r["date"], sport=r["sport"], load=float(r["load"]), method=r["method"] or "garmin", activity_id=i, note=r["note"]))
    tz = ((js("config.json") or {}).get("place") or {}).get("tz")
    if tz: out.append(row("kv", k="tz", v=tz, updated_at=NOW))
    if snapshot:
        s = Path(snapshot); laps = {k: x.get("laps") for k, x in json.loads((s / "acts.json").read_text(encoding="utf-8")).items()} if (s / "acts.json").exists() else {}
        for a in json.loads((s / "state.json").read_text(encoding="utf-8"))["activities"]: out.append(row("activities", **a, laps=json.dumps(laps.get(str(a["id"])) or []), laps_fetched=1, updated_at=NOW))
        for h in json.loads((s / "health.json").read_text(encoding="utf-8"))["days"]: out.append(row("health", **h, updated_at=NOW))
    return out

if __name__ == "__main__":
    if len(sys.argv) < 2: raise SystemExit(__doc__)
    L = sql(sys.argv[sys.argv.index("--snapshot") + 1] if "--snapshot" in sys.argv else None); Path(sys.argv[1]).write_text("\n".join(L) + "\n", encoding="utf-8"); print(len(L), "rows written")
