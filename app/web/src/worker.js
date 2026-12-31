// Coach backend — Cloudflare Worker + D1.
// Serves the dashboard (static assets in ./public) and a small JSON API:
//   public : GET /api/state, GET /api/activity/:id, GET /api/health?days=
//   owner  : POST /api/login|logout, POST /api/sync, PUT /api/comment, PUT /api/match, PUT /api/move, PUT /api/route, GET|PUT /api/checkin/:week
//   owner  : GET /reports.js (the weekly reports; empty without the PIN)
//   admin  : PUT /api/reports, PUT /api/questions/:week (the coach's questions on the check-in form)
//   owner  : /api/chat (talk to the coach), admin: /api/coach/* (the program on the PC that answers), see chat.js
//   admin  : GET /api/export (Bearer ADMIN_KEY) — read by the coach (weekly report / check-ins)
// Cron (*/5): polls Garmin Connect for new activities (+ laps).
// Secrets: OWNER_PIN, SESSION_SECRET, ADMIN_KEY, GARMIN_TOKENS_SEED (first-run seed only; rotated tokens live in D1).

import { chat } from "./chat.js";
import { kvGet, kvSet, nowIso } from "./docs.js";
import { SPORT, client, displayName, garmin, loadTokens, moveTo } from "./garmin.js";
import { dayMore } from "./insight.js";
import { cloud, foreign, who } from "./access.js";
import { mcp } from "./mcp.js";
import { ready, tidy, whilePlanIsQuiet } from "./coach.js";
import { loadState, localNow, readDoc } from "./docs.js";
import { shareSettings, shared } from "./share.js";
import { SETUP_PAGE, dataJs, pmcJs, seasonJs } from "./page.js";

// Both come from wrangler.toml [vars], which tools/deploy_web.sh fills in from config.json
let TZ = "Europe/Brussels", BACKFILL_FROM = null;
let zoneAt = 0;
const settings = async env => { if (env.TZ && !zoneAt) TZ = env.TZ; if (cloud(env) && Date.now() - zoneAt > 3e5) { TZ = (await kvGet(env, "tz")) || env.TZ || TZ; zoneAt = Date.now(); } BACKFILL_FROM = isDate(env.BACKFILL_FROM) ? env.BACKFILL_FROM : addDays(localDate(), cloud(env) ? -120 : -60); };

// ---------------------------------------------------------------- helpers
const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });
const localDate = (d = new Date()) => localNow(TZ, d).slice(0, 10);
const localHour = (d = new Date()) => Number(localNow(TZ, d).slice(11, 13));
const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const isDate = s => /^\d{4}-\d\d-\d\d$/.test(s || "");
const pick = (o, ...keys) => { for (const k of keys) if (o && o[k] !== undefined && o[k] !== null) return o[k]; return null; };
const enc = new TextEncoder();

async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(msg));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function safeEqual(a, b) {
  const x = enc.encode(String(a)), y = enc.encode(String(b));
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] || 0) ^ (y[i] || 0);
  return d === 0;
}
function cookie(req, name) {
  const m = (req.headers.get("cookie") || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
  return m ? m[1] : null;
}
async function isOwner(req, env) {
  if (cloud(env)) return (await who(req, env)) === 200;   // in the cloud the login is Cloudflare Access; the PIN does not exist there
  // local screenshots only: needs the dev flag AND a localhost request (never set in production)
  if (env.DEV_FORCE_OWNER === "1" && new URL(req.url).hostname === "localhost") return true;
  const c = cookie(req, "coach_s");
  if (!c || !env.SESSION_SECRET) return false;
  const [exp, sig] = c.split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return safeEqual(sig, await hmac(env.SESSION_SECRET, "owner:" + exp));
}
function isAdmin(req, env) {
  const h = req.headers.get("authorization") || "";
  return !!env.ADMIN_KEY && h.startsWith("Bearer ") && safeEqual(h.slice(7), env.ADMIN_KEY);
}
async function body(req) { try { return await req.json(); } catch { return {}; } }

// ---------------------------------------------------------------- moving, sync
// Move the coach's workout (name starts "AEC") for a planned session on the Garmin calendar, so the watch shows it
// on the new day. Picks the n-th AEC workout of that sport on the old date (n = position in the plan key).
const GARMIN_SPORT = { running: "run", cycling: "bike", swimming: "swim", strength_training: "strength", lap_swimming: "swim", road_biking: "bike", indoor_cycling: "bike" };
async function loop(env, url, sport, from, id) { // one entry of the loop library
  const lib = await env.ASSETS.fetch(new Request(new URL(`/routes-${sport}${from === "home" ? "" : "-" + from}.json`, url))); return lib.ok && /json/.test(lib.headers.get("content-type") || "") ? (await lib.json()).routes.find(x => x.id === id) : null;
}
async function garminMove(env, fromDate, toDate, family, n) {
  const ctx = { t: await loadTokens(env), calls: 0 };
  const q = await garmin(env, ctx, "/graphql-gateway/graphql", null, { method: "POST", json: { query: `query{workoutScheduleSummariesScalar(startDate:"${fromDate}", endDate:"${fromDate}")}` } });
  const all = (q?.data?.workoutScheduleSummariesScalar || [])
    .filter(x => x.scheduleDate === fromDate && /^AEC\b/.test(x.workoutName || "") && (GARMIN_SPORT[x.workoutType] || SPORT(x.workoutType)) === family && x.associatedActivityId == null)
    .sort((a, b) => a.scheduledWorkoutId - b.scheduledWorkoutId);
  const hit = all[Math.min(n, all.length - 1)];
  if (!hit) return { ok: false, msg: "Not on the Garmin calendar for that day, so only the dashboard changed." };
  const cur = await garmin(env, ctx, `/workout-service/schedule/${hit.scheduledWorkoutId}`);
  if (!cur) return { ok: false, msg: "Garmin did not return the calendar entry." };
  const w = cur.workout || {};
  await garmin(env, ctx, `/workout-service/schedule/${hit.scheduledWorkoutId}`, null, { method: "PUT", json: { ...cur, calendarDate: toDate, workout: w.workoutId ? { workoutId: w.workoutId } : null } });
  return { ok: true, msg: `Moved "${hit.workoutName}" on Garmin too: sync your watch.` };
}

function lapRow(l) {
  return {
    d: pick(l, "distance", "distance_meters"), t: pick(l, "duration", "duration_seconds"), mt: pick(l, "movingDuration", "moving_duration_seconds"),
    hr: pick(l, "averageHR", "avg_hr_bpm"), mhr: pick(l, "maxHR", "max_hr_bpm"), p: pick(l, "averagePower", "avg_power_watts"),
    np: pick(l, "normalizedPower", "normPower"), v: pick(l, "averageSpeed", "avg_speed_mps"), c: pick(l, "averageRunCadence", "averageBikeCadence", "avg_cadence"),
    sw: pick(l, "averageSwolf"), st: pick(l, "totalNumberOfStrokes"), it: pick(l, "intensityType", "intensity_type"),
    eg: pick(l, "elevationGain", "elevation_gain_meters"), el: pick(l, "elevationLoss", "elevation_loss_meters"),
  };
}

async function syncGarmin(env, { force = false } = {}) {
  const backoff = Number((await kvGet(env, "backoff_until")) || 0);
  if (!force && backoff > Date.now()) return { skipped: "backoff" };
  const ctx = { t: await loadTokens(env), calls: 0 };
  const today = localDate();
  const backfilled = await kvGet(env, "backfilled");
  const from = backfilled ? addDays(today, -3) : BACKFILL_FROM;
  let start = 0, seen = 0, added = 0;
  try {
    for (;;) {
      const list = await garmin(env, ctx, "/activitylist-service/activities/search/activities", { startDate: from, endDate: addDays(today, 1), start: String(start), limit: "50" });
      const acts = Array.isArray(list) ? list : (list?.activityList || []);
      for (const a of acts) {
        seen++;
        const st = String(pick(a, "startTimeLocal") || "");
        const typeKey = a.activityType?.typeKey || "";
        const res = await env.DB.prepare(`INSERT INTO activities (id,date,start_local,sport,type_key,name,duration_s,moving_s,distance_m,avg_hr,max_hr,avg_power,norm_power,avg_speed,elev_gain,elev_loss,calories,training_load,aerobic_te,anaerobic_te,pool_length,avg_cadence,updated_at)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
          ON CONFLICT(id) DO UPDATE SET date=excluded.date,start_local=excluded.start_local,sport=excluded.sport,type_key=excluded.type_key,name=excluded.name,duration_s=excluded.duration_s,moving_s=excluded.moving_s,distance_m=excluded.distance_m,avg_hr=excluded.avg_hr,max_hr=excluded.max_hr,avg_power=excluded.avg_power,norm_power=excluded.norm_power,avg_speed=excluded.avg_speed,elev_gain=excluded.elev_gain,elev_loss=excluded.elev_loss,calories=excluded.calories,training_load=excluded.training_load,aerobic_te=excluded.aerobic_te,anaerobic_te=excluded.anaerobic_te,pool_length=excluded.pool_length,avg_cadence=excluded.avg_cadence,updated_at=excluded.updated_at`)
          .bind(a.activityId, st.slice(0, 10), st, SPORT(typeKey), typeKey, a.activityName || "", pick(a, "duration"), pick(a, "movingDuration"), pick(a, "distance"),
            pick(a, "averageHR"), pick(a, "maxHR"), pick(a, "avgPower"), pick(a, "normPower"), pick(a, "averageSpeed"), pick(a, "elevationGain"), pick(a, "elevationLoss"), pick(a, "calories"),
            pick(a, "activityTrainingLoad"), pick(a, "aerobicTrainingEffect"), pick(a, "anaerobicTrainingEffect"), pick(a, "poolLength"),
            pick(a, "averageRunningCadenceInStepsPerMinute", "averageBikingCadenceInRevPerMinute", "averageSwimCadenceInStrokesPerMinute"), nowIso()).run();
        if (res.meta?.changes) added++;
      }
      if (acts.length < 50 || start > 1000) break;
      start += 50;
    }
    // laps for activities that don't have them yet (newest first, a few per run: Workers free plan = 50 subrequests)
    const todo = await env.DB.prepare("SELECT id FROM activities WHERE laps_fetched=0 ORDER BY start_local DESC LIMIT 8").all();
    let laps = 0;
    for (const { id } of todo.results || []) {
      const s = await garmin(env, ctx, `/activity-service/activity/${id}/splits`);
      const rows = (s?.lapDTOs || s?.laps || []).map(lapRow);
      await env.DB.prepare("UPDATE activities SET laps=?, laps_fetched=1 WHERE id=?").bind(JSON.stringify(rows), id).run();
      laps++;
    }
    if (!backfilled) await kvSet(env, "backfilled", today);
    let health = null;
    try { health = await syncHealth(env, ctx, { force }); } catch (e) { health = { error: e.message }; }
    await kvSet(env, "last_sync", nowIso());
    await kvSet(env, "last_error", "");
    return { ok: true, seen, upserts: added, laps, health, calls: ctx.calls };
  } catch (e) {
    await kvSet(env, "last_error", `${nowIso()} ${e.message}`);
    throw e;
  }
}


// ---------------------------------------------------------------- daily health (HRV, RHR, sleep, stress, body battery, readiness, VO2max, weight)
const HEALTH_FROM = "2026-09-01";
async function syncHealth(env, ctx, { force = false } = {}) {
  const last = Number((await kvGet(env, "health_last")) || 0);
  const oldest = (await kvGet(env, "health_oldest_2")) || null; // backfill walks backwards from today. _2: once more over all days since health_more exists
  const backfillDone = oldest && oldest <= HEALTH_FROM;
  if (!force && backfillDone && Date.now() - last < 55 * 60e3) return { skipped: "fresh" };
  const who = await displayName(env, ctx);
  // one call at a time (token refresh must never race); a missing day is fine, a rate limit stops the run
  const g = (path, params) => garmin(env, ctx, path, params).catch(e => { if (/429|refresh/.test(e.message)) throw e; return null; });
  const today = localDate();
  const dates = [today, addDays(today, -1)];
  if (!backfillDone) { let d = oldest ? addDays(oldest, -1) : addDays(today, -2); for (let i = 0; i < 4 && d >= HEALTH_FROM; i++, d = addDays(d, -1)) dates.push(d); }
  for (const d of dates) {
    const sum = await g(`/usersummary-service/usersummary/daily/${who}`, { calendarDate: d });
    const hrv = await g(`/hrv-service/hrv/${d}`);
    const sl = await g(`/wellness-service/wellness/dailySleepData/${who}`, { date: d, nonSleepBufferMinutes: "60" });
    const rd = await g(`/metrics-service/metrics/trainingreadiness/${d}`);
    const h = hrv?.hrvSummary || {}, dto = sl?.dailySleepDTO || {};
    const rds = Array.isArray(rd) ? rd.filter(x => x && x.score != null) : [];
    const morning = rds.length ? rds.reduce((a, b) => String(a.timestamp || a.timestampLocal || "") < String(b.timestamp || b.timestampLocal || "") ? a : b) : null;
    await env.DB.prepare(`INSERT INTO health (date,rhr,stress,bb_hi,bb_lo,steps,sleep_s,sleep_deep,sleep_rem,sleep_score,hrv,hrv_weekly,hrv_lo,hrv_hi,hrv_status,readiness,updated_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(date) DO UPDATE SET rhr=excluded.rhr,stress=excluded.stress,bb_hi=excluded.bb_hi,bb_lo=excluded.bb_lo,steps=excluded.steps,sleep_s=excluded.sleep_s,sleep_deep=excluded.sleep_deep,sleep_rem=excluded.sleep_rem,sleep_score=excluded.sleep_score,hrv=excluded.hrv,hrv_weekly=excluded.hrv_weekly,hrv_lo=excluded.hrv_lo,hrv_hi=excluded.hrv_hi,hrv_status=excluded.hrv_status,readiness=excluded.readiness,updated_at=excluded.updated_at`)
      .bind(d, pick(sum, "restingHeartRate"), pick(sum, "averageStressLevel") > 0 ? sum.averageStressLevel : null, pick(sum, "bodyBatteryHighestValue"), pick(sum, "bodyBatteryLowestValue"), pick(sum, "totalSteps"),
        pick(dto, "sleepTimeSeconds"), pick(dto, "deepSleepSeconds"), pick(dto, "remSleepSeconds"), dto.sleepScores?.overall?.value ?? null,
        pick(h, "lastNightAvg"), pick(h, "weeklyAvg"), h.baseline?.balancedLow ?? null, h.baseline?.balancedUpper ?? null, pick(h, "status"), morning ? morning.score : null, nowIso()).run();
    await env.DB.prepare("INSERT INTO health_more(date,body,updated_at) VALUES(?,?,?) ON CONFLICT(date) DO UPDATE SET body=excluded.body, updated_at=excluded.updated_at").bind(d, JSON.stringify(dayMore({ sum, sleep: sl, readiness: morning })), nowIso()).run();
  }
  // VO2max (run + bike) and weight come as ranges: one call each
  const from = addDays(today, -120);
  const mm = await g(`/metrics-service/metrics/maxmet/daily/${from}/${today}`);
  for (const x of Array.isArray(mm) ? mm : []) {
    const d = x.generic?.calendarDate || x.cycling?.calendarDate; if (!d) continue;
    await env.DB.prepare("INSERT INTO health (date,vo2_run,vo2_bike,updated_at) VALUES (?,?,?,?) ON CONFLICT(date) DO UPDATE SET vo2_run=COALESCE(excluded.vo2_run,vo2_run),vo2_bike=COALESCE(excluded.vo2_bike,vo2_bike)")
      .bind(d, x.generic?.vo2MaxPreciseValue ?? x.generic?.vo2MaxValue ?? null, x.cycling?.vo2MaxPreciseValue ?? x.cycling?.vo2MaxValue ?? null, nowIso()).run();
  }
  const wt = await g("/weight-service/weight/dateRange", { startDate: from, endDate: today });
  for (const x of wt?.dailyWeightSummaries || []) {
    const kg = x.latestWeight?.weight ?? x.allWeightMetrics?.[0]?.weight; if (!x.summaryDate || !kg) continue;
    await env.DB.prepare("INSERT INTO health (date,weight,updated_at) VALUES (?,?,?) ON CONFLICT(date) DO UPDATE SET weight=excluded.weight").bind(x.summaryDate, Math.round(kg / 10) / 100, nowIso()).run();
  }
  const newOldest = dates[dates.length - 1];
  if (!oldest || newOldest < oldest) await kvSet(env, "health_oldest_2", newOldest);
  await kvSet(env, "health_last", String(Date.now()));
  return { days: dates.length };
}

// ---------------------------------------------------------------- API
async function api(req, env, url) {
  const p = url.pathname, m = req.method;
  const owner = await isOwner(req, env);

  if (p === "/api/state" && m === "GET") {
    const from = isDate(url.searchParams.get("from")) ? url.searchParams.get("from") : "2000-01-01";
    const to = isDate(url.searchParams.get("to")) ? url.searchParams.get("to") : "2100-01-01";
    const acts = await env.DB.prepare("SELECT id,date,start_local,sport,type_key,name,duration_s,moving_s,distance_m,avg_hr,max_hr,avg_power,norm_power,avg_speed,elev_gain,elev_loss,calories,training_load,aerobic_te,anaerobic_te,pool_length,avg_cadence FROM activities WHERE date BETWEEN ? AND ? ORDER BY start_local").bind(from, to).all();
    const matches = await env.DB.prepare("SELECT activity_id, session_key FROM matches").all();
    const moves = await env.DB.prepare("SELECT session_key, to_date FROM moves").all();
    const crs = await env.DB.prepare("SELECT id, route_id, name, state, note FROM courses WHERE id IN (SELECT MAX(id) FROM courses GROUP BY route_id)").all().catch(() => ({ results: [] }));
    const rts = await env.DB.prepare("SELECT session_key, route FROM routes").all().catch(() => ({ results: [] }));
    const out = {
      owner, activities: acts.results, matches: Object.fromEntries((matches.results || []).map(r => [r.activity_id, r.session_key])),
      moves: Object.fromEntries((moves.results || []).map(r => [r.session_key, r.to_date])),
      courses: Object.fromEntries((crs.results || []).map(({ route_id, ...c }) => [route_id, c])),
      routes: Object.fromEntries((rts.results || []).map(r => [r.session_key, JSON.parse(r.route)])),
      last_sync: await kvGet(env, "last_sync"), sync_error: (await kvGet(env, "last_error")) || null,
    };
    if (owner) {
      const c = await env.DB.prepare("SELECT target,text,rpe,pain,updated_at FROM comments").all();
      out.comments = Object.fromEntries((c.results || []).map(r => [r.target, r]));
    }
    return json(out);
  }
  let mm;
  if ((mm = p.match(/^\/api\/activity\/(\d+)$/)) && m === "GET") {
    const a = await env.DB.prepare("SELECT * FROM activities WHERE id=?").bind(Number(mm[1])).first();
    if (!a) return json({ error: "not found" }, 404);
    a.laps = a.laps ? JSON.parse(a.laps) : null;
    if (owner) a.comment = await env.DB.prepare("SELECT text,rpe,pain,updated_at FROM comments WHERE target=?").bind("act:" + a.id).first();
    return json(a);
  }
  if (p === "/api/health" && m === "GET") {
    const days = Math.min(400, Math.max(7, Number(url.searchParams.get("days")) || 120));
    const r = await env.DB.prepare("SELECT * FROM health WHERE date>=? ORDER BY date").bind(addDays(localDate(), -days)).all();
    return json({ days: (r.results || []).map(({ updated_at, ...x }) => x) });
  }
  if (p === "/api/login" && m === "POST") {
    if (cloud(env)) return json({ error: "Open the page again to sign in" }, 401);
    const ip = req.headers.get("cf-connecting-ip") || "?";
    const since = Date.now() - 15 * 60e3;
    const fails = await env.DB.prepare("SELECT COUNT(*) n FROM login_fail WHERE ip=? AND at>?").bind(ip, since).first();
    const allFails = await env.DB.prepare("SELECT COUNT(*) n FROM login_fail WHERE at>?").bind(Date.now() - 60 * 60e3).first();
    if ((fails?.n || 0) >= 5 || (allFails?.n || 0) >= 30) return json({ error: "Too many attempts. Try again in 15 minutes." }, 429);
    const { pin } = await body(req);
    if (!env.OWNER_PIN || !pin || !safeEqual(String(pin), env.OWNER_PIN)) {
      await env.DB.prepare("INSERT INTO login_fail(ip,at) VALUES(?,?)").bind(ip, Date.now()).run();
      return json({ error: "Wrong PIN" }, 401);
    }
    const exp = Math.floor(Date.now() / 1000) + 180 * 86400;
    const v = exp + "." + (await hmac(env.SESSION_SECRET, "owner:" + exp));
    return json({ ok: true }, 200, { "set-cookie": `coach_s=${v}; Path=/; Max-Age=${180 * 86400}; HttpOnly; Secure; SameSite=Lax` });
  }
  if (p === "/api/logout" && m === "POST") return json({ ok: true }, 200, { "set-cookie": "coach_s=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax" });

  // ---- owner / admin only below
  const admin = isAdmin(req, env);
  if (!owner && !admin) return json({ error: "Sign in first" }, 401);
  if (p === "/api/chat" || p.startsWith("/api/chat/") || p.startsWith("/api/coach/")) return chat(req, env, url, { owner, admin, json, body });

  if (p === "/api/sync" && m === "POST") {
    const last = Number((await kvGet(env, "manual_sync_at")) || 0);
    if (Date.now() - last < 45e3) return json({ error: "Synced less than a minute ago" }, 429);
    await kvSet(env, "manual_sync_at", String(Date.now()));
    try { return json(await syncGarmin(env, { force: true })); } catch (e) { return json({ error: e.message }, 502); }
  }
  if (p === "/api/comment" && m === "PUT") {
    const { target, text = "", rpe = null, pain = null } = await body(req);
    if (!/^(act:\d+|plan:\d{4}-\d\d-\d\d:[a-z]+:\d+)$/.test(target || "")) return json({ error: "bad target" }, 400);
    const num = (v, lo, hi) => (v === null || v === "" || v === undefined) ? null : Math.max(lo, Math.min(hi, Math.round(Number(v)))) ;
    const t = String(text).slice(0, 4000);
    if (!t.trim() && num(rpe, 1, 10) === null && num(pain, 0, 10) === null) {
      await env.DB.prepare("DELETE FROM comments WHERE target=?").bind(target).run();
      return json({ ok: true, deleted: true });
    }
    await env.DB.prepare("INSERT INTO comments(target,text,rpe,pain,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(target) DO UPDATE SET text=excluded.text,rpe=excluded.rpe,pain=excluded.pain,updated_at=excluded.updated_at")
      .bind(target, t, num(rpe, 1, 10), num(pain, 0, 10), nowIso()).run();
    return json({ ok: true });
  }
  if (p === "/api/match" && m === "PUT") {
    const { activity_id, session_key, reset } = await body(req);
    if (!Number.isFinite(Number(activity_id))) return json({ error: "bad activity" }, 400);
    if (reset) await env.DB.prepare("DELETE FROM matches WHERE activity_id=?").bind(Number(activity_id)).run();
    else {
      if (session_key !== null && !/^\d{4}-\d\d-\d\d:[a-z]+:\d+$/.test(session_key || "")) return json({ error: "bad session" }, 400);
      await env.DB.prepare("INSERT INTO matches(activity_id,session_key,updated_at) VALUES(?,?,?) ON CONFLICT(activity_id) DO UPDATE SET session_key=excluded.session_key,updated_at=excluded.updated_at")
        .bind(Number(activity_id), session_key, nowIso()).run();
    }
    return json({ ok: true });
  }
  if (p === "/api/move" && m === "PUT") {
    // Move a planned session to another day of the same Monday–Sunday week (to_date = its own day undoes the move).
    const { session_key, to_date } = await body(req);
    const k = /^(\d{4}-\d\d-\d\d):([a-z]+):(\d+)$/.exec(session_key || "");
    if (!k || !isDate(to_date)) return json({ error: "bad move" }, 400);
    const orig = k[1], mon = addDays(orig, -((new Date(orig + "T12:00:00Z").getUTCDay() + 6) % 7));
    if (to_date < mon || to_date > addDays(mon, 6)) return json({ error: "You can only move a session within its own week" }, 400);
    const prev = await env.DB.prepare("SELECT to_date FROM moves WHERE session_key=?").bind(session_key).first();
    const from = prev?.to_date || orig;
    if (from === to_date) return json({ ok: true, garmin: null });
    let g;
    try { const w = cloud(env) && JSON.parse((await readDoc(env, "ids")) || "{}")[session_key]; g = w ? await moveTo(await client(env), w.id, [from], to_date) ? { ok: true, msg: `Moved "${w.name}" on Garmin too: sync your watch.` } : { ok: false, msg: "Not on the Garmin calendar for that day, so only the dashboard changed." } : cloud(env) ? { ok: false, msg: "This session is not on Garmin, so only the dashboard changed." } : await garminMove(env, from, to_date, k[2], Number(k[3])); } catch (e) { g = { ok: false, msg: "Couldn't reach Garmin (" + e.message + "): move it in the Garmin app." }; }
    if (to_date === orig) await env.DB.prepare("DELETE FROM moves WHERE session_key=?").bind(session_key).run();
    else await env.DB.prepare("INSERT INTO moves(session_key,to_date,garmin,updated_at) VALUES(?,?,?,?) ON CONFLICT(session_key) DO UPDATE SET to_date=excluded.to_date,garmin=excluded.garmin,updated_at=excluded.updated_at")
      .bind(session_key, to_date, g.msg, nowIso()).run();
    return json({ ok: true, garmin: g });
  }
  if (p === "/api/route" && m === "PUT") {
    // The loop chosen for a planned (or suggested) run or ride; id null = no route. Kept whole: the library is made again now and then and gets other ids.
    const { key, sport, id, from = "home" } = await body(req);
    if (!/^(\d{4}-\d\d-\d\d:(run|bike|brick):\d+|sug:\d{4}-\d\d-\d\d:(run|bike))$/.test(key || "") || !["run", "bike"].includes(sport) || !/^[a-z]{2,20}$/.test(from)) return json({ error: "bad route" }, 400);
    if (id === null) { await env.DB.prepare("DELETE FROM routes WHERE session_key=?").bind(key).run(); return json({ ok: true }); }
    const r = await loop(env, url, sport, from, id);
    if (!r) return json({ error: "This loop is not in the list any more. Close the page and open it again." }, 404);
    await env.DB.prepare("INSERT INTO routes(session_key,route,updated_at) VALUES(?,?,?) ON CONFLICT(session_key) DO UPDATE SET route=excluded.route,updated_at=excluded.updated_at").bind(key, JSON.stringify(r), nowIso()).run();
    return json({ ok: true, route: r, garmin: { ok: false, msg: "It isn't on your device yet." } });
  }
  if (p === "/api/course" && m === "POST") {
    // Send a loop to the watch or the bike computer. The program on the PC does it; the page asks how it went. A loop saved with a workout is used as it was saved.
    const { key, sport, id, from = "home", name } = await body(req), n = String(name || "").replace(/[^\p{L}\p{N} .,'()-]/gu, "").trim().slice(0, 70);
    if (!["run", "bike"].includes(sport) || !/^[a-z]{2,20}$/.test(from) || !/^[a-z0-9]{4,20}$/.test(id || "") || !n) return json({ error: "bad route" }, 400);
    const own = key && await env.DB.prepare("SELECT route FROM routes WHERE session_key=?").bind(String(key)).first(), o = own && JSON.parse(own.route), r = o?.id === id && o.s === sport ? o : await loop(env, url, sport, from, id);
    if (!r) return json({ error: "This loop is not in the list any more. Close the page and open it again." }, 404);
    const busy = await env.DB.prepare("SELECT id, name, state, note FROM courses WHERE route_id=? AND name=? AND state IN ('queued','working')").bind(id, n).first(); if (busy) return json({ ok: true, course: busy });
    if ((await env.DB.prepare("SELECT COUNT(*) n FROM courses WHERE state='queued' OR created_at>?").bind(new Date(Date.now() - 36e5).toISOString()).first()).n >= 20) return json({ error: "That's a lot of routes in one hour. Try again a little later." }, 429);
    const c = await env.DB.prepare("INSERT INTO courses(route_id,sport,name,route,state,created_at,updated_at) VALUES(?,?,?,?,'queued',?,?) RETURNING id, name, state, note").bind(id, sport, n, JSON.stringify(r), nowIso(), nowIso()).first();
    return json({ ok: true, course: c });
  }
  if ((mm = p.match(/^\/api\/course\/(\d+)$/)) && m === "GET") {
    const c = await env.DB.prepare("SELECT id, name, state, note FROM courses WHERE id=?").bind(Number(mm[1])).first(), seen = await kvGet(env, "coach_seen");
    return c ? json({ course: c, online: !!seen && Date.now() - Date.parse(seen) < 75e3 }) : json({ error: "not found" }, 404);
  }
  if ((mm = p.match(/^\/api\/checkin\/(\d{4}-\d\d-\d\d)$/))) {
    if (m === "GET") { const r = await env.DB.prepare("SELECT body,updated_at FROM checkins WHERE week=?").bind(mm[1]).first(); const q = await kvGet(env, "questions:" + mm[1]); return json({ ...(r ? { ...JSON.parse(r.body), updated_at: r.updated_at } : {}), ...(q ? { _questions: JSON.parse(q) } : {}) }); }
    if (m === "PUT") {
      const b = await body(req); delete b._questions; const s = JSON.stringify(b).slice(0, 20000);
      await env.DB.prepare("INSERT INTO checkins(week,body,updated_at) VALUES(?,?,?) ON CONFLICT(week) DO UPDATE SET body=excluded.body,updated_at=excluded.updated_at").bind(mm[1], s, nowIso()).run();
      return json({ ok: true });
    }
  }
  if (p === "/api/reports" && m === "PUT") {
    if (!admin) return json({ error: "admin only" }, 403);
    const b = await req.json(); if (!Array.isArray(b) || !b.every(r => isDate(r.date) && typeof r.md === "string")) return json({ error: "bad reports" }, 400);
    await kvSet(env, "reports", JSON.stringify(b)); return json({ ok: true, reports: b.length });
  }
  if ((mm = p.match(/^\/api\/questions\/(\d{4}-\d\d-\d\d)$/)) && m === "PUT") {
    if (!admin) return json({ error: "admin only" }, 403);
    const b = await req.json(); if (!Array.isArray(b) || !b.every(q => /^[a-z0-9-]{3,40}$/.test(q.id || "") && q.text)) return json({ error: "bad questions" }, 400);
    await kvSet(env, "questions:" + mm[1], JSON.stringify(b)); return json({ ok: true, questions: b.length });
  }
  if (p === "/api/export" && m === "GET") {
    if (!admin) return json({ error: "admin only" }, 403);
    const since = isDate(url.searchParams.get("since")) ? url.searchParams.get("since") : addDays(localDate(), -14);
    const acts = await env.DB.prepare("SELECT * FROM activities WHERE date>=? ORDER BY start_local").bind(since).all();
    const ids = new Set((acts.results || []).map(a => "act:" + a.id));
    const call = await env.DB.prepare("SELECT * FROM comments").all();
    const c = { results: (call.results || []).filter(r => ids.has(r.target) || (r.target.startsWith("plan:") && r.target.slice(5, 15) >= since) || r.updated_at >= since) };
    const ma = await env.DB.prepare("SELECT * FROM matches").all();
    const mv = await env.DB.prepare("SELECT * FROM moves").all();
    const ch = await env.DB.prepare("SELECT * FROM checkins WHERE week>=?").bind(addDays(since, -7)).all();
    return json({
      since, generated: nowIso(), last_sync: await kvGet(env, "last_sync"), sync_error: await kvGet(env, "last_error"),
      activities: (acts.results || []).map(a => ({ ...a, laps: a.laps ? JSON.parse(a.laps) : null })),
      health: (await env.DB.prepare("SELECT * FROM health WHERE date>=? ORDER BY date").bind(addDays(since, -28)).all()).results,
      comments: c.results, matches: ma.results, moves: mv.results, checkins: (ch.results || []).map(r => ({ week: r.week, ...JSON.parse(r.body), updated_at: r.updated_at })),
    });
  }
  return json({ error: "not found" }, 404);
}

const PIN_PAGE = `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Coach</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1622;color:#fff;font:18px/1.5 system-ui,sans-serif}form{display:grid;gap:14px;width:min(300px,86vw)}h1{font-size:30px;margin:0}input,button{font:inherit;padding:12px 14px;border-radius:12px;border:0}button{background:#ffce6b;color:#0b1622;font-weight:700;cursor:pointer}p{margin:0;min-height:1.5em}</style>
<form><h1>Your coach</h1><label for="p">PIN</label><input id="p" type="password" inputmode="numeric" autocomplete="current-password" required autofocus><button>Open</button><p role="alert"></p></form>
<script>document.querySelector("form").onsubmit=async e=>{e.preventDefault();const r=await fetch("/api/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({pin:document.getElementById("p").value})});if(r.ok)location.reload();else document.querySelector("p").textContent=(await r.json().catch(()=>({}))).error||"That did not work"}</script></html>`;

// The coach in the cloud: behind the login of Cloudflare, with the plan in the database and the connector for Claude.
let drills = null;
const swimDrills = async (env, url) => drills ??= await (await env.ASSETS.fetch(new Request(new URL("/coach/swim_drills.json", url)))).json(), value = t => JSON.parse(t.slice(t.indexOf("=") + 1, t.lastIndexOf(";")));
/** what the shared homepage is made of (share.js leaves out what is private). The request has no login, so /api gives only what everybody may see */
function forShare(env, url) {
  let T; const load = () => T ??= loadState(env), ask = async p => (await api(new Request(new URL(p, url.origin)), env, new URL(p, url.origin))).json();
  return { today: localDate, season: async () => value(seasonJs(await load())), pmc: async () => value(pmcJs(await load(), localDate())), data: async () => value(dataJs(await load(), await swimDrills(env, url), localNow(TZ))), state: () => ask("/api/state"), health: () => ask("/api/health?days=60") };
}
async function inCloud(req, env, url) {
  if (url.pathname.startsWith("/s/")) { try { await settings(env); return await shared(req, env, url, forShare(env, url)); } catch (e) { console.error("share", e.stack); return new Response("Something went wrong. Try again in a minute.", { status: 500 }); } }
  const code = await who(req, env), p = url.pathname; if (code !== 200) return p === "/mcp" || p.startsWith("/api/") ? json({ error: code === 403 ? "This coach belongs to somebody else" : "Sign in first" }, code) : new Response(code === 403 ? "This coach belongs to somebody else." : "Sign in first.", { status: code, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  if (foreign(req, url)) return json({ error: "Not from here" }, 403);
  const script = t => new Response(t, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-store" } });
  try {
    if (p === "/mcp") return await mcp(req, env);
    await settings(env);
    if (p === "/api/share") return await shareSettings(req, env, url);
    if (p.startsWith("/api/")) return p === "/api/move" && req.method === "PUT" ? await whilePlanIsQuiet(env, () => api(req, env, url)) : await api(req, env, url);
    if (p === "/" || p === "/index.html") { if (ready(await loadState(env, [])).length) return new Response(SETUP_PAGE, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } }); return env.ASSETS.fetch(req); }
    if (p === "/reports.js") return script(`window.REPORTS = ${((await kvGet(env, "reports")) || "[]").replace(/</g, "\\u003c")};\n`);
    if (p === "/data.js") { const own = await kvGet(env, "view"); return script(dataJs(await loadState(env, []), await swimDrills(env, url), localNow(TZ)) + (own ? `window.COACH_DATA.view = ${JSON.stringify(JSON.parse(own)).replace(/</g, "\\u003c")};\n` : "")); }
    if (p === "/pmc.js") return script(pmcJs(await loadState(env, []), localDate()));
    if (p === "/season.js") return script(seasonJs(await loadState(env)));
    return env.ASSETS.fetch(req);
  } catch (e) { console.error(p, e.stack); return p === "/mcp" || p.startsWith("/api/") ? json({ error: e.message }, 500) : new Response("Something went wrong. Try again in a minute.", { status: 500 }); }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (cloud(env)) return inCloud(req, env, url);
    await settings(env);
    // PRIVATE = "1" (the default): nothing at all is shown without the PIN. With "0" everybody who has the link can look, except at notes, reports, check-ins and the chat.
    if (env.PRIVATE !== "0" && url.pathname !== "/api/login" && !isAdmin(req, env) && !(await isOwner(req, env))) {
      return url.pathname.startsWith("/api/") ? json({ error: "sign in first" }, 401) : new Response(PIN_PAGE, { status: 401, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
    }
    if (url.pathname.startsWith("/api/")) {
      try { return await api(req, env, url); } catch (e) { return json({ error: e.message }, 500); }
    }
    if (url.pathname === "/reports.js") { // private: null tells the page to ask for the PIN
      const own = await isOwner(req, env), r = own ? (await kvGet(env, "reports")) || "[]" : "null";
      return new Response(`window.REPORTS = ${r};\n`, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-store" } });
    }
    return env.ASSETS.fetch(req);
  },
  async scheduled(event, env, ctx) {
    await settings(env);
    const h = localHour();
    if (h >= 0 && h < 5) return; // quiet hours: nobody trains at 3am
    ctx.waitUntil(syncGarmin(env).catch(() => {}).then(() => cloud(env) && tidy(env)).catch(() => {}));
  },
};
