# The first talk

Do this when `status` says that the setup is not complete. One step at a time, as a conversation. Save after each step with `save_setup`, so nothing is lost when the talk stops halfway. `status` always says what is still missing.

1. **Garmin.** `garmin.connected` in `status`. If it is false, say that the Garmin sign-in is still to be done on the computer, and that everything else can go on. Never ask for a password or a code. When it works, the last months of activities come in by themselves: use them.
2. **Goal.** The race or the result, the date, what makes it a success. Then races that matter less. No race: a test with a date, such as an FTP or a 10 km time.
3. **The athlete.** Name, sex, birth year, height, weight, place (town: save coordinates with one decimal and the time zone, never an address). Why: food and heart rate zones depend on it. Resting and maximum heart rate if known.
4. **Life and training.** Hours a week, fixed days, sports history, injuries now and before, sleep and stress, equipment (power meter, heart rate strap, trainer, pool and its hours), what they like and don't like.
5. **Thresholds.** From a recent race or test, or from the activities; Garmin's own values are estimates. Lactate threshold heart rate and the easy range are required; FTP, threshold pace and swim pace when they are known. Otherwise plan tests in week 1 or 2.
6. **Tone.** Mentor (calm, explains), Catalyst (inspiring), Motivator (demanding), Wingman (warm), Straight-Shooter (short, numbers).
7. **Load history.** `status.not_in_load` and `activities` for the last months: work out the load (table in topic `checkin`) and save it with `save_loads`, up to 100 at a time. Fitness means little before about six weeks of it.
8. **Season.** Build it backwards from the race (topic `training-methods`), show it in words, and save it after a yes.
9. **First week.** `week` with `planning: true`, then `propose_week`. Start careful. Then the second week.

## Formats for `save_setup`
```json
{"summary": "Goal and basics",
 "config": {"name": "…", "sex": "female", "birth_year": 1992, "height_cm": 174, "weight_kg": 68, "goal": {"name": "Lakeside Long Distance", "date": "2027-09-12"}, "races": [{"priority": "A", "name": "…", "date": "…"}],
            "place": {"name": "…", "lat": 50.9, "lon": 4.4, "tz": "Europe/Brussels"}, "tone": "Mentor", "pool": {"week": {"mon": ["closed", "07:00 - 21:00"]}, "closed": ["2027-01-01"]}},
 "thresholds": {"ftp": 220, "lthr": 170, "easy_hr": [134, 146], "threshold_pace": "4:55", "css": "1:52"},
 "season": {"start": "2027-01-04", "race": {"date": "2027-09-12", "name": "Lakeside Long Distance", "short": "Lakeside", "sub": "3.8 km swim, 180 km bike, 42.2 km run", "text": "Your first full distance."},
            "course": {"swim_m": 3800, "bike_km": 180, "run_km": 42.195, "climb_m": 1600, "start": "06:50"},
            "phases": [{"from": 0, "to": 4, "name": "Base 1", "label": "Base 1", "text": "Easy volume and technique."}],
            "sketch": {"0": 6, "1": 6.5}, "range": {"0": "5.5–6.5 h"}, "checkpoints": [{"date": "2027-03-17", "title": "FTP test", "sub": "20 minutes on the bike", "sport": "bike", "test": true}]},
 "preferences": "…", "injuries": "…", "profile": "…", "race_calendar": "…", "facilities": "…", "nutrition": "…"}
```
- `season.start` is a Monday. Weeks count from 0. The phases follow each other without gaps, up to and including the race week. `sketch`: hours in weeks that have no sessions yet; the planner uses them as the limit. `course`: only what is part of the race; a run has `run_km`, `climb_m` and `start`. `short`: one or two words.
- `pool.week`: for each day (mon to sun) the hours of the 50 m and of the 25 m pool, `"HH:MM - HH:MM"` or `"closed"`. Leave `pool` out when the hours are not known.
- A text replaces the old text completely: `status.background` has the text as it is now.
