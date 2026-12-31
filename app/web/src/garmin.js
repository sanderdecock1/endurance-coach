// Garmin Connect: the login (tokens in D1, refreshed by one request at a time) and the workouts of the coach on the calendar.
import { kvGet, kvSet, nowIso, withLock, all } from "./docs.js";
const DI_TOKEN_URL = "https://diauth.garmin.com/di-oauth2-service/oauth/token";
const API = "https://connectapi.garmin.com";
const GARMIN_HEADERS = {
  "User-Agent": "GCM-Android-5.23",
  "X-Garmin-User-Agent": "com.garmin.android.apps.connectmobile/5.23; ; Google/sdk_gphone64_arm64/google; Android/33; Dalvik/2.1.0",
  "X-Garmin-Paired-App-Version": "10861",
  "X-Garmin-Client-Platform": "Android",
  "X-App-Ver": "10861",
  Accept: "application/json",
};

export const SPORT = k => {
  k = (k || "").toLowerCase();
  if (k.includes("swim")) return "swim";
  if (/cycl|bik|ride|spin/.test(k)) return "bike";
  if (/run|treadmill/.test(k)) return "run";
  if (k.includes("strength") || k.includes("fitness_equipment") || k.includes("hiit")) return "strength";
  return "other";
};

function jwtExp(token) {
  try { const p = token.split(".")[1]; return JSON.parse(atob(p.replace(/-/g, "+").replace(/_/g, "/"))).exp || 0; } catch { return 0; }
}
/** the tokens in the database, unless the owner signed in again since: then the new sign-in (a secret of the Worker) wins once */
export async function loadTokens(env) {
  const kept = await kvGet(env, "garmin_tokens"), seed = env.GARMIN_TOKENS_SEED; if (!kept && !seed) throw new Error("Garmin is not signed in yet (see docs/cloud.md)");
  if (!seed) return JSON.parse(kept);
  const mark = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(seed)))].map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 32), known = await kvGet(env, "garmin_seed");
  if (known === mark && kept) return JSON.parse(kept);
  const old = kept && !known; if (!old) { await kvSet(env, "garmin_tokens", seed); await kvSet(env, "backoff_until", "0"); }   // a site from before this rule: its tokens are newer than the seed
  await kvSet(env, "garmin_seed", mark); return JSON.parse(old ? kept : seed);   // the mark last: cut off halfway, it just does it again
}
/** one refresh at a time: Garmin gives a new refresh token each time, so two at once would throw the login away. Who waits takes the tokens the other one got */
async function refreshTokens(env, t) {
  return withLock(env, "garmin_token", 60, async () => {
    const now = await loadTokens(env); if (now.di_token !== t.di_token && jwtExp(now.di_token) - Date.now() / 1000 > 300) return now;
    const r = await fetch(DI_TOKEN_URL, {
      method: "POST",
      headers: { ...GARMIN_HEADERS, Authorization: "Basic " + btoa(now.di_client_id + ":"), "Content-Type": "application/x-www-form-urlencoded", "Cache-Control": "no-cache" },
      body: new URLSearchParams({ grant_type: "refresh_token", client_id: now.di_client_id, refresh_token: now.di_refresh_token }),
    });
    if (!r.ok) throw new Error(`Garmin token refresh failed: ${r.status}`);
    const d = await r.json();
    const next = { di_token: d.access_token, di_refresh_token: d.refresh_token || now.di_refresh_token, di_client_id: now.di_client_id };
    await kvSet(env, "garmin_tokens", JSON.stringify(next));
    return next;
  }, { wait: 30, busy: "Garmin is busy with another request. Try again in a minute." });
}
export async function garmin(env, ctx, path, params, { method = "GET", json: payload } = {}) {
  if (jwtExp(ctx.t.di_token) - Date.now() / 1000 < 300) ctx.t = await refreshTokens(env, ctx.t);
  const url = API + path + (params ? "?" + new URLSearchParams(params) : "");
  const opts = () => ({ method, headers: { ...GARMIN_HEADERS, Authorization: "Bearer " + ctx.t.di_token, ...(payload !== undefined ? { "Content-Type": "application/json" } : {}) }, body: payload !== undefined ? JSON.stringify(payload) : undefined });
  let r = await fetch(url, opts());
  if (r.status === 401) { ctx.t = await refreshTokens(env, ctx.t); r = await fetch(url, opts()); }
  ctx.calls++;
  if (r.status === 429) { await kvSet(env, "backoff_until", String(Date.now() + 30 * 60e3)); throw new Error("Garmin rate limit (429): pausing sync 30 min"); }
  if (r.status === 204) return null;
  if (!r.ok) throw new Error(`Garmin ${path}: ${r.status}`);
  const txt = await r.text();
  return txt ? JSON.parse(txt) : null;
}

/** the name that some addresses of Garmin need */
export async function displayName(env, ctx) {
  let who = await kvGet(env, "display_name");
  if (!who) { who = (await garmin(env, ctx, "/userprofile-service/socialProfile"))?.displayName; if (!who) throw new Error("no Garmin display name"); await kvSet(env, "display_name", who); }
  return who;
}

// ---------------------------------------------------------------- workouts
const CALLS = 44;   // a request may ask 50 things of others for free. What is left over is cleaned up at the next sync
/** g.calls counts what was asked of Garmin */
export async function client(env) {
  const ctx = { t: await loadTokens(env), calls: 0 }, call = (method, path, json) => garmin(env, ctx, path, null, { method, json });
  return {
    get calls() { return ctx.calls; }, room: n => ctx.calls + n <= CALLS,
    upload: body => call("POST", "/workout-service/workout", body), workout: id => call("GET", `/workout-service/workout/${id}`), remove: id => call("DELETE", `/workout-service/workout/${id}`),
    schedule: (id, date) => call("POST", `/workout-service/schedule/${id}`, { date }), unschedule: sid => call("DELETE", `/workout-service/schedule/${sid}`),
    ftp: async () => Number((await call("GET", "/biometric-service/biometric/latestFunctionalThresholdPower/CYCLING"))?.functionalThresholdPower) || null,
    /** {workout id: [{sid, date, title}]} for the months of these days */
    calendar: async dates => {
      const out = {}, seen = new Set();
      for (const ym of [...new Set(dates.map(d => d.slice(0, 7)))].sort()) for (const x of (await call("GET", `/calendar-service/year/${Number(ym.slice(0, 4))}/month/${Number(ym.slice(5)) - 1}`))?.calendarItems || [])   // months count from 0 here
        if (x.itemType === "workout" && x.workoutId && !seen.has(x.id)) { seen.add(x.id); (out[x.workoutId] ??= []).push({ sid: x.id, date: x.date, title: x.title }); }
      return out;
    },
  };
}
const setState = (env, state, ids) => env.DB.prepare(`UPDATE workouts SET state=?, updated_at=? WHERE id IN (${ids.map(() => "?")})`).bind(state, nowIso(), ...ids);
export const states = (env, state, ids) => ids.length ? [setState(env, state, ids)] : [];
/** put workouts on the watch. All of them or none: list = [{key, day, body}] -> {key: {id, name, day}}. They count as "new" until the plan is saved */
export async function put(env, g, list) {
  const ids = {};
  try {
    for (const { key, day, body } of list) {
      const w = await g.upload(body); if (!w?.workoutId) throw new Error("Garmin did not give the workout a number");
      ids[key] = { id: w.workoutId, name: w.workoutName || body.workoutName, day };
      await env.DB.prepare("INSERT INTO workouts(id,key,day,name,body,state,updated_at) VALUES(?,?,?,?,?,'new',?)").bind(w.workoutId, key, day, ids[key].name, JSON.stringify(body), nowIso()).run();
    }
    for (const x of Object.values(ids)) await g.schedule(x.id, x.day);
    const cal = list.length ? await g.calendar(list.map(x => x.day)) : {}, gone = Object.values(ids).filter(x => !cal[x.id]);
    if (gone.length) throw new Error("not on the calendar after scheduling: " + gone.map(x => x.name).join(", "));
    return ids;
  } catch (e) { await drop(env, g, Object.values(ids).map(x => x.id)).catch(() => {}); throw e; }
}
/** take workouts of the coach away. Never one that is not (or no longer) named AEC. -> the names that are still there */
export async function drop(env, g, ids) {
  if (!ids.length) return [];
  const rows = await all(env.DB.prepare(`SELECT id, day, name FROM workouts WHERE id IN (${ids.map(() => "?")})`).bind(...ids)), left = [], days = rows.map(r => r.day); let cal;
  try { cal = await g.calendar(days.flatMap(d => [-6, 6].map(n => { const x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }))); } catch { return rows.map(r => r.name); }   // it may have moved within its week
  for (const r of rows) {
    const at = cal[r.id] || []; if (!g.room(at.length + 2)) { left.push(r.name); continue; }
    try {
      const name = at[0]?.title ?? (await g.workout(r.id))?.workoutName ?? "";
      if (!name.startsWith("AEC")) { await setState(env, "kept", [r.id]).run(); left.push(r.name); continue; }
      for (const x of at) await g.unschedule(x.sid);
      await g.remove(r.id); await setState(env, "gone", [r.id]).run();
    } catch (e) { if (/: 404$/.test(e.message)) await setState(env, "gone", [r.id]).run(); else left.push(r.name); }
  }
  return left;
}
/** what a run that was cut off left behind. Only call this when no change is busy (the plan lock) */
export async function sweep(env, g = null) {
  const rows = await all(env.DB.prepare("SELECT id FROM workouts WHERE state IN ('new','old') ORDER BY updated_at LIMIT 10"));
  return rows.length ? drop(env, g || await client(env), rows.map(r => r.id)) : [];
}
/** another day for a workout that is on the calendar */
export async function moveTo(g, id, days, to) {
  const at = (await g.calendar([...days, to]))[id] || []; if (at.length === 1 && at[0].date === to) return true;
  if (!at.length) return false;
  if (!at.some(x => x.date === to)) await g.schedule(id, to);
  for (const x of at) if (x.date !== to) await g.unschedule(x.sid);
  return true;
}
