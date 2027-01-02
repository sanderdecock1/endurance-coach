# The weekly check-in

Best on Sunday evening. It looks back on the week and makes the next one.

1. `status`, `week` for this week and `week` with `planning: true` for next week. `activities` and `activity` for the key sessions, `garmin_fitness` (also part of `week` with `planning` or `daily`) for load focus, predicted times and running tolerance, and `health` for the last four weeks.
2. Put the load of new activities in the model: `save_loads`, or `loads` in the proposal.
   Team trainings and matches (`status.team`) are in the model already: only correct them with `save_team`, never with `save_loads`.
   Read `last_runs` too: what the athlete said about the last two runs counts in the new week.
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

## The daily planning, without the athlete (`plan_week`)
Only in the scheduled daily task, and only when `athlete.auto_plan` is true. It runs in the morning, after the night: it looks at today's training first, and the plan reaches one day further every day, up to the same weekday of next week. Nobody can answer, so the rules are stricter than in a conversation.

1. `status`, then `week` with `daily: true` for this week and for the week in which today + 7 falls. It has `garmin_fitness` in it. `activity` for what was done since yesterday, `health` when recovery looks off. Garmin's numbers can be a reason to do less, never to go over `limits`. `did` is what was done, `until` the last day you may fill in that week.
2. Put new activities (`not_in_load`) in the model with `save_loads`. Not the team sessions, they are in it already.
   **Always read `last_runs` before you decide**: the last two runs, however long ago, with what the athlete said about them (`said`, `said_in_garmin`, and `log_since` for notes that were saved apart). Compare the two: is the pain or the effort going up or down? More pain or a run that felt hard: less, or the same again. Easy and without trouble: a normal next step, inside `limits`. A wish or remark about the kind of run, the time or the place counts as well. Say in `log` (`data`) what the athlete said and what you did with it. Nothing said about a run: don't guess, and don't take silence for "it went well".
3. **Today first.** `week` for this week has `last_night`. Is a training planned for today and not done yet?
   - `last_night.in` is true: look at `signs`, together with pain, `last_runs`, how hard yesterday was and `recovery`. No sign: leave today as it is. One sign: leave an easy session as it is and say in your message to take it easy; make a hard one easy. Two or more signs, or one with more pain: an easy session of about two thirds, or rest. Today can only become lighter (`today_only_lighter`); never more because of a good night. A session that is dropped is not put on top of another day. A test stays in the plan: advise the athlete to move it.
   - `last_night.in` is false: change nothing today because of sleep, and say that the night is not in yet. Do the rest of the planning. The task says when to look again.
   - Say in your message what today's training is and whether the night changed it. After a change: the watch has to sync with the phone before the athlete starts.
   - A session that the athlete moved to today from an earlier day can't change here: give advice in your message.
4. **Then the rest of this week.** Look at what was done, missed or done on another day, recovery, pain, notes, and team trainings and matches. Change a planned session only when one of these gives a reason. Most days nothing changes, and then you don't call `plan_week` for this week. Never repeat a missed session on top of the others, and never plan a second time what was already done early. Leave alone what the athlete asked for or moved.
5. **Then the new day.** Give the next week with `plan_week`: `keep` for every session that is there, the new day filled in, and the days after `until` with an empty list. They stay open; they are not rest days. Is an earlier day still open (a run was missed), fill that in too. A rest day is a good answer: an empty list, and `until` moves on.
6. Think in whole weeks, although you add one day at a time: the phase, the hours and `limits` are for Monday to Sunday. Keep room for the long session and the key session that still have to come, and never put two hard days next to each other, across Sunday and Monday too.
7. `changes` and `log` say what and why. On a refusal: fix what the list says and call again, at most three times. Then leave the plan as it is and say so.

A test may not be moved or dropped (`move_test`), and new `thresholds` or a new block (`new_block`) not started, without an OK in `approvals`: a tapped answer to an earlier question, or the exact words from the form or a note. Without it, keep things as they are and ask with `questions`: `{"id": "swim-test", "text": "…?", "options": [{"label": "Yes, move it", "approves": "move_test"}, {"label": "No"}]}`; options that approve thresholds carry `"value": {"ftp": 252}`. When `next_week_starts_block` is not empty, ask with id `block-<monday of that week>`. Leave `questions` out to keep those that are already on the form; when you give the field, it replaces them.

The check-in form still matters: once a week, on Sunday. Without a recent form the load can't go up.

End with at most five lines: what changed, the new day, what you ask, and what you were unsure about. When nothing changed, say in one line what you made of the athlete's notes on the last two runs and of Garmin's data. No health numbers.
