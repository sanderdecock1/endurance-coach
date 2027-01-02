// What the coach can do, for the connector (mcp.js): look, propose, carry out, undo, remember. The rules decide (rules.js, change.js); this file reads and writes.
import { all, facts, kvGet, kvSet, loadState, localNow, logRow, nowIso, planned, readDoc, canUndo, restore, save, withLock, Refused, TEXTS } from "./docs.js";
import { check, context, isTest, keyed, ramp, resolve, todo, workout, execFlat } from "./rules.js";
import { checkChange, mark, stable, weekFacts } from "./change.js";
import { compute, isDate, monday, plus, readLoads, round, summarize } from "./pmc.js";
import { mergeTeam, teamSessions, teamWeek } from "./team.js";
import { client, drop, moveTo, put, states, sweep } from "./garmin.js";
import * as I from "./insight.js";

const sum = a => a.reduce((x, y) => x + y, 0), mins = days => sum(days.flatMap(d => d.sessions.map(s => s.duration_min))), load = days => round(sum(days.flatMap(d => d.sessions.map(s => s.load))));
export const zone = async env => (await kvGet(env, "tz")) || env.TZ || "Europe/Brussels";
const locked = (env, fn) => withLock(env, "plan", 300, async () => {   // whoever has the lock may tidy up after a run that was cut off
  await env.DB.batch([env.DB.prepare("UPDATE changes SET state='failed', note='It was cut off halfway. The plan did not change.', updated_at=? WHERE state='applying'").bind(nowIso()), env.DB.prepare("UPDATE changes SET state='applied', updated_at=? WHERE state='undoing'").bind(nowIso())]);
  return fn();
}, { wait: 20, busy: "Another change of the plan is being made right now. Try again in a minute." });
export const whilePlanIsQuiet = locked;
const garminOn = async env => !!((await kvGet(env, "garmin_tokens")) || env.GARMIN_TOKENS_SEED);
const ready = T => [...["name", "sex", "birth_year", "height_cm", "weight_kg", "goal"].filter(k => !T.config[k]).map(k => "config." + k), ...["lthr", "easy_hr"].filter(k => !T.plan.thresholds[k] || (Array.isArray(T.plan.thresholds[k]) && !T.plan.thresholds[k][1])).map(k => "thresholds." + k), ...(T.season.start ? [] : ["season.start"])];
export { ready };

/** everything the rules need about the week of a day; date empty = today */
async function look(env, date = null) {
  const now = localNow(await zone(env)), today = now.slice(0, 10); if (date !== null && !isDate(date)) throw new Refused(`'${date}' is not a date. Use YYYY-MM-DD`);
  const mon = monday(date || today), base = mon < today ? mon : today, [T, ex] = await Promise.all([loadState(env, [mon]), facts(env, plus(base, -56), plus(base, -42))]);
  return { T, ex, mon, now, today };
}
const needSeason = T => { if (!T.season.start) throw new Refused("There is no season plan yet. Follow the guide 'setup' first: the intake, then save_setup with config, thresholds and season."); };
const form = (T, today) => { const rows = compute(readLoads(T.daily.filter(r => r.date <= today)), readLoads(T.planned.filter(r => r.date > today)), 0, 0, today); return rows.some(r => !r.planned) ? summarize(rows) : null; };
const PICK = ["week", "today", "sports", "suggested_week", "planned_now", "limits", "recovery", "recovery_signs", "pain", "pool", "form", "session_notes", "phase", "hours_range", "thresholds"];

export async function status(env) {
  const { T, ex, mon, now, today } = await look(env), lack = ready(T), open = env.DB.prepare("SELECT id, kind, summary, state, created_at FROM changes WHERE state IN ('open','applied') ORDER BY id DESC LIMIT 6"), log = env.DB.prepare("SELECT at, kind, text FROM log ORDER BY id DESC LIMIT 8");
  const [changes, notes, texts] = await Promise.all([all(open), all(log), all(env.DB.prepare(`SELECT path, body FROM docs WHERE path IN (${TEXTS.map(() => "?")})`).bind(...TEXTS))]);
  const out = {
    now, setup: lack.length ? { ready: false, missing: lack, next: "Read coaching_guide with topic 'setup'" } : { ready: true }, garmin: { connected: await garminOn(env), last_sync: await kvGet(env, "last_sync"), error: (await kvGet(env, "last_error")) || null },
    athlete: T.config, thresholds: T.plan.thresholds, load: form(T, today), season: { race: T.season.race, start: T.season.start, phases: T.season.phases },
    recent_activities: ex.activities.filter(a => a.date >= plus(today, -10)).map(({ id, date, sport, name, duration_s, distance_m, avg_hr, norm_power, elev_gain, training_load }) => ({ id, date, sport, name, min: Math.round(duration_s / 60), km: distance_m ? round(distance_m / 1000, 2) : null, avg_hr, norm_power, elev_gain, garmin_load: training_load })),
    not_in_load: ex.activities.filter(a => a.date >= plus(today, -28) && !T.daily.some(r => String(r.activity_id) === String(a.id))).map(a => a.id),
    health: ex.health.slice(-7).map(({ date, rhr, hrv, hrv_weekly, hrv_lo, hrv_hi, sleep_s, sleep_score, stress, bb_hi, readiness, weight }) => ({ date, rhr, hrv, hrv_weekly, hrv_lo, hrv_hi, sleep_h: sleep_s ? round(sleep_s / 3600, 1) : null, sleep_score, stress, battery_high: bb_hi, readiness, weight })),
    last_runs: await lastRuns(env, today), changes, notes: notes.reverse(), background: Object.fromEntries(texts.map(t => [t.path, t.body])),
  };
  if (T.season.start) { const c = weekFacts(T, ex, mon, now); out.this_week = c.planned_now.map(q => ({ key: q.key, day: q.day, title: q.session.title, min: q.session.duration_min, load: q.session.load, done: q.done, on_garmin: q.on_garmin })); out.recovery = c.recovery; out.recovery_signs = c.recovery_signs; }
  out.next_week = T.plan.days.filter(d => d.date >= plus(mon, 7) && d.date < plus(mon, 14)).flatMap(d => d.sessions.map(s => ({ day: d.date, title: s.title, min: s.duration_min, load: s.load })));
  if (T.teamDays) out.team = { sport: T.team.sport, not_on_garmin: true, load_last_28_days: round(sum(T.teamDays.filter(s => s.done && s.date > plus(today, -28)).map(s => s.load))), last: T.teamDays.filter(s => s.date <= today && s.date > plus(today, -28)).map(brief), next: T.teamDays.filter(s => !s.done && s.date >= today && (s.kind === "match" || s.date < plus(today, 14))).map(brief) };
  return out;
}
const brief = ({ key, title, start, min, load, rpe, result, skipped, done }) => ({ key, title, start, min, load, ...(rpe ? { rpe } : {}), ...(result ? { result } : {}), ...(skipped ? { skipped } : {}), done });
/** a week with every step, and what is allowed in it. planning: the limits for a whole new week instead of a change */
export async function week(env, date, planning = false, daily = false) {
  const night = daily && await garminOn(env) ? await I.lastNight(env, localNow(await zone(env)).slice(0, 10)) : null;   // first, so recovery counts it too
  const { T, ex, mon, now } = await look(env, date); needSeason(T);
  const c = daily ? { ...weekContext(T, ex, mon, now, false), did: ex.activities.filter(a => a.date >= mon && a.date <= plus(mon, 6)) } : planning ? weekContext(T, ex, mon, now, true) : weekFacts(T, ex, mon, now);
  const garmin = planning || daily ? await fitness(env).catch(e => ({ missing: e.message })) : null, runs = planning || daily ? await lastRuns(env, now.slice(0, 10), true) : null;   // planning goes on without it
  const team = teamWeek(T, mon); return { ...Object.fromEntries([...(team.length ? ["team"] : []), ...PICK, ...(daily ? ["until", "today_only_lighter", "growing", "did"] : []), ...(planning || daily ? ["can_change_from", "tests_this_week", "new_block", "next_week_starts_block", "questions_asked", "last_loads", "logged_activity_ids", "approved_week"] : ["did"])].map(k => [k, k === "team" ? team : c[k]])), ...(night ? { last_night: night } : {}), ...(runs ? { last_runs: runs } : {}), ...(garmin ? { garmin_fitness: garmin } : {}) };
}
/** Garmin's own numbers beside the model, asked when they are needed */
export async function fitness(env) { if (!(await garminOn(env))) throw new Refused("Garmin is not connected yet."); return I.fitness(env, await zone(env)); }
export const health = I.health;
/** the last two runs, however long ago, with everything the athlete said about them: with the run, with the planned session, in the Garmin app (withGarmin) and in the log since */
export async function lastRuns(env, today, withGarmin = false) {
  const runs = (await all(env.DB.prepare("SELECT a.id, a.date, a.start_local, a.name, a.sport, a.avg_power, a.norm_power, round(a.duration_s/60) min, round(a.distance_m/1000,2) km, m.session_key FROM activities a LEFT JOIN matches m ON m.activity_id=a.id WHERE a.sport='run' AND a.date<=? ORDER BY a.start_local DESC LIMIT 2").bind(today))).reverse(); if (!runs.length) return { runs: [], log_since: [] };
  const out = await Promise.all(runs.map(async a => {
    const said = await all(env.DB.prepare("SELECT target, text, rpe, pain, updated_at FROM comments WHERE target=?1 OR target='plan:'||?2 OR (?2 IS NULL AND (target LIKE 'plan:'||?3||':run:%' AND substr(target,6) NOT IN (SELECT session_key FROM moves WHERE to_date<>?3) OR substr(target,6) IN (SELECT session_key FROM moves WHERE to_date=?3 AND session_key LIKE '%:run:%')))").bind("act:" + a.id, a.session_key, a.date));
    const g = withGarmin && await garminOn(env) ? await I.details(env, a, today).catch(() => null) : null, inGarmin = g && (g.description || g.felt) ? { description: g.description, ...g.felt } : null;
    return { id: a.id, date: a.date, name: a.name, min: a.min, km: a.km, said, ...(inGarmin ? { said_in_garmin: inGarmin } : {}) };
  }));
  return { runs: out, log_since: await all(env.DB.prepare("SELECT at, text FROM log WHERE kind='note' AND at>=? ORDER BY id DESC LIMIT 10").bind(plus(runs[0].date, -1))) };
}
export async function activity(env, id, withCourse = false) {
  const a = await env.DB.prepare("SELECT * FROM activities WHERE id=?").bind(Number(id) || 0).first(); if (!a) throw new Refused(`There is no activity ${id}. status and week give the numbers.`);
  const [c, m, l] = await Promise.all([env.DB.prepare("SELECT text,rpe,pain FROM comments WHERE target=?").bind("act:" + a.id).first(), env.DB.prepare("SELECT session_key FROM matches WHERE activity_id=?").bind(a.id).first(), env.DB.prepare("SELECT load, method, note FROM loads WHERE activity_id=?").bind(String(a.id)).first()]);
  const today = localNow(await zone(env)).slice(0, 10), more = async f => { if (!(await garminOn(env))) return { missing: "Garmin is not connected" }; try { return await f(env, a, today); } catch (e) { return { missing: e.message }; } };   // the laps are there also when Garmin is not
  const garmin = await more(I.details), course = withCourse ? await more(I.course) : undefined;
  return { ...a, laps: a.laps ? JSON.parse(a.laps) : null, laps_keys: "d metres, t seconds, hr/mhr heart rate, p/np watts, v m/s, eg/el metres up/down, c cadence", athlete_note: c, planned_as: m?.session_key || null, load_in_model: l, garmin, ...(course ? { course } : {}) };
}
export async function activities(env, from, to) {
  if (!isDate(from) || !isDate(to)) throw new Refused("from and to are dates: YYYY-MM-DD");
  return all(env.DB.prepare("SELECT a.id, a.date, a.sport, a.name, round(a.duration_s/60) min, round(a.distance_m/1000,2) km, a.avg_hr, a.max_hr, a.norm_power, a.elev_gain, a.elev_loss, a.training_load garmin_load, l.load load_in_model FROM activities a LEFT JOIN loads l ON l.activity_id=CAST(a.id AS TEXT) WHERE a.date BETWEEN ? AND ? ORDER BY a.start_local LIMIT 200").bind(from, to));
}

// ---------------------------------------------------------------- proposals
const keep = async (env, kind, summary, body) => (await env.DB.prepare("INSERT INTO changes(kind,summary,body,state,created_at,updated_at) VALUES(?,?,?,'open',?,?) RETURNING id").bind(kind, summary, JSON.stringify(body), nowIso(), nowIso()).first()).id;
/** check a change of this or a later week and keep it. Nothing changes yet */
export async function propose(env, { week: date, summary, reason, changes, asked = "" }) {
  const { T, ex, mon, now } = await look(env, String(date)); needSeason(T);
  const prop = { week: mon, summary, reason, changes }, c = weekFacts(T, ex, mon, now, asked), r = checkChange(prop, c, T);
  if (r.errors.length) return { errors: r.errors };
  return { id: await keep(env, "change", summary, { prop, mark: mark(prop, c), asked }), card: r.card };
}
const FILL = { approvals: [], thresholds: null, questions: [], loads: [], changes: [], log: {}, public_decision: null };
/** the facts for a whole week. asks: the athlete sees it first. Somebody without any runs in the last weeks may then start with a run of 40 minutes */
function weekContext(T, ex, mon, now, asks) { const c = asks ? context(T, ex, mon, now) : context(T, ex, mon, now, undefined, true); if (asks) { c.asks = true; if (!(c.pain.calf > 3)) c.limits.long_run_min = Math.max(40, c.limits.long_run_min); } return c; }
/** the running week, planned daily: refused for what gets worse, not for what is already done or what the athlete chose */
const asItIs = c => ({ ...FILL, week: c.week, summary: "Nothing changes in this week", log: {}, days: c.days.map(d => ({ date: d, sessions: c.planned_now.filter(q => q.date === d).map(q => ({ keep: q.key })) })) });
function worse(now, before) { const shape = e => e.replace(/\d+(\.\d+)?/g, "#"), num = e => Number(/\d+(?:\.\d+)?/.exec(e)?.[0] ?? -1), old = new Map(before.map(e => [shape(e), e])); return now.filter(e => { const o = old.get(shape(e)); return !(o && (o === e || num(e) <= num(o))); }); }
function wholeWeek(T, ex, mon, now, prop, asks) {
  const p = { ...FILL, ...prop, week: mon }, c = weekContext(T, ex, mon, now, asks);
  let errors; try { errors = check(p, c, T); if (!asks && c.days[0] <= c.daily) errors = worse(errors, check(asItIs(c), { ...c, next_week_starts_block: null }, T)); } catch (e) { errors = [`the week cannot be read (${e.name}: ${e.message})`]; }
  return { p, c, errors };
}
const seen = c => stable(c.planned_now.map(q => [q.key, q.moved_by_athlete_to, q.session]));
function weekCard(p, c, T) {
  const days = resolve(p, c), before = c.planned_now.map(q => q.session);
  return { week: c.week, summary: p.summary, minutes: [sum(before.map(s => s.duration_min)), mins(days)], load: [round(sum(before.map(s => s.load))), load(days)], fitness_change: round(ramp(c, p, days, T), 1), thresholds: p.thresholds,
    tests: keyed(days).filter(([, , s]) => isTest(s)).map(([k]) => k), days: days.map((d, i) => ({ date: d.date, sessions: d.sessions.map((s, n) => ({ title: s.title, min: s.duration_min, load: s.load, unchanged: !!p.days[i].sessions[n].keep })) })) };
}
export async function proposeWeek(env, prop) {
  const { T, ex, mon, now } = await look(env, String(prop.week)); needSeason(T); const { p, c, errors } = wholeWeek(T, ex, mon, now, prop, true);
  if (errors.length) return { errors };
  return { id: await keep(env, "week", p.summary, { prop: p, mark: seen(c), asked: "" }), card: weekCard(p, c, T) };
}

// ---------------------------------------------------------------- carrying out
const moveRow = (env, k, to, note = null) => to && to !== k.slice(0, 10) ? env.DB.prepare("INSERT INTO moves(session_key,to_date,garmin,updated_at) VALUES(?,?,?,?) ON CONFLICT(session_key) DO UPDATE SET to_date=excluded.to_date,garmin=excluded.garmin,updated_at=excluded.updated_at").bind(k, to, note, nowIso()) : env.DB.prepare("DELETE FROM moves WHERE session_key=?").bind(k);
const byHand = names => names.length ? [`Still on Garmin: ${names.join(", ")}. I try again at the next sync.`] : [];
/** Garmin first, then the plan in one go, then the old workouts away. A failure before the plan is saved leaves everything as it was */
async function carry(env, id, { T, c, w, moves = [], docs, more = [], loggedAs }) {
  const freed = w.freed || [], was = Object.fromEntries(c.planned_now.map(q => [q.key, q.moved_by_athlete_to])); for (const q of c.planned_now) if (freed.includes(q.key)) q.moved_by_athlete_to = null;
  const days = resolve(w, c), { fresh, old } = todo(w, c, days, T.ids), warn = [], on = await garminOn(env), gone = old.map(k => T.ids[k].id); let g = null, made = {};
  try {
    if (on && (fresh.length || old.length || moves.length)) {
      g = await client(env); const ftp = fresh.some(([, , , r]) => [...execFlat(r.exec)].some(st => st.w)) ? await g.ftp() : null;
      if (fresh.some(([, , , r]) => [...execFlat(r.exec)].some(st => st.w)) && !ftp) throw new Error("Garmin has no cycling FTP. Set it in Garmin Connect first");
      made = await put(env, g, fresh.map(([key, day, s, r]) => ({ key, day, body: workout(s, r, ftp) })));
    } else if (fresh.length) warn.push("Garmin is not connected, so the workouts are only in the plan.");
    const ids = Object.fromEntries(Object.entries(T.ids).filter(([k]) => !old.includes(k) && k.slice(0, 10) >= plus(c.week, -60))); Object.assign(ids, made);
    const steps = [...freed.map(k => [k, was[k] || null, null]), ...moves.map(([k, to]) => [k, was[k] || null, to === k.slice(0, 10) ? null : to])];
    await save(env, { id, moves: steps }, { ...docs(days), ids }, [...more, ...steps.map(([k, , to]) => moveRow(env, k, to)), ...states(env, "live", Object.values(made).map(x => x.id)), ...states(env, "old", gone), logRow(env, "decision", loggedAs(days))]);
    T.ids = ids;
  } catch (e) {
    const mine = Object.values(made).map(x => x.id); if (mine.length) await drop(env, g, mine).catch(() => {});
    await env.DB.prepare("UPDATE changes SET state='failed', note=?, updated_at=? WHERE id=?").bind(e.message, nowIso(), id).run();
    throw new Refused(`Nothing changed. ${/Garmin/.test(e.message) ? "" : "Garmin or the database did not take it: "}${e.message}`);
  }
  if (g) for (const [k, to] of moves) {
    const from = was[k] || k.slice(0, 10); let ok = false; try { ok = T.ids[k] ? await moveTo(g, T.ids[k].id, [from], to) : false; } catch { }
    if (!ok) warn.push(`"${c.planned_now.find(q => q.key === k)?.session.title}" is moved in the plan, but not on Garmin: move it by hand in the Garmin app.`);
  }
  if (g && gone.length) warn.push(...byHand(await drop(env, g, gone)));
  return warn;
}
const planDocs = (T, c, extra = {}) => days => {
  // a week that grows day by day: a day that is not decided yet stays out of the plan, so it is not shown as a rest day
  const had = new Set(T.plan.days.map(d => d.date)), known = d => d.sessions.length || had.has(d.date) || (c.daily ? d.date <= c.until : c.asks || !c.growing);
  const plan = { ...T.plan, ...extra, ...(c.daily ? { daily: true } : {}), days: [...T.plan.days.filter(d => !c.days.includes(d.date)), ...days.filter(known)].sort((a, b) => a.date < b.date ? -1 : 1) }, before = T.plan.days.filter(d => c.days.includes(d.date));
  return { plan, ...(T.baseline[c.week] || !before.length || c.growing ? {} : { ["baseline:" + c.week]: { days: before } }) };
};
async function carryChange(env, id, { prop, mark: was, asked }) {
  const { T, ex, now } = await look(env, prop.week), c = weekFacts(T, ex, prop.week, now, asked);
  if (mark(prop, c) !== was) throw new Refused("The plan changed since this proposal was made, so it was not used. Look at the week again and make a new one.");
  const { card, week: w, moves, errors } = checkChange(prop, c, T); if (errors.length) throw new Refused("This change no longer fits the limits of the week: " + errors[0]);
  const items = T.suggested[c.week]?.items || [], docs = c.suggested_week ? days => ({ plan: T.plan, ["suggested:" + c.week]: { week: c.week, source: "Your coach", items: keyed(days).map(([, d, s], i) => {
    const k = w.days.flatMap(x => x.sessions)[i].keep; if (k) return items[c.planned_now.findIndex(q => q.key === k)];
    return { date: d, sport: s.sport, title: s.title.replace(/^(Swim|Bike|Run|Strength)\s*—\s*(.)/, (_, a, b) => b.toUpperCase()), min: s.duration_min, ...(s.distance ? { distance: s.distance } : {}), target: s.purpose, ...(s.notes ? { note: s.notes } : {}), after: now.replace("T", " ") };
  }) } }) : planDocs(T, c);
  const warnings = await carry(env, id, { T, c, w, moves, docs, loggedAs: () => `${card.summary}${asked ? `\nThe athlete: "${asked.slice(0, 300)}"` : ""}\nWhy: ${prop.reason}\n` + card.items.map(i => `- ${i.op}: ${i.before?.title ?? "–"} → ${i.after?.title ?? "–"} (${i.date})`).join("\n") });
  return { summary: card.summary, warnings };
}
async function carryWeek(env, id, { prop, mark: was }, asks = true) {
  const { T, ex, mon, now, today } = await look(env, prop.week), { p, c, errors } = wholeWeek(T, ex, mon, now, prop, asks);
  if (was !== undefined && seen(c) !== was) throw new Refused("The plan changed since this week was proposed, so it was not used. Look at the week again and make a new one.");
  if (errors.length) throw new Refused("This week no longer fits the limits: " + errors[0]);
  const th = { ...T.plan.thresholds, ...(p.thresholds || {}) }, asked = T.questions.asked || [], L = p.log || {}, dec = p.public_decision;
  const docs = days => ({ ...planDocs(T, c, { thresholds: th, ftp: th.ftp, block: c.phase?.name || T.plan.block })(days), questions: { asked: [...asked.filter(a => a.week !== mon), ...p.questions.map(x => ({ ...x, week: mon }))].slice(-40), week: mon, now: p.questions }, ...(dec ? { decisions: [{ date: today, decision: dec.decision || "", trigger: dec.trigger || "", expected: dec.expected || "" }, ...T.decisions].slice(0, 8) } : {}) });
  const more = [...p.loads.map(x => loadRow(env, x)), env.DB.prepare("INSERT INTO kv(k,v,updated_at) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v, updated_at=excluded.updated_at").bind("questions:" + mon, JSON.stringify(p.questions), nowIso())];
  const warnings = await carry(env, id, { T, c, w: p, docs, more, loggedAs: () => `Week of ${mon}: ${p.summary}\n` + ["trigger", "data", "decision", "expected"].filter(k => L[k]).map(k => `${k}: ${L[k]}`).join("\n") + p.changes.map(x => `\n- ${x}`).join("") });
  return { summary: p.summary, warnings };
}
/** carry out a proposal that the athlete said yes to */
export const apply = (env, id) => locked(env, async () => {
  const c = await env.DB.prepare("UPDATE changes SET state='applying', updated_at=? WHERE id=? AND state='open' RETURNING kind, body").bind(nowIso(), Number(id) || 0).first();
  if (!c) { const x = await env.DB.prepare("SELECT state, note FROM changes WHERE id=?").bind(Number(id) || 0).first(); throw new Refused(x ? `Change ${id} is already ${x.state}${x.note ? ` (${x.note})` : ""}.` : `There is no change ${id}.`); }
  try { return { id: Number(id), ...await (c.kind === "week" ? carryWeek : carryChange)(env, Number(id), JSON.parse(c.body)) }; }
  catch (e) { await env.DB.prepare("UPDATE changes SET state='failed', note=?, updated_at=? WHERE id=? AND state='applying'").bind(e.message, nowIso(), Number(id)).run(); throw e; }
});
/** the daily planning: one week, up to seven days from today, planned and carried out in one go, inside the limits. Only when the athlete switched it on */
export async function planWeek(env, prop) {
  const { T, ex, mon, now } = await look(env, String(prop.week)); needSeason(T);
  if (T.config.auto_plan !== true) throw new Refused("Planning by itself is off. Use propose_week and ask the athlete, or let the athlete switch it on (save_setup, config.auto_plan = true).");
  if (!prop.questions) prop = { ...prop, questions: (T.questions.asked || []).filter(q => q.week === mon).map(({ week, ...q }) => q) };   // yesterday's questions stay on the form
  const { p, errors } = wholeWeek(T, ex, mon, now, prop, false); if (errors.length) return { errors };
  return locked(env, async () => {
    const id = await keep(env, "week", p.summary, { prop: p }); await env.DB.prepare("UPDATE changes SET state='applying' WHERE id=?").bind(id).run();
    try { return { id, ...await carryWeek(env, id, { prop: p }, false) }; } catch (e) { await env.DB.prepare("UPDATE changes SET state='failed', note=?, updated_at=? WHERE id=? AND state='applying'").bind(e.message, nowIso(), id).run(); throw e; }
  });
}
export const undo = (env, id) => locked(env, async () => {
  id = Number(id) || 0; const c = await canUndo(env, id), today = localNow(await zone(env)).slice(0, 10), steps = JSON.parse(c.moves || "[]"), J = x => JSON.parse(x || "{}");
  const old = J((await env.DB.prepare("SELECT body FROM history WHERE change=? AND path='ids'").bind(id).first())?.body), cur = J(await readDoc(env, "ids")), hasIds = await env.DB.prepare("SELECT 1 x FROM history WHERE change=? AND path='ids'").bind(id).first();
  const now = Object.fromEntries((await all(env.DB.prepare("SELECT session_key, to_date FROM moves"))).map(m => [m.session_key, m.to_date]));
  for (const [k, , to] of steps) if ((now[k] || null) !== (to || null)) throw new Refused("A session of this change was moved to another day afterwards. Move it back first, or make a new change.");
  await env.DB.prepare("UPDATE changes SET state='undoing', updated_at=? WHERE id=?").bind(nowIso(), id).run();
  const before = Object.fromEntries(steps.map(([k, from]) => [k, from])), warn = [], differ = hasIds ? [...new Set([...Object.keys(old), ...Object.keys(cur)])].filter(k => old[k]?.id !== cur[k]?.id) : [];
  const away = differ.filter(k => cur[k]).map(k => cur[k].id), list = []; let g = null, made = {};
  try {
    const want = differ.filter(k => old[k]).map(k => [k, k in before ? before[k] || k.slice(0, 10) : now[k] || k.slice(0, 10)]).filter(([, day]) => day >= today);
    for (const k of differ) if (old[k] && !want.some(([q]) => q === k)) delete old[k];
    if (want.length) for (const r of await all(env.DB.prepare(`SELECT id, body FROM workouts WHERE id IN (${want.map(() => "?")})`).bind(...want.map(([k]) => old[k].id)))) { const [key, day] = want.find(([k]) => old[k].id === r.id); list.push({ key, day, body: JSON.parse(r.body) }); }
    if (await garminOn(env) && (away.length || list.length || steps.length)) { g = await client(env); made = await put(env, g, list); } else for (const x of list) delete old[x.key];
    const ids = { ...old, ...made };
    await restore(env, id, [...(hasIds ? [env.DB.prepare("UPDATE docs SET body=? WHERE path='ids'").bind(JSON.stringify(ids))] : []), ...steps.map(([k, from]) => moveRow(env, k, from)), ...states(env, "live", Object.values(made).map(x => x.id)), ...states(env, "old", away), logRow(env, "decision", `Undone: ${c.summary}`)]);
    if (g) for (const [k, from, to] of steps) if (ids[k] && !made[k] && !await moveTo(g, ids[k].id, [to || k.slice(0, 10)], from || k.slice(0, 10)).catch(() => false)) warn.push(`Move ${ids[k].name} back by hand in the Garmin app.`);
  } catch (e) {
    const mine = Object.values(made).map(x => x.id); if (mine.length) await drop(env, g, mine).catch(() => {});
    await env.DB.prepare("UPDATE changes SET state='applied', updated_at=? WHERE id=? AND state='undoing'").bind(nowIso(), id).run(); throw new Refused(`Not undone, everything is as it was: ${e.message}`);
  }
  if (g && away.length) warn.push(...byHand(await drop(env, g, away)));
  return { id, summary: `Undone: ${c.summary}`, warnings: warn };
});
/** for the sync every five minutes */
export async function tidy(env) {
  if (!(await env.DB.prepare("SELECT 1 x FROM workouts WHERE state IN ('new','old') LIMIT 1").first()) || !(await garminOn(env))) return;
  await withLock(env, "plan", 300, () => sweep(env)).catch(() => {});
}

// ---------------------------------------------------------------- remembering
const METHODS = ["power", "pace", "swim_css", "hr", "rpe", "garmin"], SPORTS = ["swim", "bike", "run", "strength", "other"];
const loadRow = (env, x) => env.DB.prepare("INSERT INTO loads(date,sport,load,method,activity_id,note) VALUES(?,?,?,?,?,?) ON CONFLICT(activity_id) DO UPDATE SET load=excluded.load, method=excluded.method, note=excluded.note").bind(x.date, x.sport, Number(x.load), x.method, String(x.activity_id), x.note || "");
/** the load of activities that were done; again for the same activity = corrected */
export async function saveLoads(env, rows) {
  if (!Array.isArray(rows) || !rows.length || rows.length > 100) throw new Refused("loads: 1 to 100 rows at a time");
  const bad = rows.filter(x => !(x && isDate(x.date) && SPORTS.includes(x.sport) && METHODS.includes(x.method) && /^\d+$/.test(String(x.activity_id ?? "")) && Number(x.load) > 0 && Number(x.load) < 600));
  if (bad.length) throw new Refused(`Not complete: ${JSON.stringify(bad[0])}. A row has date, sport (${SPORTS.join(", ")}), load (above 0, below 600), method (${METHODS.join(", ")}) and activity_id.`);
  const known = new Set((await all(env.DB.prepare(`SELECT id FROM activities WHERE id IN (${rows.map(() => "?")})`).bind(...rows.map(x => Number(x.activity_id))))).map(r => String(r.id))), un = rows.filter(x => !known.has(String(x.activity_id)));
  if (un.length) throw new Refused(`These activities do not exist: ${un.map(x => x.activity_id).join(", ")}`);
  await env.DB.batch(rows.map(x => loadRow(env, x))); const T = await loadState(env, []); return { saved: rows.length, load: form(T, localNow(await zone(env)).slice(0, 10)) };
}
/** a line in the private log, or a note of the athlete with an activity or a planned session */
export async function note(env, { text = "", target = null, rpe = null, pain = null }) {
  const t = String(text).trim().slice(0, 4000), n = (v, lo, hi) => v === null || v === undefined ? null : Number.isFinite(Number(v)) ? Math.max(lo, Math.min(hi, Math.round(Number(v)))) : null;
  if (!target) { if (!t) throw new Refused("The note is empty."); await logRow(env, "note", t).run(); return { saved: "log" }; }
  if (!/^(act:\d+|plan:\d{4}-\d\d-\d\d:[a-z]+:\d+)$/.test(target)) throw new Refused("target is act:<activity id> or plan:<session key>, or leave it out for the log");
  await env.DB.prepare("INSERT INTO comments(target,text,rpe,pain,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(target) DO UPDATE SET text=CASE WHEN comments.text='' OR excluded.text='' THEN comments.text||excluded.text ELSE comments.text||char(10)||excluded.text END, rpe=COALESCE(excluded.rpe,rpe), pain=COALESCE(excluded.pain,pain), updated_at=excluded.updated_at").bind(target, t, n(rpe, 1, 10), n(pain, 0, 10), nowIso()).run();
  return { saved: target };
}
/** the check-in form of a week, filled in while talking. Fields that are not given stay as they were */
export async function checkin(env, { week: date, ...f }) {
  if (!isDate(date)) throw new Refused("week is a date in the week that the check-in is about"); const mon = monday(date), range = { overall: [1, 5], sleep: [1, 5], motivation: [1, 5], calf: [0, 10], shoulder: [0, 10], hours: [0, 40] }, b = {};
  for (const [k, [lo, hi]] of Object.entries(range)) if (f[k] !== undefined && f[k] !== null) { const v = Number(f[k]); if (!(v >= lo && v <= hi)) throw new Refused(`${k} goes from ${lo} to ${hi}`); b[k] = v; }
  if (f.notes) b.notes = String(f.notes).slice(0, 4000); if (!Object.keys(b).length) throw new Refused("There is nothing to save.");
  const r = await env.DB.prepare("SELECT body FROM checkins WHERE week=?").bind(mon).first(); await env.DB.prepare("INSERT INTO checkins(week,body,updated_at) VALUES(?,?,?) ON CONFLICT(week) DO UPDATE SET body=excluded.body,updated_at=excluded.updated_at").bind(mon, JSON.stringify({ ...(r ? JSON.parse(r.body) : {}), ...b }), nowIso()).run();
  return { saved: mon };
}
const CONFIG = { name: "string", coach_name: "string", tone: "string", sex: ["male", "female"], birth_year: [1920, 2020], height_cm: [120, 230], weight_kg: [30, 250], protein_g: [40, 400], fat_g: [20, 300], nutrition_goal: "string", goal: "object", races: "array", place: "object", pool: "object", auto_plan: "boolean" };
/** the settings, the season and what is known about the athlete. Only what is given changes */
export const saveSetup = (env, { summary, config, thresholds, season, ...rest }) => locked(env, async () => {
  const T = await loadState(env, []), docs = {}, E = []; let tz = null;
  if (config) {
    for (const [k, v] of Object.entries(config)) {
      const t = CONFIG[k]; if (!t) { E.push(`config.${k} does not exist. Possible: ${Object.keys(CONFIG).join(", ")}`); continue; } if (v === null) continue;
      if (Array.isArray(t) ? typeof t[0] === "number" ? !(typeof v === "number" && v >= t[0] && v <= t[1]) : !t.includes(v) : t === "array" ? !Array.isArray(v) : t === "object" ? typeof v !== "object" || Array.isArray(v) : typeof v !== t) E.push(`config.${k} must be ${Array.isArray(t) ? t.join(typeof t[0] === "number" ? " to " : " or ") : t}`);
    }
    if (config.goal && !(config.goal.name && isDate(config.goal.date))) E.push("config.goal needs a name and a date (YYYY-MM-DD)");
    if (config.place?.tz) try { localNow(tz = config.place.tz); } catch { E.push(`config.place.tz: '${config.place.tz}' is not a time zone`); }
    docs.config = { ...T.config, ...config };
  }
  if (thresholds) {
    const ok = { ftp: v => v > 50 && v < 600, lthr: v => v > 90 && v < 220, easy_hr: v => Array.isArray(v) && v.length === 2 && v[0] > 60 && v[0] < v[1] && v[1] < 200, threshold_pace: v => /^\d{1,2}:\d\d$/.test(v), css: v => /^\d{1,2}:\d\d$/.test(v) };
    for (const [k, v] of Object.entries(thresholds)) if (!ok[k] || (v !== null && !ok[k](v))) E.push(`thresholds.${k}: use ftp (watts), lthr (beats), easy_hr [low, high], threshold_pace "m:ss" per km, css "m:ss" per 100 m`);
    const th = { ...T.plan.thresholds, ...thresholds }; docs.plan = { ...T.plan, thresholds: th, ftp: th.ftp };
  }
  if (season) {
    const s = { ...T.season, ...season }, ph = s.phases; if (!isDate(s.start) || monday(s.start) !== s.start) E.push("season.start must be a Monday");
    if (!isDate(s.race?.date) || !s.race?.name) E.push("season.race needs a date and a name");
    if (!Array.isArray(ph) || !ph.length || ph.some((p, i) => !Number.isInteger(p.from) || !Number.isInteger(p.to) || p.to < p.from || !p.name || p.from !== (i ? ph[i - 1].to + 1 : 0))) E.push("season.phases: {from, to, name, label, text}, week numbers from 0, one after the other without gaps");
    else if (isDate(s.start) && isDate(s.race?.date) && plus(s.start, 7 * (ph.at(-1).to + 1)) <= s.race.date) E.push("season.phases have to run up to and including the race week");
    if ((s.checkpoints || []).some(x => !isDate(x.date) || !x.title)) E.push("season.checkpoints need a date and a title"); docs.season = s;
  }
  for (const [k, v] of Object.entries(rest)) if (!TEXTS.includes(k)) E.push(`${k} does not exist. Possible: config, thresholds, season, ${TEXTS.join(", ")}`); else if (typeof v !== "string" || v.length > 20000) E.push(`${k} must be a text of at most 20000 characters`); else docs[k] = v;
  if (E.length) return { errors: E }; if (!Object.keys(docs).length) throw new Refused("There is nothing to save.");
  const id = await save(env, { kind: "setup", summary: String(summary || "Settings").slice(0, 140) }, docs, [logRow(env, "setup", `Saved: ${Object.keys(docs).join(", ")}`)]); if (tz) await kvSet(env, "tz", tz);
  return { id, saved: Object.keys(docs), missing: ready({ ...T, ...docs }) };
});
/** trainings and matches of a team sport, which are not on Garmin. Can be undone */
export const saveTeam = (env, { summary, ...a }) => locked(env, async () => {
  const T = await loadState(env, []), r = mergeTeam(T.team, a); if (r.errors) return r;
  if (!a.sessions?.length && !a.weekly && !a.remove?.length) throw new Refused("There is nothing to save: give sessions, weekly or remove.");
  const now = localNow(await zone(env)), today = now.slice(0, 10), id = await save(env, { kind: "setup", summary: String(summary || "Team sessions").slice(0, 140) }, { team: r.team }), all = teamSessions(r.team, now);
  return { id, sport: r.team.sport, sessions: all.length, done: all.filter(s => s.done).length, load_done: round(sum(all.filter(s => s.done).map(s => s.load))), next: all.filter(s => !s.done && !s.skipped && s.date >= today).slice(0, 5).map(brief), load: form(await loadState(env, []), today) };
});
