"""Pool hours for a week, from `pool` in config.json. Usage: python pool_check.py 2027-01-04 [more dates]
  "pool": {"week": {"mon": ["06:30 - 16:00", "16:00 - 21:00"], ... "sun": ["closed", "10:00 - 18:00"]}, "closed": ["2027-01-01"]}
Each day is [50 m pool, 25 m pool]: "HH:MM - HH:MM" or "closed". No `pool` in the config: every hour counts as open.
Does your pool publish its hours online? Change hours() so that it reads them there, and keep what it returns the same.
hours("2027-01-04") -> [[50 m, 25 m, flag], ...] for Monday to Sunday."""
import sys
from datetime import date, timedelta
import settings
DAYS = ("mon", "tue", "wed", "thu", "fri", "sat", "sun")
def hours(d):
    pool = settings.get("pool"); d = date.fromisoformat(d); mon = d - timedelta(d.weekday()); out = []
    for i, k in enumerate(DAYS):
        if not pool or not pool.get("week"): out.append(["00:00 - 23:59", "00:00 - 23:59", "hours not known"]); continue
        shut = (mon + timedelta(i)).isoformat() in (pool.get("closed") or []); a, b = pool["week"].get(k) or ("closed", "closed")
        out.append(["closed", "closed", "CLOSED"] if shut else [a, b, ""])
    return out
if __name__ == "__main__":
    for d in sys.argv[1:]:
        print(f"== week of {d}")
        for k, (a, b, flag) in zip(DAYS, hours(d)): print(f"{k}  50m {a:13}  25m {b:13}{'  <-- ' + flag if flag else ''}")
