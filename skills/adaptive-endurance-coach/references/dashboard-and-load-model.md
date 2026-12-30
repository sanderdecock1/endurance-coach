# Load Model & Dashboard

Garmin does not expose a TSS-based Performance Management Chart, so this skill keeps its own: a per-session stress log in `~/.training/metrics/daily_load.csv`, turned into CTL/ATL/TSB by `scripts/pmc.py`, and shown on a local dashboard at `~/.training/dashboard/index.html`.

## 1. Logging session load

For every completed activity pulled from Garmin (`get_activities_by_date`, then `get_activity` for detail), append one row to `daily_load.csv`:

```
date,sport,load,method,activity_id,note
2026-12-07,swim,48,swim_css,123456789,CSS 10x100
```

Never log the same `activity_id` twice. Compute `load` (TSS-equivalent; 100 = one hour at threshold) with the best method available, in this order:

| Sport | Method (`method` column) | Formula |
|---|---|---|
| Bike with power | `power` | hours × IF² × 100, IF = normalized power ÷ FTP (use NP from the activity; avg power only if NP missing, and note it) |
| Run with pace | `pace` | hours × IF² × 100, IF = threshold pace (s/km) ÷ session NGP/GAP (s/km); use avg pace on flat routes only |
| Swim | `swim_css` | hours × IF³ × 100, IF = CSS pace (s/100 m) ÷ session pace (s/100 m), moving time only |
| Any, HR only | `hr` | hours × IF² × 100, IF = (avg HR − RHR) ÷ (LTHR − RHR); not valid for intervals/strength, flag as estimate |
| Strength / mobility / missing data | `rpe` | session RPE (0–10) × minutes ÷ 10 × 0.6 (keeps a 60-min RPE-7 session ≈ 25) |
| Nothing usable | `garmin` | Garmin's per-activity training load × 0.5 as a last resort; flag low confidence |

Rules: use the thresholds valid *on that date* (from `metrics/`); per-discipline load is kept by the `sport` column; bricks are two rows; indoor bike uses the indoor FTP if the athlete has a separate one.

**Backfill on onboarding:** pull at least 90 days (ideally 120) of activities so CTL starts meaningful. If less exists, pass `--seed-ctl` with an estimate (e.g. average weekly load ÷ 7 over the last month) and state the uncertainty.

**Planned load (taper/projection):** when a plan is written, put each planned session's estimated load in `metrics/planned_load.csv` (same columns, `method` = `planned`). `pmc.py` projects CTL/ATL/TSB forward from those rows — use this to hit race-day TSB targets. Replace future rows whenever the plan changes; past rows in this file are ignored.

## 2. Running the model

```
python "<skill dir>/scripts/pmc.py"            # macOS: python3
```

Prints CTL, ATL, TSB, 7-day ramp, ACWR, monotony, strain, 7-day load by sport and the projected end-of-plan values, and writes `~/.training/dashboard/pmc.js`. Cross-check the trend direction against Garmin's `get_training_status` / `get_training_load_balance`; if they disagree sharply, check the load log for missing or double-counted sessions before trusting either.

## 3. Dashboard

On first run, copy `<skill dir>/assets/dashboard/index.html` to `~/.training/dashboard/index.html` (re-copy if the template in the skill is newer). The athlete opens that file in a browser; it reads two files next to it:

- `pmc.js` — written by `pmc.py`, never by hand.
- `data.js` — written by you, fully replaced on every update:

```js
window.COACH_DATA = {
  "updated": "2026-12-08 07:30",
  "athlete": {"name": "First name"},
  "goal": {"name": "Ironman X", "date": "2027-06-27"},
  "races": [{"priority": "A", "name": "Ironman X", "date": "2027-06-27"}],
  "readiness": {"date": "2026-12-08", "status": "green|amber|red",
                "hrv": {"weekly_avg": 58, "baseline_low": 60, "baseline_high": 72},
                "rhr": 49, "sleep_hours": 6.2, "training_readiness": 41, "note": "one line"},
  "nutrition_plan": {"goal": "Maintain / performance", "rate": "", "bodyweight_kg": 74},
  "week": [
    {"date": "2026-12-08",
     "sessions": [{"sport": "swim|bike|run|strength|other", "title": "...", "duration_min": 75,
                   "load": 55, "purpose": "...", "status": "planned|done|missed|modified",
                   "garmin_workout_id": 123}],
     "nutrition": {"kcal": 2800, "carbs_g": 370, "carb_g_per_kg": 5.0, "protein_g": 150, "fat_g": 70,
                   "day_type": "Rest|Moderate|Heavy|Carb-load", "in_session": "60 g CHO/h × 2 h"}}
  ],
  "decisions": [{"date": "2026-12-08", "decision": "...", "trigger": "...", "expected": "..."}]
};
```

`week` covers today through the next 6 days (include the earlier days of the current week if useful for showing done/missed). `decisions` is newest first, last ~6 entries from `coaching_notes.md`. Write it as UTF-8. Any field may be omitted; the page shows "–".

**v2 dashboard (mobile-first, Day / Week / Load / Info tabs).** Prefer `days` over `week`: the same day objects, but covering the whole current block (the page navigates day by day and week by week; `week` is still accepted). Extra optional fields:
- top level: `block` `{name, note}`, `zones` `{bike, run, swim}` (one-line strings).
- per session: `time_hint` (e.g. pool + opening window), `distance`, `notes`, `fueling`, and **`steps`**, the exact workout, rendered as a step list:
  `{"name": "Sweet spot", "dur": "10 min", "target": "216–225 W (88–92% FTP) · 88–95 rpm", "zone": "ss", "note": "optional"}`
  Repeats nest: `{"repeat": 3, "steps": [ ...steps ]}`.
  `zone` ∈ `rec, z1, z2, z3, ss, z4, z5, test, drill, strength` (sets the colour bar).
**Printable swim sheets:** `index.html#/print/<monday ISO>` (or `#/print/all`) renders the swims as A4 sheets with two swims per page, one on the top half and one on the bottom. Each half is laid out as A5 landscape (210 × 148.5 mm), so the athlete folds the sheet on the horizontal line. The space is tight: the 8-row CSS-test swim just fits, so check the render when a swim has many rows. Whenever a block's swims change, regenerate the PDF headless and save it to `~/.training/print/swims_<block>.pdf`: `msedge --headless=new --no-pdf-header-footer --print-to-pdf=<out> "file:///.../dashboard/index.html#/print/all"`.
**Swim drill library:** `~/.training/library/swim_drills.json` holds each drill's name, aliases, how-to, focus and tip. Plan swims using drill names from it, and add any new drill there first. `tools/build_dashboard.py` tags steps whose name or target mentions a drill and puts the used drills in `data.js` → `drills`. The day view shows an ⓘ toggle per step, and the print sheets add a drill glossary.
Always give concrete targets in `target` (watts + %FTP, pace + HR, swim pace vs CSS, sets × reps @ RPE). The athlete reads this on their phone instead of the watch.

**Update the dashboard whenever** you: run a readiness check, change the plan, recompute nutrition, or finish a check-in. Run `pmc.py` first, then write `data.js`, then tell the athlete it's refreshed (path: `~/.training/dashboard/index.html`; they just reload the page).
