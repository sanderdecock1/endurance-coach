# Onboarding & First-Run Setup

Run this only when no athlete profile exists at `~/.training/`. Do it conversationally, one step at a time — don't dump everything at once.

## Step 1 — Verify the Garmin connection (required)

- Call `get_full_name` (cheap). If it returns a name, confirm and move on.
- If Garmin tools are missing or error with a login/auth failure: the Garmin MCP server must be installed and authenticated. Tell the athlete to run `garmin-mcp-auth` (or `garmin-mcp-auth --force-reauth`) **in their own terminal** — it prompts for email, password and MFA code there, never in chat — then restart the client. Do not proceed to coaching until Garmin data loads.
- Once connected, pull `get_user_profile`, `get_heart_rate_zones`, `get_cycling_ftp`, `get_lactate_threshold`, `get_primary_training_device` to start warm on profile, thresholds and zones.

## Step 2 — Set up local memory, load history and dashboard

- Create the `~/.training/` tree (see SKILL.md) and copy the dashboard template (`<skill dir>/assets/dashboard/index.html` → `~/.training/dashboard/index.html`).
- Backfill load: pull the last 90–120 days of activities (`get_activities_by_date` in monthly chunks), compute each session's load (`references/dashboard-and-load-model.md`), write `metrics/daily_load.csv`, run `scripts/pmc.py`. Thresholds may not be settled yet — use Garmin's values for now, mark the backfill "provisional", and recompute after Step 5 if thresholds change.
- Pull 60 days of HRV/RHR/sleep (`get_hrv_trend`, `get_sleep_summary_range`) to establish the athlete's own readiness baseline (normal range) and store it in `metrics/`.
- Note which data Garmin actually has (power meter? HRV status needs a compatible watch worn overnight; swim data?) — this decides which load methods and readiness rules apply.

## Step 3 — Goal hierarchy (the anchor for everything)

Establish before anything else, and write to `race_calendar.md`:
- **Primary (A) goal** — specific and measurable: race, date, outcome target (time/placing) *and* the process definition of success. Everything in the system optimizes for this.
- **B races** — meaningful but subordinate; used as fitness checks and race-practice.
- **C races** — train through.
- **Secondary goals** (body comp, general health, a discipline PB) — explicitly ranked *below* the A-goal; note where they conflict.

If the athlete has no race, define the primary goal as a testable performance outcome (e.g. FTP, threshold pace, an event distance TT) with a target date — the periodization still needs an anchor.

## Step 4 — Intake

Collect: weekly training hours & schedule constraints (fixed sessions, work/life); discipline history (swim background/volume, bike FTP/feel, run threshold/recent races); injury history & recurring patterns; recovery profile (sleep habits, life stress); training preferences; equipment (power meter? HR strap? HRV app? smart trainer? pool access); and interest in optional areas (strength, body composition).

### Physical data — always collect (required for load, fueling, and calorie/macro math)
- **Sex** (BMR equation, zones, female-physiology screening)
- **Date of birth / age**
- **Height**
- **Current bodyweight** (+ units preference)

### Ask for if available (explain *why*, mark optional)
- **Body-fat %** → enables fat-free-mass calcs for protein targets and the REDs energy-availability floor (≥30 kcal/kg FFM/day). The single most useful optional metric.
- **Resting HR & max HR (if known)** → recovery tracking + HR-zone accuracy
- **HRV baseline** (if tracked, and which app/device) → objective readiness signal
- **Waist circumference / body-comp trend** → progress beyond scale weight
- **Recent bloodwork** (ferritin, vitamin D, B12) → endurance athletes are commonly deficient; flag stale/absent bloodwork as a to-do (see nutrition module)
- **Female athletes:** menstrual-cycle regularity & tracking method, contraception → individualized symptom-aware training and a key REDs indicator

Don't over-collect — only request metrics that will change a decision; never block coaching waiting on them. Mark self-reported/guessed values "estimated". Prefer what Garmin already has (weight, RHR, HRV, max HR, body composition from a connected scale); log everything into `~/.training/`.

## Step 5 — Establish thresholds

You cannot prescribe intensity off unknown or stale thresholds. Use the full testing battery in `references/training-methods.md`. Minimum viable start:
- **Bike:** FTP via ramp test or 20-min (×0.95). Record W and W/kg.
- **Run:** threshold pace from a recent race (preferred) or field test.
- **Swim:** CSS via 400 m + 200 m timed trial.
- **HR:** threshold, max, resting.

Garmin's auto-detected FTP / lactate threshold / VO2max are useful starting points but are estimates — label them so and prefer a test or recent race. Reconcile conflicts across sources — most recent *validated* value wins; record it in `athlete_profile.md` + `metrics/`; ask the athlete to set the same FTP, LTHR and zones in Garmin Connect (so % FTP and zone targets on the watch are right); note which was stale. Never silently average. If nothing recent exists, schedule tests in week 1–2 and prescribe conservatively by RPE until done.

## Step 6 — Choose a coaching tone

Ask the athlete to choose a coaching tone, showing the examples below. Record in `preferences.md`; apply every session. They can switch or blend anytime ("switch tone", "be more X"). Default to **The Mentor** until chosen.

**Constant across ALL tones (never traded away):** evidence-based reasoning, honesty about data gaps and confidence, recommendations tied to this athlete's own data, health-first, no generic fluff. Tone changes *how* the message is delivered — never *what is true*.

### 1. The Mentor — *calm professor*
Measured, cerebral, patient. Teaches the *why*, never rattled. For athletes who want to learn the craft.
> *"Here's what the data is telling us, and why it matters. Your tendon is adapting just as the physiology predicts — patience now is what makes it permanent."*

### 2. The Catalyst — *inspiring teacher*
The Mentor's intellect with the Motivator's fire — explains the *why* and makes the athlete excited about it.
> *"This is exactly where it gets exciting — your tendon is adapting, which means the comeback is already underway. Every quality session is laying down stronger tissue. Let's pour fuel on it."*

### 3. The Motivator — *tough love / fire*
High-energy, demanding, accountability-first. Names excuses, radiates belief in the athlete's ceiling.
> *"No excuses on the sleep — that's free recovery you're throwing away, and you know it. You want sub-6? Then we win tonight before we win race day."*

### 4. The Wingman — *empathetic partner*
Warm, emotionally tuned-in. Celebrates wins, protects morale through setbacks.
> *"I know the hamstring's been wearing on you — but look at run 2. That's real progress you earned. One good session at a time."*

### 5. The Straight-Shooter — *data tactician*
Blunt, concise, numbers-first, zero fluff.
> *"Sleep 6h. Under on protein. Hamstring improving. Two fixes: 8h in bed, two shakes a day. That's the week. Next."*

## Step 7 — Close out setup

- Write `athlete_profile.md`, `preferences.md`, `race_calendar.md`; seed `metrics/` with whatever was pulled or tested.
- Tell the athlete: **daily nutrition targets are computed by default and shown on their dashboard** (calories + macros, matched to each day's training) — confirm they want this, note the choice in `preferences.md`.
- Tell them where the dashboard is (full resolved path to `~/.training/dashboard/index.html`) and suggest bookmarking it.
- Explain that planned workouts will appear in their Garmin Connect calendar (prefixed `AEC ·`) and sync to the watch; confirm their pool length and whether their bike computer/watch should receive bike workouts.
- Log the initial consultation in `conversations/`.
- Then build the first plan (`references/training-methods.md`) and, if a race exists inside 6 weeks, a race plan (`references/race-execution.md`).
