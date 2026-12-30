# Pushing Workouts to Garmin Connect

Planned sessions go to the athlete's Garmin Connect calendar so they appear on the watch/bike computer with live targets. The plan in `~/.training/plans/` is always written first; Garmin is the delivery channel.

## Workflow

1. Write/version the week in `plans/` (date, sport, purpose, structure, targets, estimated load).
2. Build each session as Garmin workout JSON and upload: `upload_workouts` (batch) or `upload_workout`. For simple runs you may use `create_run_workout` / `create_run_interval_workout`; for strength `create_strength_workout`.
3. Schedule each returned `workout_id` on its date: `schedule_workouts` (batch) or `schedule_workout(workout_id, calendar_date)`.
4. Record the `workout_id` ↔ date mapping in the plan file, so later changes can `unschedule_workout` + `delete_workout` exactly the workouts you created — never anything else in the athlete's library.
5. Verify with `get_scheduled_workouts` for the date range and tell the athlete to sync their device.

**Naming:** `AEC · <sport> · <short purpose>` (e.g. `AEC · Bike · 3x12 Sweet Spot`). The `AEC ·` prefix marks workouts this skill owns. Put the session purpose and execution cues in the workout `description` (shown on the watch/app) — this replaces coach notes.

**Bricks / multi-session days:** schedule separate workouts on the same date (bike, then run). Garmin multisport workout upload is not supported by the MCP server.

## JSON essentials

```json
{
  "workoutName": "AEC · Run · 5x4min VO2",
  "description": "Purpose: VO2max. Hold pace, stop a rep if form breaks.",
  "sportType": {"sportTypeId": 1, "sportTypeKey": "running"},
  "workoutSegments": [{
    "segmentOrder": 1,
    "sportType": {"sportTypeId": 1, "sportTypeKey": "running"},
    "workoutSteps": [
      {"type": "ExecutableStepDTO", "stepOrder": 1,
       "stepType": {"stepTypeId": 1, "stepTypeKey": "warmup"},
       "endCondition": {"conditionTypeId": 2, "conditionTypeKey": "time"}, "endConditionValue": 900.0,
       "targetType": {"workoutTargetTypeId": 4, "workoutTargetTypeKey": "heart.rate.zone"}, "zoneNumber": 2},
      {"type": "RepeatGroupDTO", "stepOrder": 2,
       "stepType": {"stepTypeId": 6, "stepTypeKey": "repeat"},
       "numberOfIterations": 5, "smartRepeat": false,
       "endCondition": {"conditionTypeId": 7, "conditionTypeKey": "iterations"}, "endConditionValue": 5.0,
       "workoutSteps": [
         {"type": "ExecutableStepDTO", "stepOrder": 3,
          "stepType": {"stepTypeId": 3, "stepTypeKey": "interval"},
          "endCondition": {"conditionTypeId": 2, "conditionTypeKey": "time"}, "endConditionValue": 240.0,
          "targetType": {"workoutTargetTypeId": 6, "workoutTargetTypeKey": "pace.zone"},
          "targetValueOne": 4.17, "targetValueTwo": 4.35},
         {"type": "ExecutableStepDTO", "stepOrder": 4,
          "stepType": {"stepTypeId": 4, "stepTypeKey": "recovery"},
          "endCondition": {"conditionTypeId": 2, "conditionTypeKey": "time"}, "endConditionValue": 180.0,
          "targetType": {"workoutTargetTypeId": 1, "workoutTargetTypeKey": "no.target"}}
       ]},
      {"type": "ExecutableStepDTO", "stepOrder": 5,
       "stepType": {"stepTypeId": 2, "stepTypeKey": "cooldown"},
       "endCondition": {"conditionTypeId": 2, "conditionTypeKey": "time"}, "endConditionValue": 600.0,
       "targetType": {"workoutTargetTypeId": 1, "workoutTargetTypeKey": "no.target"}}
    ]
  }]
}
```

### IDs (must match exactly — Garmin treats the numeric ID as authoritative)

- **Sport:** 1 running · 2 cycling · 4 swimming · 5 strength_training · 6 cardio_training · 11 mobility · 12 walking
- **Step type:** 1 warmup · 2 cooldown · 3 interval · 4 recovery · 5 rest · 6 repeat (RepeatGroupDTO only)
- **End condition:** 1 lap.button · 2 time (s) · 3 distance (m) · 6 heart.rate · 7 iterations (repeat groups, always include) · 10 reps (strength)
- **Targets:**
  - none → `1 / no.target`
  - HR named zone → `4 / heart.rate.zone` + `zoneNumber` (1–5). Custom bpm → same type with `targetValueOne`/`targetValueTwo`, no zoneNumber.
  - Bike power zone → `2 / power.zone` + `zoneNumber` (1–7). **Custom % FTP** → `2 / power.zone` + `targetValueOne`/`targetValueTwo` as percent and `"targetValueUnit": {"unitKey": "percent"}` (preferred: stays correct when FTP changes). Absolute watts → `6 / power.between`.
  - Run/swim pace → `6 / pace.zone` with `targetValueOne`/`targetValueTwo` in **m/s** (5:00/km = 3.333 m/s; 1:45/100 m = 0.952 m/s). Slower bound in targetValueOne.
- Target values sit on the step, not inside the `targetType` object. Never set both `zoneNumber` and a custom range.
- `stepOrder` is one depth-first counter across the workout; never restart inside a repeat group.

### Sport-specific notes

- **Bike:** prefer % FTP ranges. This requires the athlete's FTP in Garmin Connect to match `athlete_profile.md` — check `get_cycling_ftp` before scheduling power workouts and ask the athlete to update it if it differs.
- **Run:** pace targets for track/road quality, HR zones for easy/long runs and hilly/trail terrain. Check `get_heart_rate_zones` match the zones in `athlete_profile.md`.
- **Swim (sport 4):** add `"poolLength": 25.0, "poolLengthUnit": {"unitId": 1, "unitKey": "meter", "factor": 100.0}` at workout level (use the athlete's pool), use distance end conditions (3), and put stroke/drill/equipment instructions in each step's `description`. If Garmin rejects a structured swim upload, fall back to a single-step workout whose `description` holds the full set, and say so.
- **Strength (sport 5):** steps need `category` + `exerciseName` (e.g. `SQUAT` / `BARBELL_SQUAT`), reps end condition (10), rest steps (5) between sets. `create_strength_workout` is the simpler path.

## Changing the plan

When a session changes (readiness, illness, swapped days): `unschedule_workout` the old entry → `delete_workout` if it was an `AEC ·` workout no longer used → upload/schedule the replacement → update `plans/` and the dashboard in the same turn. Moving a session without changing its content: `unschedule_workout` from the old date, then `schedule_workout` the same `workout_id` on the new date.
