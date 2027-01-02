// The load model of skills/adaptive-endurance-coach/scripts/pmc.py in JavaScript: fitness (CTL), fatigue (ATL) and form (TSB).
// tests/test_rules.mjs keeps the two equal.
export const SPORTS = ["swim", "bike", "run", "strength", "other"];
const DAY = 864e5, utc = s => Date.parse(s + "T00:00:00Z");
export const plus = (s, n) => new Date(utc(s) + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((utc(b) - utc(a)) / DAY);
export const isDate = s => typeof s === "string" && /^\d{4}-\d\d-\d\d$/.test(s) && !Number.isNaN(utc(s)) && plus(s, 0) === s;
export const weekday = s => (new Date(utc(s)).getUTCDay() + 6) % 7;   // Monday = 0
export const monday = s => plus(s, -weekday(s));

/** Python's round(): a tie goes to the even neighbour */
export function round(x, n = 0) {
  const p = 10 ** n, tie = x * 2 ** (n + 1);
  if (Number.isInteger(tie) && Math.abs(tie % 2) === 1) { const lo = Math.floor(x * p); return (lo % 2 === 0 ? lo : lo + 1) / p; }
  return Number(x.toFixed(n));
}
const sum = a => a.reduce((x, y) => x + y, 0), mean = a => sum(a) / a.length;

/** rows {date, sport, load} -> {date: {sport: load}} */
export function readLoads(rows) {
  const days = {};
  for (const r of rows || []) {
    const load = Number(r.load); if (!isDate(r.date) || r.load === "" || r.load == null || !Number.isFinite(load)) continue;
    const s = SPORTS.includes(r.sport) ? r.sport : "other", d = days[r.date] ??= {}; d[s] = (d[s] || 0) + load;
  }
  return days;
}
export function compute(actual, planned, seedCtl, seedAtl, today) {
  const all = [...Object.keys(actual), ...Object.keys(planned)].sort(); if (!all.length) return [];
  const last = Object.keys(planned).sort().pop(), end = last && last > today ? last : today;
  const kc = 1 - Math.exp(-1 / 42), ka = 1 - Math.exp(-1 / 7), rows = []; let ctl = seedCtl, atl = seedAtl;
  for (let t = utc(all[0]), stop = utc(end); t <= stop; t += DAY) {
    const d = new Date(t).toISOString().slice(0, 10), plan = d > today, src = (plan ? planned : actual)[d], per = {}; let load = 0;
    for (const s of SPORTS) { const v = src ? round(src[s] || 0, 1) : 0; per[s] = v; load += v; }
    const tsb = ctl - atl; ctl += (load - ctl) * kc; atl += (load - atl) * ka;   // form = yesterday's fitness minus yesterday's fatigue
    rows.push({ date: d, load: round(load, 1), ctl: round(ctl, 1), atl: round(atl, 1), tsb: round(tsb, 1), planned: plan, ...per });
  }
  return rows;
}
export function summarize(rows) {
  const past = rows.filter(r => !r.planned); if (!past.length) return {};
  const cur = past.at(-1), loads = past.map(r => r.load), l7 = loads.slice(-7), l28 = loads.slice(-28), ago = past.length >= 8 ? past.at(-8).ctl : null;
  const m7 = mean(l7), sd = l7.length > 1 ? Math.sqrt(mean(l7.map(x => (x - m7) ** 2))) : 0, mono = sd > 0 ? m7 / sd : null, next = rows.filter(r => r.planned);
  return {
    as_of: cur.date, history_days: past.length, ctl: cur.ctl, atl: cur.atl, tsb: cur.tsb, ramp_7d: ago === null ? null : round(cur.ctl - ago, 1),
    acwr: l28.length >= 21 && mean(l28) > 0 ? round(m7 / mean(l28), 2) : null, monotony_7d: mono ? round(mono, 2) : null, strain_7d: mono ? round(sum(l7) * mono) : null,
    load_7d: round(sum(l7), 1), load_7d_by_sport: Object.fromEntries(SPORTS.map(s => [s, round(sum(past.slice(-7).map(r => r[s])), 1)])),
    projection_end: next.at(-1) || null, low_confidence: past.length < 42,
  };
}
