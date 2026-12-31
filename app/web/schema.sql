-- Coach backend (Cloudflare D1). Apply: npx wrangler@3 d1 execute coach --remote --file schema.sql
CREATE TABLE IF NOT EXISTS activities (
  id INTEGER PRIMARY KEY,            -- Garmin activityId
  date TEXT NOT NULL,                -- local YYYY-MM-DD
  start_local TEXT,                  -- local "YYYY-MM-DD HH:MM:SS"
  sport TEXT,                        -- swim | bike | run | strength | other
  type_key TEXT, name TEXT,
  duration_s REAL, moving_s REAL, distance_m REAL,
  avg_hr REAL, max_hr REAL, avg_power REAL, norm_power REAL, avg_speed REAL,
  elev_gain REAL, elev_loss REAL, calories REAL, training_load REAL, aerobic_te REAL, anaerobic_te REAL,
  pool_length REAL, avg_cadence REAL,
  laps TEXT,                         -- JSON array, compact
  laps_fetched INTEGER DEFAULT 0,
  updated_at TEXT
);
CREATE INDEX IF NOT EXISTS activities_date ON activities(date);

-- Private athlete notes. target = "act:<activityId>" or "plan:<YYYY-MM-DD>:<sport>:<n>"
CREATE TABLE IF NOT EXISTS comments (
  target TEXT PRIMARY KEY, text TEXT NOT NULL DEFAULT '', rpe INTEGER, pain INTEGER, updated_at TEXT
);

-- Manual planned<->done links. session_key NULL = "not part of the plan" (extra)
CREATE TABLE IF NOT EXISTS matches (activity_id INTEGER PRIMARY KEY, session_key TEXT, updated_at TEXT);

-- Weekly check-in answers (week = Monday YYYY-MM-DD), JSON body
CREATE TABLE IF NOT EXISTS checkins (week TEXT PRIMARY KEY, body TEXT NOT NULL, updated_at TEXT);

-- Server state: garmin tokens, last sync, errors, backoff
CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, updated_at TEXT);

CREATE TABLE IF NOT EXISTS login_fail (ip TEXT, at INTEGER);

CREATE TABLE IF NOT EXISTS health (
  date TEXT PRIMARY KEY,
  rhr REAL, stress REAL, bb_hi REAL, bb_lo REAL, steps REAL,
  sleep_s REAL, sleep_deep REAL, sleep_rem REAL, sleep_score REAL,
  hrv REAL, hrv_weekly REAL, hrv_lo REAL, hrv_hi REAL, hrv_status TEXT,
  readiness REAL, vo2_run REAL, vo2_bike REAL, weight REAL,
  updated_at TEXT
);

-- More of a day from Garmin than fits the columns of health, as JSON (dayMore in src/insight.js)
CREATE TABLE IF NOT EXISTS health_more (date TEXT PRIMARY KEY, body TEXT NOT NULL, updated_at TEXT);
-- Answers of Garmin that are asked only when Claude needs them (src/insight.js). k: fitness:<day>, act:<activity id>, course:<activity id>. May be emptied at any time
CREATE TABLE IF NOT EXISTS garmin_cache (k TEXT PRIMARY KEY, body TEXT NOT NULL, updated_at TEXT NOT NULL);

-- Planned sessions the athlete moved to another day of the same week. session_key = the original plan key.
CREATE TABLE IF NOT EXISTS moves (session_key TEXT PRIMARY KEY, to_date TEXT NOT NULL, garmin TEXT, updated_at TEXT);

-- The loop from home chosen for a run or ride: one entry of routes-run.json / routes-bike.json
CREATE TABLE IF NOT EXISTS routes (session_key TEXT PRIMARY KEY, route TEXT NOT NULL, updated_at TEXT);
-- Routes on their way to the watch or the bike computer. state: queued, working, done (note = device), saved (on Garmin, not sent), failed
CREATE TABLE IF NOT EXISTS courses (id INTEGER PRIMARY KEY AUTOINCREMENT, route_id TEXT NOT NULL, sport TEXT NOT NULL, name TEXT NOT NULL, route TEXT NOT NULL, state TEXT NOT NULL, note TEXT, created_at TEXT, updated_at TEXT);

-- The chat with the coach (owner only). The answers come from the coach program on the PC (tools/coachchat).
-- role: me | coach. state: queued | working | done | error. pstate (a proposed plan change): open | queued | applying | applied | failed | dismissed
CREATE TABLE IF NOT EXISTS chat (
  id INTEGER PRIMARY KEY AUTOINCREMENT, conv TEXT NOT NULL, role TEXT NOT NULL, text TEXT NOT NULL DEFAULT '', state TEXT NOT NULL,
  note TEXT, view TEXT, reply_to INTEGER, card TEXT, pstate TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS chat_conv ON chat(conv, updated_at);
CREATE INDEX IF NOT EXISTS chat_open ON chat(state, pstate);
CREATE INDEX IF NOT EXISTS chat_card ON chat(pstate);
CREATE INDEX IF NOT EXISTS courses_state ON courses(state);

-- ---- the coach in the cloud (src/docs.js, coach.js): what the local setup keeps as files in ~/.training
-- path: config, plan, ids, season, questions, decisions, baseline:<monday>, suggested:<monday> (JSON) and profile, injuries, preferences, race_calendar, facilities, nutrition (text). by = the change that wrote it last
CREATE TABLE IF NOT EXISTS docs (path TEXT PRIMARY KEY, body TEXT NOT NULL, by INTEGER, updated_at TEXT);
-- Every change of the plan or the settings. state: open (proposed) | applying | applied | failed | undoing | undone. moves = [[session_key, day before, day after]]
CREATE TABLE IF NOT EXISTS changes (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, summary TEXT NOT NULL, body TEXT, moves TEXT, state TEXT NOT NULL, note TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
-- The documents as they were before a change (body NULL = there was none), so it can be undone
CREATE TABLE IF NOT EXISTS history (change INTEGER NOT NULL, path TEXT NOT NULL, body TEXT, by INTEGER, PRIMARY KEY (change, path));
-- Load of what was done, one row per activity
CREATE TABLE IF NOT EXISTS loads (id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT NOT NULL, sport TEXT NOT NULL, load REAL NOT NULL, method TEXT NOT NULL, activity_id TEXT UNIQUE, note TEXT);
CREATE INDEX IF NOT EXISTS loads_date ON loads(date);
-- The private log of the coach: decisions and notes, newest last
CREATE TABLE IF NOT EXISTS log (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, kind TEXT NOT NULL, text TEXT NOT NULL);
-- The workouts the coach made on Garmin. state: new (not in the plan yet) | live | old (has to go) | gone | kept (renamed by the athlete, so not touched). new and old are cleaned up later when something went wrong halfway
CREATE TABLE IF NOT EXISTS workouts (id INTEGER PRIMARY KEY, key TEXT NOT NULL, day TEXT NOT NULL, name TEXT NOT NULL, body TEXT NOT NULL, state TEXT NOT NULL, updated_at TEXT);
CREATE INDEX IF NOT EXISTS workouts_state ON workouts(state);
