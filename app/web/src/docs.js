// The memory of the coach in D1: what the local setup keeps as files in ~/.training. Every change keeps the documents as they were, so it can be undone.
import { addTeam } from "./team.js";
export const TEXTS = ["profile", "injuries", "preferences", "race_calendar", "facilities", "nutrition"];
const JSONS = ["config", "plan", "ids", "season", "questions", "decisions", "team"];
const EMPTY = {   // the same start as templates/
  config: { name: null, coach_name: "Coach Puckie", tone: "Mentor", sex: null, birth_year: null, height_cm: null, weight_kg: null, protein_g: null, fat_g: null, nutrition_goal: "Maintain / performance", goal: null, races: [], place: null, pool: null },
  plan: { block: "Getting started", ftp: null, thresholds: { ftp: null, lthr: null, easy_hr: [null, null], threshold_pace: null, css: null }, days: [] },
  season: { start: null, race: { date: null, name: null, short: null, sub: "", text: "" }, course: {}, phases: [], sketch: {}, range: {}, checkpoints: [], race_estimate: null },
  ids: {}, questions: { asked: [] }, decisions: [],
};
export class Refused extends Error {}   // something the athlete or Claude can act on: the message is shown as it is
export const nowIso = () => new Date().toISOString();
export const all = async st => (await st.all()).results || [];
export async function kvGet(env, k) { const r = await env.DB.prepare("SELECT v FROM kv WHERE k=?").bind(k).first(); return r ? r.v : null; }
export async function kvSet(env, k, v) { await env.DB.prepare("INSERT INTO kv(k,v,updated_at) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v, updated_at=excluded.updated_at").bind(k, v, nowIso()).run(); }

const clocks = {};   // making a formatter costs more computing time than all the rest of a request, so it is kept
/** the athlete's own clock, "YYYY-MM-DDTHH:MM:SS" */
export function localNow(tz, d = new Date()) {
  const p = Object.fromEntries((clocks[tz] ??= new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })).formatToParts(d).map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`;
}
localNow("Europe/Brussels");   // the first one is the slowest, and here it counts as start-up time (docs/cloud.md: 10 ms for each request)
const sleep = ms => new Promise(r => setTimeout(r, ms));
/** one at a time. The lock ends by itself after `seconds`, so a run that was cut off cannot block for ever */
export async function withLock(env, name, seconds, fn, { wait = 0, busy = "Another change is being made right now. Try again in a minute." } = {}) {
  const k = "lock:" + name, end = Date.now() + wait * 1000; let until;
  for (;;) {
    const now = Date.now(); until = `${now + seconds * 1000}.${crypto.randomUUID()}`;
    const r = await env.DB.prepare("INSERT INTO kv(k,v,updated_at) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v, updated_at=excluded.updated_at WHERE CAST(kv.v AS INTEGER) < ?").bind(k, until, nowIso(), now).run();
    if (r.meta?.changes) break;
    if (Date.now() >= end) throw new Refused(busy);
    await sleep(400);
  }
  try { return await fn(); } finally { await env.DB.prepare("UPDATE kv SET v='0' WHERE k=? AND v=?").bind(k, until).run().catch(() => {}); }
}

/** the state that the rules work with. mondays: the weeks whose first plan (baseline) and suggestions are needed; null = all suggestions, for the dashboard */
export async function loadState(env, mondays = null) {
  const extra = mondays ? mondays.flatMap(m => ["baseline:" + m, "suggested:" + m]) : [], want = [...JSONS, ...extra];
  const [docs, loads, tz] = await env.DB.batch([
    env.DB.prepare(`SELECT path, body FROM docs WHERE path IN (${want.map(() => "?")})${mondays ? "" : " OR path LIKE 'suggested:%'"}`).bind(...want),
    env.DB.prepare("SELECT date, sport, load, method, activity_id, note FROM loads ORDER BY date, id"), env.DB.prepare("SELECT v FROM kv WHERE k='tz'")]);
  const T = { ...structuredClone(EMPTY), baseline: {}, suggested: {}, daily: loads.results || [] };
  for (const { path, body } of docs.results || []) { const [a, b] = path.split(":"); if (b) T[a][b] = JSON.parse(body); else T[a] = JSON.parse(body); }
  T.planned = planned(T.plan); return addTeam(T, localNow(tz.results?.[0]?.v || env.TZ || "Europe/Brussels"));
}
/** the load that is still to come, straight from the plan */
export const planned = plan => plan.days.flatMap(d => d.sessions.map(s => ({ date: d.date, sport: s.sport, load: s.load, method: "planned", activity_id: "", note: s.title })));
export async function readDoc(env, path) { const r = await env.DB.prepare("SELECT body FROM docs WHERE path=?").bind(path).first(); return r ? r.body : null; }

/** what the athlete did, answered and moved: the shape of /api/export, without the laps */
export async function facts(env, since, before) {
  const q = (s, ...b) => env.DB.prepare(s).bind(...b);
  const r = await env.DB.batch([
    q("SELECT id,date,start_local,sport,type_key,name,duration_s,moving_s,distance_m,avg_hr,max_hr,avg_power,norm_power,avg_speed,elev_gain,elev_loss,training_load FROM activities WHERE date>=? ORDER BY start_local", since),
    q("SELECT * FROM health WHERE date>=? ORDER BY date", before),
    q("SELECT * FROM comments WHERE updated_at>=? OR (target LIKE 'plan:%' AND substr(target,6,10)>=?)", since, since),
    q("SELECT session_key, to_date FROM moves"), q("SELECT activity_id, session_key FROM matches"), q("SELECT week, body, updated_at FROM checkins WHERE week>=?", before)]);
  const [activities, health, comments, moves, matches, forms] = r.map(x => x.results || []);
  return { activities, health, comments, moves, matches, checkins: forms.map(f => ({ week: f.week, ...JSON.parse(f.body), updated_at: f.updated_at })) };
}

/** the statements that write documents under a change, after keeping what was there. body: an object, or a string for a text */
export function writes(env, id, docs) {
  const at = nowIso();
  return Object.entries(docs).flatMap(([path, body]) => [
    env.DB.prepare("INSERT INTO history(change,path,body,by) VALUES(?1,?2,(SELECT body FROM docs WHERE path=?2),(SELECT by FROM docs WHERE path=?2))").bind(id, path),
    env.DB.prepare("INSERT INTO docs(path,body,by,updated_at) VALUES(?,?,?,?) ON CONFLICT(path) DO UPDATE SET body=excluded.body, by=excluded.by, updated_at=excluded.updated_at").bind(path, typeof body === "string" ? body : JSON.stringify(body), id, at)]);
}
/** save documents as one change, all of them or none. more: other statements that belong to it */
export async function save(env, { id, kind, summary, body = null, moves = [] }, docs, more = []) {
  if (!id) id = (await env.DB.prepare("INSERT INTO changes(kind,summary,body,state,created_at,updated_at) VALUES(?,?,?,'applying',?,?) RETURNING id").bind(kind, summary, body, nowIso(), nowIso()).first()).id;
  await env.DB.batch([...writes(env, id, docs), ...more, env.DB.prepare("UPDATE changes SET state='applied', note=NULL, moves=?, updated_at=? WHERE id=?").bind(JSON.stringify(moves), nowIso(), id)]);
  return id;
}
/** refuses when something newer stands on top of this change */
export async function canUndo(env, id) {
  const c = await env.DB.prepare("SELECT id, kind, summary, state, moves, created_at FROM changes WHERE id=?").bind(id).first();
  if (!c) throw new Refused(`There is no change ${id}.`);
  if (c.state !== "applied" && c.state !== "undoing") throw new Refused(`Change ${id} can't be undone: it is ${c.state}.`);
  const top = await env.DB.prepare("SELECT d.by, c.summary FROM history h LEFT JOIN docs d ON d.path=h.path LEFT JOIN changes c ON c.id=d.by WHERE h.change=?1 AND d.by IS NOT ?1 LIMIT 1").bind(id).first();
  if (top) throw new Refused(top.by ? `Change ${top.by} (${top.summary}) was made after this one and builds on it. Undo that one first.` : "The plan was changed after this one, so it can't be undone.");
  return c;
}
/** the documents back to how they were before the change */
export async function restore(env, id, more = []) {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM docs WHERE path IN (SELECT path FROM history WHERE change=?)").bind(id),
    env.DB.prepare("INSERT INTO docs(path,body,by,updated_at) SELECT path, body, by, ? FROM history WHERE change=? AND body IS NOT NULL").bind(nowIso(), id),
    env.DB.prepare("DELETE FROM history WHERE change=?").bind(id), ...more,
    env.DB.prepare("UPDATE changes SET state='undone', updated_at=? WHERE id=?").bind(nowIso(), id)]);
}
export const logRow = (env, kind, text) => env.DB.prepare("INSERT INTO log(at,kind,text) VALUES(?,?,?)").bind(nowIso(), kind, text);
