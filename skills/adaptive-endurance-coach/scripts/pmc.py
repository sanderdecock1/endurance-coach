#!/usr/bin/env python3
"""Performance Management Chart (CTL / ATL / TSB) from a local load log.

Replaces the load model TrainingPeaks used to provide. Standard library only.

Input  ~/.training/metrics/daily_load.csv   (completed sessions, one row each)
       ~/.training/metrics/planned_load.csv (optional; future sessions, same columns)
Columns: date,sport,load,method,activity_id,note
  date   YYYY-MM-DD
  sport  swim | bike | run | strength | other
  load   TSS-equivalent stress score for the session (see dashboard-and-load-model.md)
  method power | pace | swim_css | hr | rpe | garmin  (how `load` was derived)

Output: summary on stdout, and ~/.training/dashboard/pmc.js for the dashboard.

Usage:
  python pmc.py                     # default paths
  python pmc.py --seed-ctl 55 --seed-atl 60   # starting values if history is short
  python pmc.py --root C:/Users/me/.training
"""
from __future__ import annotations

import argparse
import csv
import json
import math
import statistics
import sys
from collections import defaultdict
from datetime import date, timedelta
from pathlib import Path

CTL_DAYS = 42
ATL_DAYS = 7
SPORTS = ("swim", "bike", "run", "strength", "other")


def read_loads(path: Path) -> dict[date, dict[str, float]]:
    days: dict[date, dict[str, float]] = defaultdict(lambda: defaultdict(float))
    if not path.exists():
        return days
    with path.open(newline="", encoding="utf-8") as f:
        for i, row in enumerate(csv.DictReader(f), start=2):
            try:
                d = date.fromisoformat((row.get("date") or "").strip())
                load = float((row.get("load") or "").strip())
            except ValueError:
                print(f"warning: {path.name} line {i} skipped (bad date/load): {row}", file=sys.stderr)
                continue
            sport = (row.get("sport") or "other").strip().lower()
            days[d][sport if sport in SPORTS else "other"] += load
    return days


def compute(actual, planned, seed_ctl, seed_atl, today):
    if not actual and not planned:
        return []
    start = min(list(actual) + list(planned))
    end = max([today] + list(planned))
    kc, ka = 1 - math.exp(-1 / CTL_DAYS), 1 - math.exp(-1 / ATL_DAYS)
    ctl, atl = seed_ctl, seed_atl
    rows, d = [], start
    while d <= end:
        is_plan = d > today
        src = planned if is_plan else actual
        per_sport = {s: round(src.get(d, {}).get(s, 0.0), 1) for s in SPORTS}
        load = sum(per_sport.values())
        tsb = ctl - atl  # form = yesterday's fitness minus yesterday's fatigue
        ctl += (load - ctl) * kc
        atl += (load - atl) * ka
        rows.append({"date": d.isoformat(), "load": round(load, 1), "ctl": round(ctl, 1),
                     "atl": round(atl, 1), "tsb": round(tsb, 1), "planned": is_plan, **per_sport})
        d += timedelta(days=1)
    return rows


def summarize(rows, today):
    past = [r for r in rows if not r["planned"]]
    if not past:
        return {}
    cur = past[-1]
    loads = [r["load"] for r in past]
    last7, last28 = loads[-7:], loads[-28:]
    wk_ago = past[-8]["ctl"] if len(past) >= 8 else None
    sd7 = statistics.pstdev(last7) if len(last7) > 1 else 0.0
    monotony = (statistics.mean(last7) / sd7) if sd7 > 0 else None
    week_sport = {s: round(sum(r[s] for r in past[-7:]), 1) for s in SPORTS}
    future = [r for r in rows if r["planned"]]
    return {
        "as_of": cur["date"],
        "history_days": len(past),
        "ctl": cur["ctl"], "atl": cur["atl"], "tsb": cur["tsb"],
        "ramp_7d": round(cur["ctl"] - wk_ago, 1) if wk_ago is not None else None,
        "acwr": round(statistics.mean(last7) / statistics.mean(last28), 2)
        if len(last28) >= 21 and statistics.mean(last28) > 0 else None,
        "monotony_7d": round(monotony, 2) if monotony else None,
        "strain_7d": round(sum(last7) * monotony, 0) if monotony else None,
        "load_7d": round(sum(last7), 1),
        "load_7d_by_sport": week_sport,
        "projection_end": future[-1] if future else None,
        "low_confidence": len(past) < 42,
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--root", type=Path, default=Path.home() / ".training")
    ap.add_argument("--seed-ctl", type=float, default=0.0)
    ap.add_argument("--seed-atl", type=float, default=None, help="defaults to --seed-ctl")
    ap.add_argument("--days", type=int, default=180, help="days of history written to pmc.js")
    ap.add_argument("--today", type=date.fromisoformat, default=date.today())
    args = ap.parse_args()

    metrics = args.root / "metrics"
    actual = read_loads(metrics / "daily_load.csv")
    planned = {d: v for d, v in read_loads(metrics / "planned_load.csv").items() if d > args.today}
    actual = {d: v for d, v in actual.items() if d <= args.today}
    rows = compute(actual, planned, args.seed_ctl,
                   args.seed_atl if args.seed_atl is not None else args.seed_ctl, args.today)
    if not any(not r["planned"] for r in rows):  # the first days of a new athlete: a plan, but nothing done yet
        dash = args.root / "dashboard"
        dash.mkdir(parents=True, exist_ok=True)
        (dash / "pmc.js").write_text("window.COACH_PMC = null;\n", encoding="utf-8")
        print(f"No load history yet in {metrics / 'daily_load.csv'}. Backfill from Garmin, or start counting from the first workout.")
        return 0
    summary = summarize(rows, args.today)

    cutoff = (args.today - timedelta(days=args.days)).isoformat()
    payload = {"summary": summary, "series": [r for r in rows if r["date"] >= cutoff]}
    dash = args.root / "dashboard"
    dash.mkdir(parents=True, exist_ok=True)
    (dash / "pmc.js").write_text("window.COACH_PMC = " + json.dumps(payload, indent=1) + ";\n", encoding="utf-8")

    s = summary
    print(f"As of {s['as_of']} ({s['history_days']} days of history"
          f"{', LOW CONFIDENCE: <42 days, seed CTL or backfill' if s['low_confidence'] else ''})")
    print(f"CTL {s['ctl']}  ATL {s['atl']}  TSB {s['tsb']}  ramp(7d) {s['ramp_7d']}  ACWR {s['acwr']}")
    print(f"7d load {s['load_7d']}  by sport {s['load_7d_by_sport']}")
    print(f"monotony {s['monotony_7d']}  strain {s['strain_7d']}")
    if s["projection_end"]:
        p = s["projection_end"]
        print(f"Projected {p['date']}: CTL {p['ctl']}  ATL {p['atl']}  TSB {p['tsb']}")
    print(f"wrote {dash / 'pmc.js'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
