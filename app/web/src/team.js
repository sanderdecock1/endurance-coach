// Training and matches of a team sport that are not on Garmin (volleyball, football, ...). The coach keeps them itself, in the document "team":
// {sport, sessions: [{date, kind: "training"|"match", start, min?, sets?, rpe?, load?, opponent?, home?, place?, result?, set_scores?, note?, skipped?}]}, one of a kind a day.
// Only the cloud coach has this. Without the document nothing changes, so the rules stay equal to the Python ones.
import { isDate, monday, plus, round, weekday } from "./pmc.js";
const TRAIN_MIN = 120, TRAIN_RPE = 5, MATCH_RPE = 6, SETS = 4, WARM = 20, SET_MIN = 22;   // a match that is still to come counts as four sets
const FIELDS = { date: 1, kind: 1, start: 1, min: 1, sets: 1, rpe: 1, load: 1, opponent: 1, home: 1, place: 1, result: 1, set_scores: 1, note: 1, skipped: 1 };
export const keyOf = s => `${s.date}:${s.kind}`;
const setsOf = s => s.sets ?? (/^(\d)-(\d)$/.test(s.result || "") ? Number(s.result[0]) + Number(s.result[2]) : SETS);
const minutes = s => s.min ?? (s.kind === "match" ? WARM + SET_MIN * setsOf(s) : TRAIN_MIN);
/** an estimate: minutes x effort / 12. Two hours at effort 5 = 50, five sets at effort 6 = 65. A load that was given wins */
const loadOf = s => s.load ?? round(minutes(s) * (s.rpe ?? (s.kind === "match" ? MATCH_RPE : TRAIN_RPE)) / 12);
const name = (sport, s) => s.kind === "training" ? `${sport[0].toUpperCase()}${sport.slice(1)} training` : `Match ${s.home === false ? "at" : "vs"} ${s.opponent || "?"}`;

/** every session with its minutes, load and whether it is over. now: local time "YYYY-MM-DDTHH:MM:SS" */
export function teamSessions(team, now) {
  return (team?.sessions || []).map(s => {
    const min = minutes(s), end = s.start ? Number(s.start.slice(0, 2)) * 60 + Number(s.start.slice(3)) + min : 1439, clock = Number(now.slice(11, 13)) * 60 + Number(now.slice(14, 16)), today = now.slice(0, 10);
    return { ...s, key: keyOf(s), sport: team.sport, title: name(team.sport, s), min, load: loadOf(s), estimate: s.load === undefined, done: !s.skipped && (s.date < today || (s.date === today && clock >= end)) };
  }).sort((a, b) => a.date + (a.start || "") < b.date + (b.start || "") ? -1 : 1);
}
/** into the state: what is over counts as done, the rest as planned. There is no recording, so a session counts until the athlete says otherwise */
export function addTeam(T, now) {
  if (!T.team?.sessions?.length) return T;
  T.teamDays = teamSessions(T.team, now); const row = (s, method) => ({ date: s.date, sport: s.sport, load: s.load, method, activity_id: "", note: `${s.title}${s.estimate ? " (estimate)" : ""}` }), on = T.teamDays.filter(s => !s.skipped && s.load > 0);
  T.daily = [...T.daily, ...on.filter(s => s.done).map(s => ({ ...row(s, "rpe"), team: true }))].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  T.planned = [...T.planned, ...on.filter(s => !s.done).map(s => row(s, "planned"))]; return T;
}
/** the team sessions of a week that take place */
export const teamWeek = (T, mon) => (T.teamDays || []).filter(s => !s.skipped && monday(s.date) === mon);
/** average weekly load that is left for the coach's own sessions: the team takes its part first, but never less than those sessions were */
export function roomBeside(T, mon, rows, avg) {
  const here = teamWeek(T, mon).reduce((a, s) => a + s.load, 0); if (!here) return avg;
  return Math.max(avg - here, rows.filter(r => !r.team).reduce((a, r) => a + Number(r.load), 0) / 3);
}

/** the document after a save: sessions are joined by date and kind, null clears a field. Gives {team} or {errors} */
export function mergeTeam(old, { sport, sessions = [], weekly = null, remove = [] }) {
  const E = [], team = { sport: sport ?? old?.sport, sessions: [] }, by = new Map((old?.sessions || []).map(s => [keyOf(s), s]));
  if (!/^[a-z][a-z ]{2,20}$/.test(team.sport || "")) E.push("sport: one name in small letters, such as volleyball");
  if (!Array.isArray(sessions) || sessions.length > 200) return { errors: ["sessions must be a list of at most 200"] }; if (!Array.isArray(remove)) return { errors: ["remove must be a list of keys"] };
  const time = t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t), int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, text = v => typeof v === "string" && v.length <= 300;
  const OK = { start: time, min: v => int(v, 10, 480), sets: v => int(v, 1, 5), rpe: v => int(v, 1, 10), load: v => typeof v === "number" && v >= 0 && v < 600, opponent: text, place: text, set_scores: text, note: text, home: v => typeof v === "boolean", skipped: v => typeof v === "boolean", result: v => /^\d-\d$/.test(v) };
  const HOW = { start: "HH:MM", min: "10 to 480", sets: "sets the athlete played, 1 to 5 (did not play: skipped true)", rpe: "1 to 10", load: "0 to 600", result: '"3-1", the athlete\'s own team first', home: "true or false", skipped: "true or false" };
  for (const k of remove) if (!by.delete(k)) E.push(`${k} is not there. A key is <date>:training or <date>:match`);
  if (weekly) {
    const { day, start, min, from, to, except = [] } = weekly;
    if (!int(day, 1, 7) || !isDate(from) || !isDate(to) || to < from || to > plus(from, 400) || (start !== undefined && !time(start)) || (min !== undefined && !OK.min(min)) || !Array.isArray(except)) E.push("weekly: {day: 1 (Monday) to 7, start: HH:MM, min, from, to, except: [dates]}, at most 400 days");
    else for (let d = plus(from, (day - 1 - weekday(from) + 7) % 7); d <= to; d = plus(d, 7)) if (!except.includes(d) && !by.has(d + ":training")) by.set(d + ":training", { date: d, kind: "training", ...(start ? { start } : {}), ...(min ? { min } : {}), weekly: true });
  }
  for (const s of sessions) {
    if (!s || !isDate(s.date) || !["training", "match"].includes(s.kind)) { E.push(`a session needs date (YYYY-MM-DD) and kind (training or match): ${JSON.stringify(s)}`); continue; }
    const k = keyOf(s), was = by.get(k), x = { ...was, ...s }; if (was) delete x.weekly;   // touched by hand: it stays, also when a match comes on that day
    for (const [f, v] of Object.entries(s)) { if (v === null) delete x[f]; else if (!FIELDS[f]) E.push(`${k}: ${f} does not exist. Possible: ${Object.keys(FIELDS).join(", ")}`); else if (OK[f] && !OK[f](v)) E.push(`${k}: ${f} must be ${HOW[f] || "a text of at most 300 characters"}`); }
    if (x.kind === "match" && !x.opponent) E.push(`${k}: a match needs an opponent`); by.set(k, x);
  }
  if (E.length) return { errors: E };
  for (const [k, s] of by) if (s.weekly && by.has(s.date + ":match")) by.delete(k);   // a match on the training evening takes its place
  team.sessions = [...by.values()].sort((a, b) => keyOf(a) < keyOf(b) ? -1 : 1); return { team };
}
