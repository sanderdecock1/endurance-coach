# Cloud Coach Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Run the coach entirely on Cloudflare: a dashboard behind a login, and a Claude connector that reads the training data and changes the plan after the athlete's yes.

**Architecture:** The existing Worker + D1 (`app/web`) keeps the Garmin sync and the dashboard API. The files of `~/.training` become documents in D1 with history. The rules in `coachweek.py`, `coachchat/engine.py` and `pmc.py` are ported to JavaScript and proved equal to the Python by differential tests. A stateless MCP endpoint `/mcp` in the same Worker exposes them to Claude.

**Tech Stack:** Cloudflare Workers (plain ES modules, no build step), D1, wrangler, Cloudflare Access; Python 3 and Node only for tests.

**Spec:** design approved by the owner on 2026-12-30 (private document). Decisions that matter are repeated here.

## Global Constraints
- No personal data in this repo. All tests use the athlete from `demo/make_demo.py`.
- Free services only; Workers Free allows 10 ms CPU and 50 external subrequests per request.
- The limits stay as they are in `coachweek.py` (ramp 7.0, long run +10 min, swim x1.10, pain > 3, poor recovery x0.80).
- Garmin: only workouts in `plans/garmin_ids.json` whose name starts with `AEC` are changed or removed. Garmin first, then the plan.
- Actions that change the plan or Garmin are separate MCP tools (`apply_change`, `undo_change`, `save_setup`), so Claude can ask for a tap on each. Proposing changes nothing.
- The local setup (`setup.py`, the Python tools) keeps working.

## Review Focus
- Two Garmin token refreshes at the same moment (cron and a plan change): one waits, the sign-in is not lost. (Task 4)
- `apply_change` sent twice, or after the plan changed: applied once, the second is refused with a reason. (Task 3)
- Garmin fails halfway: no half-made workouts stay, the plan is as it was. (Task 4)
- Day boundaries: "today" is the athlete's time zone, not UTC. (Task 2)
- An empty account (no plan, no config yet): dashboard and tools answer with "not set up yet", no error page. (Task 5)

## Files
| File in `app/web/src/` | Responsibility |
|---|---|
| `pmc.js` | load model: `compute`, `summarize`, `readLoads` |
| `rules.js` | port of the pure part of `coachweek.py`: facts, limits, check, exec to Garmin workout |
| `change.js` | port of the pure part of `engine.py`: week facts, build, check a change, mark |
| `docs.js` | documents in D1: read, write in one batch with history, undo |
| `garmin.js` | Garmin client moved out of `worker.js`, token lock, push and undo of workouts |
| `coach.js` | propose, apply, undo, notes, setup: joins the modules above |
| `page.js` | `data.js`, `pmc.js`, `season.js` made from D1 on request |
| `mcp.js` | MCP over Streamable HTTP: `initialize`, `tools/list`, `tools/call` |
| `access.js` | who is asking: Access identity, checked against `OWNER_EMAIL` |

---

### Task 1: The rules in JavaScript, equal to the Python
**Files:** Create `app/web/src/pmc.js`, `rules.js`, `change.js`, `tests/make_cases.py`, `tests/test_rules.mjs`; modify `tests/run.py`.
**Interfaces — Produces:** state object `T = {config, plan, ids, season, questions, daily, planned, baseline, suggested}` (parsed documents; `daily`/`planned` are row arrays).
`compute(actual, planned, seedCtl, seedAtl, today) -> rows`; `summarize(rows)`; `context(T, ex, mon, now) -> ctx`; `check(prop, ctx, T) -> string[]`; `workout(s, r, ftp) -> object`; `weekFacts(T, ex, mon, now, said) -> c`; `checkChange(prop, c, T) -> {card, week, moves, errors}`; `mark(prop, c) -> string`. `now` is a local `"YYYY-MM-DDTHH:MM:SS"` string.
- [ ] `make_cases.py <out>` runs the Python on the demo athlete and writes inputs and outputs as JSON: contexts for good, careful and poor recovery, with and without form, pain above 3; at least 25 proposals, each breaking a different limit; changes with replace, add, remove, move; pmc rows; workouts for all four sports.
- [ ] `test_rules.mjs` asserts deep equality (error texts included) for every case. Run it: fails, modules missing.
- [ ] Port the modules. Run: every case equal. Commit.

### Task 2: Documents in D1
**Files:** Create `app/web/src/docs.js`, `tests/d1.mjs` (D1 stand-in on `node:sqlite`), `tests/test_docs.mjs`; modify `app/web/schema.sql`.
**Interfaces — Produces:** `loadState(env) -> T`; `save(env, change, docs) ` (all or nothing, keeps the previous bodies under `change.id`); `undo(env, id) -> paths`; `readDoc`, `localNow(tz)`.
- [ ] Tests: a save of three documents is one batch; undo gives the previous bodies back; undo is refused when a later change touched the same document; `localNow("Europe/Brussels")` at 23:30 UTC is the next day.
- [ ] Implement, run, commit.

### Task 3: Propose, apply, undo
**Files:** Create `app/web/src/coach.js`, `tests/test_coach.mjs`.
**Interfaces — Consumes:** Tasks 1, 2. **Produces:** `status(env)`, `week(env, date)`, `activity(env, id)`, `propose(env, prop) -> {id, card} | {errors}`, `apply(env, id, garmin) -> {summary, warnings}`, `undoChange(env, id, garmin)`, `note(env, {kind, text})`, `planWeek(env, prop, garmin)`, `saveSetup(env, docs)`.
- [ ] Tests: propose stores and changes nothing; apply updates plan, planned load, ids and log; a second apply is refused; apply after another plan change is refused; undo restores plan and Garmin.
- [ ] Implement, run, commit.

### Task 4: Garmin workouts from the Worker
**Files:** Create `app/web/src/garmin.js`, `tests/test_garmin.mjs`; modify `worker.js` (import from it).
**Interfaces — Produces:** `client(env)` with `uploadWorkout`, `scheduleWorkout`, `calendar`, `getWorkout`, `unschedule`, `deleteWorkout`, `cyclingFtp`; `push(g, new, old, ids) -> {ids, left}`; `withTokens(env, fn)` (lock row in `kv`, expires after 60 s).
- [ ] Tests with a fake `fetch`: paths and bodies equal those of python-garminconnect; failure at the second upload removes the first; a workout without `AEC` is never deleted; two parallel refreshes make one token request.
- [ ] Implement, run, commit.

### Task 5: The dashboard from D1
**Files:** Create `app/web/src/page.js`, `tests/test_page.mjs`; modify `worker.js`.
**Interfaces — Produces:** `dataJs(T)`, `pmcJs(T, today)`, `seasonJs(T)`.
- [ ] Tests: the objects equal those of `build_dashboard.py`, `pmc.py`, `build_season.py` for the demo athlete and the runner; an empty database gives the "not set up yet" page with status 200.
- [ ] Implement, run, commit.

### Task 6: The connector and the login
**Files:** Create `app/web/src/mcp.js`, `access.js`, `tests/test_mcp.mjs`; modify `worker.js`, `wrangler.template.toml`.
**Interfaces — Consumes:** `coach.js`. **Produces:** `POST /mcp`; tools `coaching_guide`, `status`, `week`, `activity`, `save_note`, `propose_change`, `apply_change`, `undo_change`, `save_setup`, `plan_week`.
- [ ] Tests: `/mcp` and every page without identity give 401; another email gives 403; read tools carry `readOnlyHint: true`, the changing ones `destructiveHint: true`; errors of the rules come back as tool results that Claude can act on.
- [ ] Implement, run, commit.
- [ ] Deploy with the demo athlete, connect the Claude app, measure CPU per request (`wrangler tail`). Above 10 ms: report before going on.

### Task 7: Go live and hand over
**Files:** Create `app/tools/deploy_cloud.sh`, `docs/cloud.md`; modify `SETUP.md`, `README.md`.
- [ ] Deploy with an empty database; the owner signs in to Garmin on their own computer (`setup.py --window garmin-site`) and does the intake in Claude.
- [ ] After the first normal week: the scheduled Sunday task with `plan_week`, off until the owner turns it on.
