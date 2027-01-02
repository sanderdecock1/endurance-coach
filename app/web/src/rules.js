// The rules around the plan: facts and limits of a week, the check of a proposed week, and a session as a Garmin workout.
// The JavaScript twin of the pure part of app/tools/coachweek.py. Change both; tests/test_rules.mjs compares every answer and every message.
// T is the state of the athlete: {config, plan, ids, season, questions, daily, planned, baseline: {monday: …}, suggested: {monday: …}}
import { plus, weekday, monday, daysBetween, round, readLoads, compute } from "./pmc.js";
import { roomBeside, teamWeek } from "./team.js";   // only in the cloud: without team sessions both change nothing

export const SPORT_IDS = { swim: [4, "swimming"], bike: [2, "cycling"], run: [1, "running"], strength: [5, "strength_training"] };
const SPORTS4 = Object.keys(SPORT_IDS), HARD = ["ss", "z4", "test"];   // z5 counts only when it lasts: strides are not a hard run
const CATS = new Set(`BENCH_PRESS CALF_RAISE CARDIO CARRY CHOP CORE CRUNCH CURL DEADLIFT FLYE HIP_RAISE HIP_STABILITY HIP_SWING HYPEREXTENSION LATERAL_RAISE
LEG_CURL LEG_RAISE LUNGE OLYMPIC_LIFT PLANK PLYO PULL_UP PUSH_UP ROW SHOULDER_PRESS SHOULDER_STABILITY SHRUG SIT_UP SQUAT TOTAL_BODY TRICEPS_EXTENSION WARM_UP`.split(/\s+/));
const MAX_RAMP = 7, LONG_PLUS = 10, SWIM_PLUS = 1.10, PAIN_OK = 3, POOR_CUT = 0.80;

export const week = mon => [0, 1, 2, 3, 4, 5, 6].map(i => plus(mon, i));
const sum = a => a.reduce((x, y) => x + y, 0), max = (a, d = 0) => a.length ? Math.max(...a) : d;
const chars = (t, n) => Array.from(t).slice(0, n).join(""), len = t => Array.from(String(t)).length;
/** a value as Python prints it inside a message */
export const py = v => v === null || v === undefined ? "None" : v === true ? "True" : v === false ? "False" : typeof v === "string" ? (v.includes("'") && !v.includes('"') ? `"${v}"` : `'${v.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`)
  : Array.isArray(v) ? `[${v.map(py).join(", ")}]` : typeof v === "object" ? `{${Object.entries(v).map(([k, x]) => `${py(k)}: ${py(x)}`).join(", ")}}` : String(v);

/** [key, date, session]; the same keys as the site: date, sport, place among that sport's sessions of the day */
export function keyed(days) {
  const out = [];
  for (const d of days) { const n = {}; for (const s of d.sessions || []) { const i = n[s.sport] || 0; n[s.sport] = i + 1; out.push([`${d.date}:${s.sport}:${i}`, d.date, s]); } }
  return out;
}
export function* flat(steps) { for (const s of steps || []) if ("repeat" in s) yield* flat(s.steps); else yield s; }
const secs = t => sum([...String(t).matchAll(/(\d+(?:\.\d+)?)\s*(h|min|s)\b/g)].map(m => Number(m[1]) * { h: 3600, min: 60, s: 1 }[m[2]]));
export const isTest = s => [...flat(s.steps)].some(x => x.zone === "test");
export const isHard = s => s.sport !== "strength" && [...flat(s.steps)].some(x => HARD.includes(x.zone) || (x.zone === "z5" && secs(x.dur) > 60));
export function metres(s) {
  const m = /(\d[\d.,]*)\s*(km|m)\b/.exec(String(s.distance ?? "")); if (!m) return 0;
  return m[2] === "km" ? Number(m[1].replaceAll(",", ".")) * 1000 : Number(m[1].replace(/[.,]/g, ""));
}

/** pool hours of a week from config.pool: [[50 m, 25 m, note] x 7] */
export function poolHours(config, mon) {
  const p = config?.pool;
  return ["mon", "tue", "wed", "thu", "fri", "sat", "sun"].map((k, i) => {
    if (!p?.week || !Object.keys(p.week).length) return ["00:00 - 23:59", "00:00 - 23:59", "hours not known"];
    const [a, b] = p.week[k] || ["closed", "closed"]; return (p.closed || []).includes(plus(mon, i)) ? ["closed", "closed", "CLOSED"] : [a, b, ""];
  });
}

// ---------------------------------------------------------------- facts and limits
/** ex: what /api/export gives. now: the athlete's local time, "YYYY-MM-DDTHH:MM:SS".
    daily: for the daily planning (only in the cloud): recovery and pain as they are now, not as they were on Monday; and next week counts from the weeks that are really over */
export function context(T, ex, mon, now, pool = poolHours(T.config, mon), daily = false) {
  const plan = T.plan, seas = T.season, W = week(mon), day = now.slice(0, 10), hour = Number(now.slice(11, 13));
  // the daily planning runs in the morning, after the night: before noon today can still become lighter, unless it is done
  const open = daily && hour < 12 && !ex.activities.some(a => a.date === day && plan.days.some(d => d.date === day && d.sessions.some(s => s.sport === a.sport))), first = hour < 7 || open ? day : plus(day, 1);
  const cur = Object.fromEntries(plan.days.map(d => [d.date, d])), here = W.filter(x => cur[x]).map(x => cur[x]), approved = T.baseline?.[mon]?.days || here;
  const growing = !!T.plan.daily && here.length > 0 && !cur[W[6]];   // planned day by day and not complete yet: what is there is no measure for the whole week
  const seenTo = daily ? plus(day, 1) : mon, base = seenTo < mon ? seenTo : mon;
  const sess = approved.flatMap(d => d.sessions); let ref = null;
  if (sess.length && !growing) ref = { minutes: sum(sess.map(s => s.duration_min)), load: sum(sess.map(s => s.load)), swim_m: sum(sess.filter(s => s.sport === "swim").map(metres)), long_run_min: max(sess.filter(s => s.sport === "run").map(s => s.duration_min)) };
  const forms = new Map((ex.checkins || []).map(c => [c.week, c])), form = forms.get(plus(mon, -7)) || null, lastForm = form || (daily && day < mon && forms.get(plus(mon, -14))) || null;   // the form of this week is filled in on Sunday
  const acts = ex.activities, H = (ex.health || []).filter(h => h.date < seenTo), notes = (ex.comments || []).filter(c => (c.updated_at || "").slice(0, 10) >= plus(base, -7));
  const sportOf = Object.fromEntries(acts.map(a => ["act:" + a.id, a.sport]));
  // pain: the form, or a later note under a run or a swim
  const pain = (field, sport) => max([form?.[field] || 0, ...notes.filter(c => c.pain && (sportOf[c.target] || c.target.split(":").at(-2)) === sport && c.updated_at.slice(0, 10) >= plus(seenTo, -3)).map(c => c.pain)]);
  const calf = pain("calf", "run"), shoulder = pain("shoulder", "swim");
  // recovery: one weak sign = careful, two = poor. Never on a single number.
  const signs = [], hv = H.filter(h => h.hrv_weekly && h.hrv_lo).slice(-3);
  if (hv.length === 3 && hv.at(-1).date >= plus(seenTo, -4) && hv.every(h => h.hrv_weekly < h.hrv_lo)) signs.push("7-day HRV below the normal range three days running");
  const rh = H.filter(h => h.rhr).map(h => h.rhr), before = rh.slice(-31, -3).sort((a, b) => a - b);
  if (rh.length >= 14 && sum(rh.slice(-3)) / 3 >= before[before.length >> 1] + 5) signs.push("resting HR 5 or more above normal");
  const sl = H.slice(-7).filter(h => h.sleep_s).map(h => h.sleep_s / 3600);
  if (sl.length >= 4 && sum(sl) / sl.length < 6.5) signs.push("less than 6.5 h sleep a night");
  if (form && ((form.overall ?? 3) <= 2 || (form.motivation ?? 3) <= 2)) signs.push("the athlete rated the week or motivation 2 or lower");
  if (form && (form.sleep ?? 3) <= 1) signs.push("the athlete rated sleep 1 out of 5");
  const recovery = signs.length >= 2 ? "poor" : signs.length ? "careful" : "good";
  // what the last weeks really were
  const past = acts.filter(a => a.date < mon), run21 = past.filter(a => a.sport === "run" && a.date >= plus(base, -21)).map(a => a.duration_s / 60), sw = {};
  for (const a of past) if (a.sport === "swim") { const k = monday(a.date); sw[k] = (sw[k] || 0) + (a.distance_m || 0); }
  const course = seas.course || {}, dry = Object.keys(course).length > 0 && !course.swim_m && !Object.keys(sw).length;   // a race without swimming, and never in the pool
  const lw = (T.daily || []).filter(r => plus(base, -21) <= r.date && r.date < base), avg = roomBeside(T, mon, lw, sum(lw.map(r => Number(r.load))) / 3);
  const wk = m => Math.floor(daysBetween(seas.start, m) / 7), phase = m => seas.phases.find(p => p.from <= wk(m) && wk(m) <= p.to) || null;
  const ph = phase(mon), nx = phase(plus(mon, 7)), newBlock = !!(ph && ph.from === wk(mon) && !ref), pw = {};
  for (const d of plan.days) if (plus(mon, -28) <= d.date && d.date < mon) { const a = pw[monday(d.date)] ??= [0, 0]; a[0] += sum(d.sessions.map(s => s.duration_min)); a[1] += sum(d.sessions.map(s => s.load)); }
  const top = Object.values(pw).reduce((a, b) => !a || b[1] > a[1] ? b : a, null) || [420, avg || 300];
  const lim = { minutes: ref ? ref.minutes : round(Number(seas.sketch?.[wk(mon)] ?? 8) * 60), load: null, ramp: MAX_RAMP };
  if (!ref && newBlock) lim.without_block_ok = { minutes: top[0], load: round(top[1]) };
  if (form && form.hours !== null && form.hours !== undefined) lim.minutes = round(form.hours * 60);
  if (!lastForm) lim.load = ref ? ref.load : round(Math.min(top[1], avg || top[1]));
  if (recovery === "poor") { const c = round(POOR_CUT * (ref ? ref.load : top[1])); lim.load = Math.min(c, lim.load || c); }
  lim.long_run_min = round(Math.max(ref ? ref.long_run_min : 0, max(run21) + LONG_PLUS)); lim.swim_m = round(Math.max(ref ? ref.swim_m : 0, SWIM_PLUS * max(Object.values(sw)), ref || dry ? 0 : 3000));
  if (calf > PAIN_OK) lim.long_run_min = Math.min(40, lim.long_run_min);
  lim.no_hard = [...new Set([...(calf > PAIN_OK ? ["run"] : []), ...(shoulder > PAIN_OK ? ["swim"] : []), ...(recovery === "poor" ? ["run", "bike", "swim"] : [])])].sort();
  const ids = T.ids || {}, moves = Object.fromEntries((ex.moves || []).map(m => [m.session_key, m.to_date])), asked = T.questions?.asked || [], old = plus(mon, -56);
  const sports = [...new Set([...[["swim", "swim_m"], ["bike", "bike_km"], ["run", "run_km"]].filter(([, c]) => course[c]).map(([k]) => k), ...plan.days.filter(d => d.date >= old).flatMap(d => d.sessions.map(s => s.sport)), ...past.filter(a => a.date >= old && SPORTS4.includes(a.sport)).map(a => a.sport)])].sort();
  return {
    week: mon, days: W, sports, made_at: now.slice(0, 19), can_change_from: first > mon ? first : mon, form, form_missing: !form, earlier_forms: [...forms].filter(([k]) => k < plus(mon, -7)).map(([, f]) => f),
    session_notes: notes, recovery, recovery_signs: signs, pain: { calf, shoulder }, limits: lim, approved_week: ref,
    planned_now: keyed(here).map(([k, d, s]) => ({ key: k, date: d, on_garmin: k in ids, test: isTest(s), moved_by_athlete_to: moves[k] || null, session: s })),
    tests_this_week: keyed(approved).filter(([, , s]) => isTest(s)).map(([k]) => k), pool: pool?.length ? Object.fromEntries(W.map((d, i) => [d, { 50: pool[i][0], 25: pool[i][1], note: pool[i][2] }])) : null,
    thresholds: plan.thresholds, phase: ph, hours_range: seas.range?.[wk(mon)] ?? null, ...(growing ? { growing } : {}), ...(daily ? { daily: day, today_only_lighter: first === day, until: W[6] < plus(day, 7) ? W[6] : plus(day, 7) } : {}), new_block: newBlock, next_week_starts_block: nx && nx.from === wk(plus(mon, 7)) ? nx : null,
    questions_asked: asked.slice(-12), last_loads: lw.slice(-20), logged_activity_ids: (T.daily || []).filter(r => r.activity_id).map(r => r.activity_id),
  };
}

// ---------------------------------------------------------------- the proposal, made complete
/** days with full sessions: a `keep` is replaced by the session as it is planned now, so it cannot change by accident */
export function resolve(prop, ctx) {
  const now = Object.fromEntries(ctx.planned_now.map(p => [p.key, p.session]));
  return prop.days.map(d => ({ date: d.date, sessions: d.sessions.map(s => {
    let { keep, exec, garmin, ...x } = s;
    if (keep) { const extra = Object.fromEntries(["start", "pool_m"].filter(k => k in x).map(k => [k, x[k]])); x = { ...structuredClone(now[keep]), ...extra }; }
    return { status: "planned", ...x };
  }) }));
}
/** the athlete's OK: a tapped answer that belongs to this change, or the athlete's own words from a form or note */
function okGiven(prop, ctx, what) {
  if (ctx.asks) return what === "thresholds" ? prop.thresholds : true;   // the athlete sees this week first and says yes or no to all of it
  const forms = [ctx.form, ...ctx.earlier_forms].filter(Boolean), squeeze = t => String(t).replace(/\s+/g, " ").trim().toLowerCase();
  const own = [...forms, ...ctx.session_notes].flatMap(o => Object.values(o).filter(v => typeof v === "string")).join(" ");
  for (const a of prop.approvals || []) {
    if (a.what !== what) continue;
    if (what === "new_block" && a.question && a.question !== "block-" + ctx.week) continue;   // a yes to one block is not a yes to the next
    if (a.question) {   // the answer has to be on the form that asked it, at most three weeks ago
      for (const q of ctx.questions_asked) {
        if (q.id !== a.question || q.week < plus(ctx.week, -21)) continue;
        const o = (q.options || []).find(o => forms.some(f => f.week === q.week && f["q_" + q.id] === o.label));
        if (o && o.approves === what) return o.value || true;
      }
    } else if (len(squeeze(a.quote || "")) >= 8 && squeeze(own).includes(squeeze(a.quote))) return { quote: a.quote };
  }
  return null;
}
const execTotal = (steps, k) => sum(steps.map(st => "x" in st ? st.x * execTotal(st.do, k) : st[k] || 0));
export function* execFlat(steps) { for (const st of steps) if ("x" in st) yield* execFlat(st.do); else yield st; }
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** the list of what is wrong with a proposed week; empty = fine */
export function check(prop, ctx, T) {
  let E = []; const bad = m => E.push(m), L = ctx.limits, th = ctx.thresholds, now = Object.fromEntries(ctx.planned_now.map(p => [p.key, p]));
  for (const k of ["week", "summary", "days", "log", "questions", "loads", "changes"]) if (!(k in prop)) bad(`field '${k}' is missing`);
  if (E.length) return E;
  if (prop.week !== ctx.week || !same(prop.days.map(d => d.date), ctx.days)) return ["days must be exactly Monday to Sunday: " + ctx.days.join(", ")];
  for (const d of prop.days) for (const s of d.sessions) {
    if (s.keep) {
      if (!(s.keep in now)) bad(`keep '${s.keep}' is not a planned session`);
      else if (s.keep.slice(0, 10) !== d.date) bad(`${s.keep}: a kept session stays on its own date (write it out in full to move it)`);
    } else if (["sport", "title", "duration_min", "load", "purpose", "steps"].some(k => !(k in s))) bad(`${d.date}: a new session needs sport, title, duration_min, load, purpose and steps`);
    else if (!(s.sport in SPORT_IDS)) bad(`${d.date}: sport '${s.sport}' is not possible`);
  }
  if (E.length) return E;
  const kept = prop.days.flatMap(d => d.sessions.filter(s => s.keep).map(s => s.keep));
  if (kept.length !== new Set(kept).size) return ["the same session is kept twice"];
  const days = resolve(prop, ctx), K = keyed(days), list = prop.days.flatMap(d => d.sessions), raw = Object.fromEntries(K.map(([k], i) => [k, list[i]])), S = K.map(x => x[2]), inK = Object.fromEntries(K.map(x => [x[0], x[2]]));
  for (const [k] of K) if (raw[k].keep && raw[k].keep !== k) bad(`${raw[k].keep}: keep the sessions of one sport in the same order on that day`);
  for (const d of ctx.days)   // nothing changes on a day that has started
    if (d < ctx.can_change_from && !same(K.filter(([k]) => k.slice(0, 10) === d).map(([k]) => raw[k].keep ?? null), Object.keys(now).filter(k => k.slice(0, 10) === d))) bad(`${d} has already started: keep it as it is`);
  for (const [k, p] of Object.entries(now)) if (p.moved_by_athlete_to && !(k in inK)) bad(`${k}: the athlete moved this session to ${p.moved_by_athlete_to}. Keep a ${k.split(":")[1]} session on ${k.slice(0, 10)} in your answer (it follows that move)`);
  if (ctx.today_only_lighter && ctx.days.includes(ctx.daily)) {   // where the athlete put a session counts, not where it was planned
    const was = ctx.planned_now.filter(p => (p.moved_by_athlete_to || p.date) === ctx.daily).map(p => p.session), will = K.filter(([k, d]) => (now[k]?.moved_by_athlete_to || d) === ctx.daily).map(x => x[2]), tot = (l, f) => sum(l.map(s => s[f]));
    if (tot(will, "duration_min") > tot(was, "duration_min") || tot(will, "load") > tot(was, "load") || (will.some(isHard) && !was.some(isHard))) bad(`${ctx.daily} is today: it can only become lighter or stay as it is`);
  }
  const mins = sum(S.map(s => s.duration_min)), load = sum(S.map(s => s.load));
  if (mins > L.minutes) bad(`${mins} minutes planned, the limit is ${L.minutes}`);
  if (L.load !== null && load > L.load) bad(`load ${load}, the limit is ${L.load} (${ctx.recovery === "poor" ? "recovery is poor" : "no form"})`);
  if (L.without_block_ok && !okGiven(prop, ctx, "new_block")) { const o = L.without_block_ok; if (mins > o.minutes || load > o.load) bad(`the new block has no OK yet: at most ${o.minutes} minutes and load ${o.load}`); }
  const lr = max(S.filter(s => s.sport === "run").map(s => s.duration_min)), sm = sum(S.filter(s => s.sport === "swim").map(metres));
  if (lr > L.long_run_min) bad(`longest run ${lr} min, the limit is ${L.long_run_min}`);
  if (sm > L.swim_m) bad(`${round(sm)} m of swimming, the limit is ${L.swim_m}`);
  const r = ramp(ctx, prop, days, T); if (r > L.ramp) bad(`fitness would rise by ${round(r, 1).toFixed(1)} points, the limit is ${L.ramp.toFixed(1)}`);
  if (ctx.daily) for (const d of prop.days) if (d.date > ctx.until && d.sessions.some(s => !s.keep)) bad(`${d.date} is too far ahead: plan up to ${ctx.until}, and leave the days after it empty`);
  for (const [k, , s] of K) {
    const r = raw[k], n = `${k} (${s.title})`;
    if (!(s.duration_min > 0 && s.duration_min <= 480 && s.load >= 0 && s.load <= 500)) bad(`${n}: duration or load is not possible`);
    if (isHard(s) && L.no_hard.includes(s.sport)) bad(`${n}: no hard ${s.sport} this week (pain or recovery)`);
    for (const st of flat(s.steps)) if (["name", "dur", "target", "zone"].some(q => !(q in st))) { bad(`${n}: every step needs name, dur, target and zone`); break; }
    if (s.sport === "swim" && ctx.pool) {
      const m = /^(\d\d):(\d\d)$/.exec(String(s.start ?? "")), w = m && [25, 50].includes(s.pool_m) ? ctx.pool[now[k]?.moved_by_athlete_to || k.slice(0, 10)][s.pool_m] ?? "closed" : null;
      if (w === null) bad(`${n}: a swim needs pool_m (25 or 50) and start (HH:MM), also when it is kept`);
      else if (w === "closed") bad(`${n}: the ${s.pool_m} m pool is closed that day`);
      else { const [a, b] = w.split(" - ").map(x => Number(x.slice(0, 2)) * 60 + Number(x.slice(3))), t = Number(m[1]) * 60 + Number(m[2]); if (t < a || t + s.duration_min > b || t > b - 30) bad(`${n}: starts ${s.start} for ${s.duration_min} min, but the ${s.pool_m} m pool is open ${w}`); }
    } else if (s.sport === "swim" && !r.keep) bad(`${n}: pool hours are not known, so keep swims as they were or leave them out`);
    E.push(...checkExec(n, s, r, !!(now[k]?.on_garmin && r.keep), th));
  }
  for (const k of ctx.tests_this_week) {
    if (k in inK && isTest(inK[k])) continue;
    if (L.no_hard.includes(k.split(":")[1]) || L.minutes < (ctx.approved_week?.minutes || 0) * 0.6) continue;
    if (k.slice(0, 10) < ctx.can_change_from) continue;
    if (!okGiven(prop, ctx, "move_test")) bad(`${k} is a test: moving or dropping it needs the athlete's OK. Keep it, and ask a question`);
  }
  for (const [k, , s] of K) if (isTest(s) && !ctx.tests_this_week.includes(k) && !okGiven(prop, ctx, "move_test")) bad(`${k}: a test that was not in the plan needs the athlete's OK`);
  const names = Object.keys(th).sort();
  if (prop.thresholds && Object.keys(prop.thresholds).length) {
    const v = okGiven(prop, ctx, "thresholds"), nw = prop.thresholds;
    if (Object.keys(nw).some(k => !(k in th))) bad(`thresholds can only be ${py(names)}`);
    if (!v) bad("new thresholds need the athlete's OK. Ask a question with the new values, and use the old ones now");
    else if (v.quote !== undefined) { if (Object.values(nw).some(x => !v.quote.replace(/[^\d ]/g, "").includes(py(x).replace(/\D/g, "")))) bad("the quote does not contain these new threshold values"); }
    else if (Object.entries(nw).some(([a, b]) => !same(v[a], b))) bad(`the athlete said yes to ${py(v)}, not to ${py(nw)}`);
  }
  const block = "block-" + plus(ctx.week, 7);
  if (ctx.next_week_starts_block && !ctx.asks && !prop.questions.some(q => q.id === block)) bad(`next week starts a new block: ask a question with id '${block}' and an option that approves 'new_block'`);
  if (prop.questions.length > 3) bad("at most 3 questions");
  for (const q of prop.questions) {
    if (!/^[a-z0-9-]{3,40}$/.test(String(q.id ?? "")) || !q.text || len(q.text) > 260) bad("a question needs an id (a-z, 0-9, -) and a text of at most 260 characters");
    for (const o of q.options || []) {
      if (!o.label || ![undefined, null, "move_test", "thresholds", "new_block"].includes(o.approves)) bad(`question ${q.id ?? "None"}: options need a label, and approves can be move_test, thresholds or new_block`);
      if (o.approves === "thresholds" && !(o.value && typeof o.value === "object" && !Array.isArray(o.value) && Object.keys(o.value).every(k => k in th))) bad(`question ${q.id ?? "None"}: an option that approves thresholds needs value, with keys from ${py(names)}`);
    }
  }
  const n = len(prop.summary); if (n < 10 || n > 140) bad("summary: one line of 10 to 140 characters");
  E.push(...isPrivate(prop, ctx, K.filter(([k]) => !raw[k].keep).map(x => x[2])));
  const done = new Set(ctx.logged_activity_ids.map(String));
  for (const x of prop.loads) {
    const v = Number(x.load || 0);
    if (!(/^\d{4}-\d\d-\d\d$/.test(String(x.date)) && [...SPORTS4, "other"].includes(x.sport) && ["power", "pace", "swim_css", "hr", "rpe", "garmin"].includes(x.method) && /^\d+$/.test(String(x.activity_id ?? "")) && v > 0 && v < 600)) bad(`load row is not complete: ${py(x)}`);
    else if (done.has(String(x.activity_id))) bad(`activity ${x.activity_id} is already in the load file`);
  }
  return E;
}

/** the site can be public: no health data and none of the athlete's own words in what everyone can read */
function isPrivate(prop, ctx, fresh) {
  const E = [], words = t => t.toLowerCase().match(/[\p{L}\p{N}_]+/gu) || [], four = w => w.slice(0, Math.max(0, w.length - 3)).map((_, i) => w.slice(i, i + 4).join(" ")), own = new Set();
  for (const o of [ctx.form || {}, ...ctx.session_notes]) for (const k of ["constraints", "notes", "niggle_other", "text"]) for (const x of four(words(String(o[k] || "")))) own.add(x);
  const look = (where, t) => {
    if (/\bHRV\b|resting (hr|heart)|readiness|\bslept\b|hangover|motivation|\b\d+\s*\/\s*10\b/i.test(t)) E.push(`${where}: this text is public, so no health data`);
    else if (four(words(t)).some(x => own.has(x))) E.push(`${where}: this text is public, so do not quote the form or the notes`);
  };
  look("summary", prop.summary); look("public_decision", Object.values(prop.public_decision || {}).map(String).join(" "));
  for (const s of fresh) look(s.title, [s.title, s.purpose, s.notes || "", s.time_hint || "", s.fueling || "", ...[...flat(s.steps)].map(x => `${x.name} ${x.target} ${x.note || ""}`)].join(" "));
  return E;
}

function checkExec(n, s, r, onGarmin, th) {
  const x = r.exec; if (!x || !x.length) return onGarmin ? [] : [`${n}: is not on Garmin yet, so it needs exec`];
  if (onGarmin) return [`${n}: is kept and already on Garmin, so leave exec out`];
  const E = [], easy = !isHard(s), pair = v => Array.isArray(v) && v.length === 2 && v[0] > 0 && v[0] < v[1];
  try {
    for (const st of execFlat(x)) {
      if (!["warmup", "work", "recover", "rest", "cooldown"].includes(st.k)) E.push(`${n}: k must be warmup, work, recover, rest or cooldown`);
      if (["s", "m", "reps", "lap"].filter(q => q in st).length !== 1) E.push(`${n}: every exec step needs exactly one of s, m, reps, lap`);
      for (const q of ["hr", "w"]) if (q in st && !pair(st[q])) E.push(`${n}: ${q} must be [low, high]`);
      if ("w" in st && (s.sport !== "bike" || st.w[1] > 2 * th.ftp)) E.push(`${n}: watts are not possible here`);
      if ("pace" in st && !(mps(st.pace[0], s.sport) < mps(st.pace[1], s.sport))) E.push(`${n}: pace must be [slow, fast]`);
      if (easy && s.sport === "run" && "hr" in st && st.hr[1] > th.easy_hr[1]) E.push(`${n}: an easy run stays at ${th.easy_hr[1]} bpm or lower`);
      if (easy && s.sport === "bike" && "w" in st && (st.s || 0) > 60 && th.ftp && st.w[1] > 0.77 * th.ftp) E.push(`${n}: an easy ride stays under ${round(.77 * th.ftp)} W`);
    }
    const all = [...execFlat(x)];
    if (["run", "bike"].includes(s.sport) && !all.some(q => "m" in q || "lap" in q)) { const t = execTotal(x, "s") / 60; if (Math.abs(t - s.duration_min) > Math.max(3, .06 * s.duration_min)) E.push(`${n}: exec adds up to ${round(t)} min, but duration_min is ${s.duration_min}`); }
    if (s.sport === "swim") {
      const m = execTotal(x, "m"); if (Math.abs(m - metres(s)) > Math.max(100, .06 * metres(s))) E.push(`${n}: exec adds up to ${m} m, but distance is ${s.distance ?? "None"}`);
      if (all.some(q => (q.m || 0) % (s.pool_m || 25))) E.push(`${n}: distances must fit a ${s.pool_m ?? "None"} m pool`);
    }
    if (!E.length) workout(s, r, 250);
  } catch (e) { E.push(`${n}: exec cannot be read (${e.name}: ${e.message})`); }
  return E;
}

export function ramp(ctx, prop, days, T) {
  const sun = plus(ctx.week, -1), act = readLoads((T.daily || []).filter(r => r.date <= sun)), pl = {};
  for (const x of prop.loads || []) if (x.date <= sun) { const d = act[x.date] ??= {}; d[x.sport] = (d[x.sport] || 0) + Number(x.load); }
  for (const d of days) for (const s of d.sessions) { const p = pl[d.date] ??= {}; p[s.sport] = (p[s.sport] || 0) + s.load; }
  for (const s of teamWeek(T, ctx.week)) { const p = pl[s.date] ??= {}; p.other = (p.other || 0) + s.load; }
  if (ctx.daily) {   // the days up to that Monday that are not done yet, today too in the morning: count them as planned
    const today = { ...act[ctx.daily] }, add = (date, sport, v) => { if ((date > ctx.daily || (date === ctx.daily && !today[sport])) && date <= sun) { const d = act[date] ??= {}; d[sport] = (d[sport] || 0) + v; } };
    for (const d of T.plan.days) for (const s of d.sessions) add(d.date, s.sport, s.load);
    for (const s of teamWeek(T, plus(ctx.week, -7))) add(s.date, "other", s.load);
  }
  const rows = compute(act, pl, 0, 0, sun), at = Object.fromEntries(rows.map(r => [r.date, r.ctl]));
  if (ctx.daily) return max(week(ctx.week).filter(d => d in at).map(d => at[d] - (at[sun] || 0)));   // half a week must not start too hard either
  return (at[plus(ctx.week, 6)] || rows.at(-1)?.ctl || 0) - (at[sun] || 0);   // no history at all: from zero
}

// ---------------------------------------------------------------- Garmin
export function mps(p, sport) { const m = /^\s*(\d+):(\d+(?:\.\d+)?)\s*$/.exec(String(p)); if (!m) throw new TypeError(`pace '${p}' is not m:ss`); return (sport === "swim" ? 100 : 1000) / (Number(m[1]) * 60 + Number(m[2])); }
const STEP = { warmup: [1, "warmup"], cooldown: [2, "cooldown"], work: [3, "interval"], recover: [4, "recovery"], rest: [5, "rest"] };
const ENDS = { s: [2, "time"], m: [3, "distance"], reps: [10, "reps"], lap: [1, "lap.button"] };
/** exec -> Garmin workout. Watts become % of the FTP that Garmin has, so the watch shows the planned watts. */
export function workout(s, r, garminFtp) {
  const [sid, skey] = SPORT_IDS[s.sport], sport = { sportTypeId: sid, sportTypeKey: skey }; let n = 0;
  const one = st => {
    const o = ++n;
    if ("x" in st) return { type: "RepeatGroupDTO", stepOrder: o, stepType: { stepTypeId: 6, stepTypeKey: "repeat" }, numberOfIterations: Math.trunc(st.x), smartRepeat: false, endCondition: { conditionTypeId: 7, conditionTypeKey: "iterations" }, endConditionValue: Number(st.x), workoutSteps: st.do.map(one) };
    const [a, b] = STEP[st.k], q = Object.keys(ENDS).find(q => q in st);
    const w = { type: "ExecutableStepDTO", stepOrder: o, stepType: { stepTypeId: a, stepTypeKey: b }, endCondition: { conditionTypeId: ENDS[q][0], conditionTypeKey: ENDS[q][1] }, targetType: { workoutTargetTypeId: 1, workoutTargetTypeKey: "no.target" } };
    if (q !== "lap") w.endConditionValue = Number(st[q]);
    const txt = [st.ex, st.txt].filter(Boolean).join(". "); if (txt) w.description = chars(txt, 500);
    if ("hr" in st) Object.assign(w, { targetType: { workoutTargetTypeId: 4, workoutTargetTypeKey: "heart.rate.zone" }, targetValueOne: Number(st.hr[0]), targetValueTwo: Number(st.hr[1]) });
    else if ("w" in st) Object.assign(w, { targetType: { workoutTargetTypeId: 2, workoutTargetTypeKey: "power.zone" }, targetValueOne: round(st.w[0] / garminFtp * 100, 1), targetValueTwo: round(st.w[1] / garminFtp * 100, 1), targetValueUnit: { unitId: 253, unitKey: "percent", factor: 1 } });
    else if ("pace" in st) Object.assign(w, { targetType: { workoutTargetTypeId: 6, workoutTargetTypeKey: "pace.zone" }, targetValueOne: round(mps(st.pace[0], s.sport), 4), targetValueTwo: round(mps(st.pace[1], s.sport), 4) });
    if (s.sport === "strength" && CATS.has(st.cat)) { w.category = st.cat; w.exerciseName = ""; }
    return w;
  };
  const steps = r.exec.map(one), short = s.title.replace(/^(Swim|Bike|Run|Strength)\s*(—|-|:)?\s*/, "").trim() || s.title;
  const d = { workoutName: chars(`AEC · ${s.sport[0].toUpperCase() + s.sport.slice(1)} · ${short}`, 80), description: chars([(s.purpose || "").replace(/\.+$/, "") + ".", s.notes || ""].filter(Boolean).join(" "), 900), sportType: sport, workoutSegments: [{ segmentOrder: 1, sportType: sport, workoutSteps: steps }] };
  if (s.sport === "swim") Object.assign(d, { poolLength: Number(s.pool_m || 25), poolLengthUnit: { unitId: 1, unitKey: "meter", factor: 100 } });
  return d;
}
/** what has to change on Garmin: new = [key, day, session, raw], old = keys to take away */
export function todo(prop, ctx, days, ids) {
  const K = keyed(days), list = prop.days.flatMap(d => d.sessions), raw = Object.fromEntries(K.map(([k], i) => [k, list[i]])), moved = Object.fromEntries(ctx.planned_now.map(p => [p.key, p.moved_by_athlete_to]));
  return { fresh: K.filter(([k]) => raw[k].exec).map(([k, d, s]) => [k, moved[k] || d, s, raw[k]]), old: Object.keys(ids).filter(k => ctx.days.includes(k.slice(0, 10)) && k.slice(0, 10) >= ctx.can_change_from && (!(k in raw) || raw[k].exec)) };
}
