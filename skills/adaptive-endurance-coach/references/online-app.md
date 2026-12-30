# The dashboard app: files, commands and formats

Read this when `~/.training/tools/build_dashboard.py` exists. The scripts make the dashboard from the files below. You write the files; you never write `dashboard/data.js` by hand.

`python` is `python3` on macOS and Linux. Bash scripts run in Git Bash on Windows.

## Files you keep up to date
| File | What |
|---|---|
| `config.json` | who the athlete is, goal, place. Keys are explained in `SETUP.md` of the repo |
| `plans/sessions.json` | the live plan, day by day |
| `plans/season_outline.json` | the season in broad lines |
| `plans/garmin_ids.json` | which planned session is which Garmin workout |
| `metrics/daily_load.csv` | load that was done: `date,sport,load,method,activity_id,note` |
| `metrics/planned_load.csv` | the same columns for sessions to come, method `plan` |
| `metrics/thresholds.csv` | `date,sport,metric,value,unit,source,note` |
| `dashboard/decisions.json` | list of `{"date", "decision", "trigger", "expected"}`, newest first |
| `athlete_profile.md`, `injuries.md`, `preferences.md`, `race_calendar.md`, `facilities.md`, `nutrition.md`, `coaching_notes.md` | what you know. The check-in and the chat read them |

Titles, purposes, notes, steps and decisions can be read by others when the site is public. No health data and no words of the athlete there.

## After a change
```
python <skill dir>/scripts/pmc.py
python ~/.training/tools/build_dashboard.py
bash ~/.training/tools/deploy_web.sh          # only with an online dashboard
```

## plans/sessions.json
```json
{"block": "Base 1", "ftp": 220,
 "thresholds": {"ftp": 220, "lthr": 170, "easy_hr": [134, 146], "threshold_pace": "4:55", "css": "1:52"},
 "days": [{"date": "2027-03-10", "sessions": [
   {"status": "planned", "sport": "bike", "title": "Bike — 3×12′ sweet spot", "duration_min": 73, "load": 74, "time_hint": "Evening · indoor",
    "purpose": "More power for the same effort", "fueling": "40 g carbs per hour", "notes": "Stop when the power drops",
    "steps": [{"name": "Warm-up", "dur": "15 min", "target": "Build 110–154 W (50–70% FTP)", "zone": "z2"},
              {"repeat": 3, "steps": [{"name": "Sweet spot", "dur": "12 min", "target": "194–202 W (88–92% FTP)", "zone": "ss"}, {"name": "Easy", "dur": "4 min", "target": "110–121 W", "zone": "rec"}]},
              {"name": "Cool-down", "dur": "10 min", "target": "99–121 W", "zone": "z1"}]}]}]}
```
- `sport`: swim, bike, run, strength. `lthr` and `easy_hr` are needed; without `ftp`, `css` or `threshold_pace` use `null`.
- `zone`: rec, z1, z2, z3, ss, z4, z5, test, drill, strength.
- `dur`: `15 min`, `4 min 30 s`, `20 s`, `400 m`, `3×8` for strength. A swim always has `distance`, such as `"2000 m"`.
- Every day of a planned week is in the list, a rest day with `"sessions": []`. Keep past days: the dashboard compares them with what was done.
- A session has the key `<date>:<sport>:<number of that sport on that day, from 0>`, such as `2027-03-10:bike:0`.

## plans/garmin_ids.json
`{"2027-03-10:bike:0": {"id": 123456, "name": "AEC · Bike · 3×12′ sweet spot", "day": "2027-03-10"}}`. Add a line for every workout you put on Garmin. The check-in and the chat only change workouts that are in this list and whose name starts with `AEC`. A forgotten line becomes a double workout.

## plans/season_outline.json
```json
{"start": "2027-01-04",
 "race": {"date": "2027-09-12", "name": "Lakeside Long Distance", "short": "Lakeside", "sub": "3.8 km swim, 180 km bike, 42.2 km run", "text": "Your first full distance."},
 "course": {"swim_m": 3800, "bike_km": 180, "run_km": 42.195, "climb_m": 1600, "start": "06:50"},
 "phases": [{"from": 0, "to": 4, "name": "Base 1", "label": "Base 1", "text": "Easy volume and technique."}],
 "sketch": {"12": 9.5}, "range": {"12": "9–10.5 h"},
 "checkpoints": [{"date": "2027-03-17", "title": "FTP test", "sub": "20 minutes on the bike", "sport": "bike", "test": true}],
 "race_estimate": null}
```
- `start` is a Monday. Weeks count from 0. The phases together cover every week up to and including the race week, without gaps.
- `sketch`: hours per week for weeks without sessions. `range`: the words that go with it.
- `course`: what the race simulator and the season chart use. A triathlon has `swim_m`, `bike_km` and `run_km`; a run only `run_km`, such as `{"run_km": 42.195, "climb_m": 120, "start": "09:30"}`. Other races get no simulator: fill in only what is part of the race. Sports that are not in the race, the plan or the activities stay off the dashboard.
- `short` is used in headings: keep it to one or two words.
- `race_estimate`, after the tests: `{"low_s": 41400, "high_s": 45000, "as_of": "2027-03-20", "note": "…", "legs": [["Swim", 4500, 5000]]}`.
- `trip` (optional, for fun): `{"stops": [["Brussels", 50.85, 4.35], ["Bern", 46.95, 7.45]]}`. All kilometres laid out between cities. The map only covers Belgium, Luxembourg, eastern France, western Germany and Switzerland (46.3 to 51.7 north, 2.1 to 9.7 east); with a stop outside it the card is not shown.

## The week by itself
- `tools/sunday_checkin.sh plan --dry` tries the Sunday planning without changing anything. `plan` does it. It reads the form on the site, asks Claude for a proposal in `proposals/`, checks it with `tools/coachweek.py` and carries it out.
- `tools/weekly_report.sh` writes `reports/<monday>.md` and publishes it.
- `plans/questions.json` holds the questions for the next check-in form.
- When you plan a week by hand: write `sessions.json`, `planned_load.csv` and `garmin_ids.json` together, or the next check-in starts from the wrong facts.
- `tools/install_tasks.py list` shows what is switched on.
