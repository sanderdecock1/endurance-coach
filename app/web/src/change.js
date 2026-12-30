// A change of the plan during the week: facts, the check of a proposed change, and what it looks like on a card.
// The JavaScript twin of the pure part of app/tools/coachchat/engine.py. A change is refused for what it makes worse, not for what was already so.
import { plus, weekday, monday, round, daysBetween, isDate } from "./pmc.js";
import { context, check, resolve, keyed, isTest, poolHours, SPORT_IDS } from "./rules.js";
const OPS = ["replace", "remove", "add", "move"], DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const nice = s => { if (!isDate(s)) throw new TypeError(`'${s}' is not a date (YYYY-MM-DD)`); return `${DAYS[weekday(s)]} ${Number(s.slice(8))} ${MONTHS[Number(s.slice(5, 7)) - 1]}`; };

/** a week without a plan has light suggestions; they get keys like planned sessions */
function suggestions(T, mon) {
  const n = {};
  return (T.suggested?.[mon]?.items || []).map(i => {
    const at = `${i.date}:${i.sport}`, k = n[at] || 0; n[at] = k + 1; const min = i.min || 45;
    const s = { sport: i.sport, title: i.title, duration_min: min, load: round(min * .6), purpose: i.target || "", notes: i.note || "", steps: [] }; if (i.distance) s.distance = i.distance.split("–").at(-1);
    return { key: `${at}:${k}`, date: i.date, on_garmin: true, test: false, moved_by_athlete_to: null, session: s, item: i };
  });
}
/** which workout the dashboard counts for which suggestion: the same rule as suggested() in brain.js */
function ticked(items, acts, taken) {
  const used = new Set(taken), out = items.map(() => null), gap = (a, i) => Math.abs(daysBetween(i.date, a.date));
  for (const later of [false, true]) items.forEach((i, n) => {
    if (out[n]) return;
    const ok = acts.filter(a => a.sport === i.sport && !used.has(a.id) && (a.date === i.date || (later && (!i.after || (a.start_local || a.date) > i.after))));
    if (ok.length) { out[n] = ok.reduce((a, b) => gap(b, i) < gap(a, i) || (gap(b, i) === gap(a, i) && b.date < a.date) ? b : a); used.add(out[n].id); }
  });
  return out;
}
/** the facts of the Sunday check-in, for a change during the week */
export function weekFacts(T, ex, mon, now, said = "", pool = poolHours(T.config, mon)) {
  const today = now.slice(0, 10), c = context(T, ex, mon, now, pool), acts = {}, seen = {};
  c.suggested_week = !c.planned_now.length; if (c.suggested_week) c.planned_now = suggestions(T, mon);
  for (const a of ex.activities) acts[`${a.date}:${a.sport}`] = (acts[`${a.date}:${a.sport}`] || 0) + 1;
  const matches = (ex.matches || []).filter(m => m.session_key), linked = new Set(matches.map(m => m.session_key));
  for (const q of c.planned_now) { const d = q.day = q.moved_by_athlete_to || q.date, at = `${d}:${q.session.sport}`, i = seen[at] || 0; seen[at] = i + 1; q.done = linked.has(q.key) || (acts[at] || 0) > i; q.past = d < today; }
  const start = a => a.start_local || a.date; c.did = ex.activities.filter(a => c.days.includes(a.date)).sort((a, b) => start(a) < start(b) ? -1 : start(a) > start(b) ? 1 : 0);
  if (c.suggested_week) { const t = ticked(c.planned_now.map(q => q.item), c.did, matches.map(m => m.activity_id)); c.planned_now.forEach((q, i) => { q.ticked_by = t[i] && t[i].date; delete q.item; }); }
  Object.assign(c, { today, can_change_from: c.days[0], next_week_starts_block: null });   // the day itself is checked per session, below
  delete c.limits.without_block_ok; c.limits.minutes += 30;   // an easy ride takes longer than the run it replaces. The load limit stays strict
  if (said) c.session_notes = [...c.session_notes, { text: said }];   // the words from the chat may not end up in public texts either
  return c;
}

/** the week with the change in it, in the shape that check() wants */
function build(prop, c) {
  const E = [], items = [], moves = [], freed = [], P = Object.fromEntries(c.planned_now.map(q => [q.key, q])), days = Object.fromEntries(c.days.map(d => [d, []]));
  for (const q of c.planned_now) days[q.date].push({ keep: q.key });
  const late = d => d < c.today ? `${nice(d)} is over, so it can't change` : d in days ? null : `${d} is not in the week of ${c.week}. One proposal changes one week`;
  const ch = prop.changes; if (!Array.isArray(ch) || ch.length < 1 || ch.length > 6) return { E: ["changes must be a list of 1 to 6 changes"] };
  const used = new Set(), drop = q => { const L = days[q.date]; L.splice(L.findIndex(s => s.keep === q.key), 1); if (q.moved_by_athlete_to) freed.push(q.key); };
  for (const x of ch) {
    const { op, key: k } = x, s = structuredClone(x.session), full = s && typeof s === "object" && s.exec?.length; let q = null, label = "";
    if (!OPS.includes(op)) { E.push(`op must be one of ${OPS.join(", ")}`); continue; }
    if (op !== "add") {
      q = P[k]; if (!q) { E.push(`${k ?? "None"} is not a session of the week of ${c.week}. Its keys: ${Object.keys(P).join(", ") || "none"}`); continue; }
      label = `${k} (${q.session.title})`; if (used.has(k)) { E.push(`${label} is used twice`); continue; } used.add(k);
      if (q.done) { E.push(`${label} is already done`); continue; }
      if (q.past) { E.push(`${label} was on ${nice(q.day)}, which is over. Use op add on a later day`); continue; }
    }
    if (op === "replace" || op === "add") {
      if (!full) { E.push(`${op} needs a full session, with steps and exec`); continue; }
      if (!(s.sport in SPORT_IDS)) { E.push(`sport must be one of ${Object.keys(SPORT_IDS).join(", ")}`); continue; }
    }
    const it = { op }; if (q) { it.before = { ...Object.fromEntries(["sport", "title", "duration_min", "distance"].map(f => [f, q.session[f] ?? null])), date: q.day }; it.test = q.test; }
    if (op === "move") {
      const to = x.to, e = late(String(to ?? "None")); if (e) { E.push(e); continue; }
      if (c.suggested_week) { E.push("this week has suggestions only: use replace or remove and add"); continue; }
      if (to === q.day) { E.push(`${label} is on that day already`); continue; }
      const sw = q.session; if (sw.sport === "swim" && c.pool && sw.pool_m && c.pool[to][sw.pool_m] === "closed") { E.push(`the ${sw.pool_m} m pool is closed on ${nice(to)}`); continue; }
      moves.push([k, to]); it.after = { ...it.before, date: to };
    } else if (op === "remove") drop(q);
    else if (op === "replace" && s.sport === q.session.sport) { const L = days[q.date]; L[L.findIndex(y => y.keep === k)] = s; it.after = { ...s, date: q.day }; }
    else if (op === "replace") { drop(q); days[q.day].push(s); it.after = { ...s, date: q.day }; }
    else { const d = String(x.date ?? "None"), e = late(d); if (e) { E.push(e); continue; } days[d].push(s); it.after = { ...s, date: d }; }
    if (it.after) delete it.after.exec;
    it.date = (it.after || it.before).date; items.push(it);
  }
  if (E.length) return { E };
  const n = Array.from(String(prop.summary ?? "")).length; if (n < 10 || n > 140) E.push("summary: one line of 10 to 140 characters");
  if (!String(prop.reason ?? "").trim()) E.push("reason is missing (private, for the coaching log)");
  return { week: { week: c.week, summary: String(prop.summary ?? ""), days: c.days.map(d => ({ date: d, sessions: days[d] })), questions: [], loads: [], changes: [], log: {}, approvals: [], freed }, moves, items, E };
}
/** -> {card, week, moves, errors}: errors empty = the change may be shown */
export function checkChange(prop, c, T) {
  try {
    const { week: w, moves, items, E } = build(prop, c); if (E.length) return { card: null, week: null, moves: [], errors: E };
    const cc = structuredClone(c), gone = new Set([...w.freed, ...prop.changes.filter(x => ["replace", "remove"].includes(x.op)).map(x => x.key)]);
    cc.tests_this_week = c.tests_this_week.filter(k => !gone.has(k));   // the athlete's yes to the card is the OK, and the card says that it is a test
    for (const q of cc.planned_now) if (w.freed.includes(q.key)) q.moved_by_athlete_to = null;
    const same = { ...w, days: c.days.map(d => ({ date: d, sessions: c.planned_now.filter(q => q.date === d).map(q => ({ keep: q.key })) })), summary: "Nothing changes in this week" };
    const shape = e => e.replace(/\d+(\.\d+)?/g, "#"), num = e => Number(/\d+(?:\.\d+)?/.exec(e)?.[0] ?? -1), old = Object.fromEntries(check(same, c, T).map(e => [shape(e), e]));
    for (const e of check(w, cc, T)) {
      const o = old[shape(e)]; if (o && (o === e || num(e) <= num(o))) continue;   // it was like this before, and does not get worse
      if (e.includes("a test that was not in the plan")) continue;
      E.push(e);
    }
    const mins = p => resolve(p, c).flatMap(d => d.sessions).reduce((a, s) => a + s.duration_min, 0);
    for (const i of items) i.test = !!i.test || !!(i.after && isTest({ steps: i.after.steps }));
    return { card: { summary: w.summary, week: c.week, items, minutes: [mins(same), mins(w)] }, week: w, moves, errors: E };
  } catch (e) { return { card: null, week: null, moves: [], errors: [`the proposal cannot be read (${e.name}: ${e.message})`] }; }
}
export const stable = v => Array.isArray(v) ? `[${v.map(stable)}]` : v && typeof v === "object" ? `{${Object.keys(v).sort().map(k => JSON.stringify(k) + ":" + stable(v[k]))}}` : JSON.stringify(v ?? null);
/** what the change is about, as it is now. Different later: the plan changed in between, so the proposal is out of date */
export function mark(prop, c) {
  const t = new Set(prop.changes.map(x => x.key).filter(Boolean)), dd = new Set(prop.changes.map(x => x.date || x.to).filter(Boolean));
  return stable(c.planned_now.filter(q => t.has(q.key) || dd.has(q.day)).map(q => [q.key, q.day, q.session, q.done]));
}
export { monday, plus };
