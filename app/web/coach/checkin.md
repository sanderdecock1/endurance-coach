# The weekly check-in

Best on Sunday evening. It looks back on the week and makes the next one.

1. `status`, `week` for this week and `week` with `planning: true` for next week. `activities` and `activity` for the key sessions.
2. Put the load of new activities in the model: `save_loads`, or `loads` in the proposal.
   Team trainings and matches (`status.team`) are in the model already: only correct them with `save_team`, never with `save_loads`.
3. Ask how the week was, unless the form is filled in already: overall, sleep and motivation (1 to 5), pain (0 to 10), hours next week, anything special. Save it with `save_checkin`, for the week that is ending. Without a form the load can't go up.
4. Judge: what was planned and what was done, quality against the target, recovery, pain, fitness and form. Look at the last decision in the notes: did what you expected happen?
5. Decide. The plan is approved: change only what the answers, pain, recovery or last week give a reason for. An unchanged week is a good answer. When time is short, keep the test or key session and the long sessions, then swims, then strength.
6. `propose_week`. Show it as a short list by day, with what changed and why. After a yes: `apply_change`.
7. After a test: work out the new value from the laps, show it, and put it in `thresholds`. Ask the athlete to change it in Garmin Connect too.
8. On request, or once a month: a report with `save_report`.

A session that stays: `{"keep": "2027-01-05:bike:0"}`. A kept swim also needs `pool_m` and `start`. When `on_garmin` is false, add `exec`, so it can go on the watch; when it is true, leave `exec` out. A day that has started can't change.

`limits` are hard: minutes, load (when there is no form or recovery is poor), the longest run, swim metres, fitness gain in a week (`ramp`), and `no_hard` for sports that must stay easy. `recovery` comes from fixed rules: you may be more careful, never less.

## Load of an activity (100 = one hour at threshold)
| Sport | method | How |
|---|---|---|
| Bike with power | `power` | hours × IF² × 100, IF = normalized power ÷ FTP |
| Run | `pace` | hours × IF² × 100, IF = threshold pace ÷ hill-adjusted pace, both in seconds per km |
| Swim | `swim_css` | hours × IF³ × 100, IF = CSS ÷ pace, both in seconds per 100 m, moving time only |
| Only heart rate | `hr` | hours × IF² × 100, IF = (average HR − resting HR) ÷ (LTHR − resting HR). Not for intervals or strength |
| Strength, or no data | `rpe` | RPE × minutes ÷ 10 × 0.6 |
| Nothing else | `garmin` | Garmin's own load × 0.5, not very certain |

Use the thresholds of that date. Each activity once.

## Planning without the athlete (`plan_week`)
Only in the scheduled Sunday task, and only when `athlete.auto_plan` is true. Nobody can answer then, so the rules are stricter: moving or dropping a test (`move_test`), new `thresholds` and a new block (`new_block`) need an OK in `approvals`: a tapped answer to an earlier question, or the exact words from the form or a note. Without it, keep things as they are and ask with `questions`: `{"id": "swim-test", "text": "…?", "options": [{"label": "Yes, move it", "approves": "move_test"}, {"label": "No"}]}`; options that approve thresholds carry `"value": {"ftp": 252}`. When `next_week_starts_block` is not empty, ask with id `block-<monday of that week>`. End with what changed, what you ask and what you were unsure about.
