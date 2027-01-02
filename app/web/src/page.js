// The files of the dashboard that depend on the athlete, straight from the database: data.js, pmc.js and season.js.
// The JavaScript twin of build_dashboard.py, pmc.py and build_season.py: the same numbers (tests/test_page.mjs).
import { compute, plus, readLoads, round, summarize } from "./pmc.js";
const SPORTS = ["swim", "bike", "run", "strength", "other"], js = (name, o) => `window.${name} = ${JSON.stringify(o).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ")};\n`, sum = a => a.reduce((x, y) => x + y, 0);

function drillTags(steps, LIB, used) {
  for (const st of steps) {
    if ("repeat" in st) { drillTags(st.steps, LIB, used); continue; }
    const text = `${st.name || ""} | ${st.target || ""}`.toLowerCase(); let ids = LIB.filter(([, , re]) => re.test(text)).map(([k]) => k);
    if (ids.includes("sculling")) ids = ids.filter(i => i !== "pull_buoy"); if (ids.includes("kick_board")) ids = ids.filter(i => i !== "six_kick_switch");
    if (ids.length) { st.drills = ids; for (const [k, v] of LIB) if (ids.includes(k)) used[k] = v; }
  }
}
/** drills: library/swim_drills.json. now: local time "YYYY-MM-DDTHH:MM:SS". moves: the 3D exercises (moves.js), null = none. Changes T.plan (adds food, drills and exercises) */
export function dataJs(T, drills, now, moves = null) {
  const CF = T.config, plan = T.plan, { ftp: FTP, lthr: LT, easy_hr: [E0, E1], threshold_pace: TP, css: CSS } = plan.thresholds, KG = CF.weight_kg, AGE = Number(now.slice(0, 4)) - CF.birth_year;
  const PRO = CF.protein_g || round(1.8 * KG), FAT = CF.fat_g || round(KG), BASE = round((10 * KG + 6.25 * CF.height_cm - 5 * AGE + (CF.sex === "male" ? 5 : -161)) * 1.2);   // Mifflin-St Jeor, a day without training
  const kcalOf = s => s.sport === "bike" ? (FTP ? 0.036 * FTP * s.load : 9 * s.duration_min) : s.sport === "run" ? KG * (s.duration_min / 6) : s.sport === "swim" ? 150 * (Number(String(s.distance ?? "2000").replace(/\D/g, "")) || 2000) / 1000 : s.sport === "strength" ? 4.5 * s.duration_min * .9 : 5 * s.duration_min;
  const LIB = Object.entries(drills || {}).filter(([k]) => k !== "_about").map(([k, v]) => [k, v, new RegExp(`(?<![a-z])(${v.aliases.map(a => a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![a-z])`)]), used = {};
  for (const day of plan.days) {
    const ss = day.sessions; for (const s of ss) { if (s.sport === "swim") drillTags(s.steps || [], LIB, used); if (s.sport === "strength") moves?.tag(s.steps); }
    const team = (T.teamDays || []).filter(x => x.date === day.date && !x.skipped);
    let kcal = BASE + sum(ss.map(kcalOf)) + sum(team.map(x => 5 * x.min)); const carbs = Math.max((kcal - PRO * 4 - FAT * 9) / 4, 3.5 * KG), g = carbs / KG; kcal = PRO * 4 + FAT * 9 + carbs * 4;
    day.nutrition = { kcal: round(kcal / 10) * 10, carbs_g: round(carbs / 10) * 10, carb_g_per_kg: round(g, 1), protein_g: PRO, fat_g: FAT, day_type: !ss.length && !team.length ? "Rest" : g >= 7 ? "Heavy" : g >= 4.5 ? "Moderate" : "Easy" };
    const f = ss.filter(s => s.fueling).map(s => `${s.title.split(" — ")[0]}: ${s.fueling}`); if (f.length) day.nutrition.in_session = f.join("; ");
  }
  return js("COACH_DATA", {
    updated: now.slice(0, 16).replace("T", " "), cloud: true, athlete: { name: CF.name }, coach_name: CF.coach_name ?? null, place: CF.place ?? null, moves_host: moves ? "/" : null, routes: false,
    goal: CF.goal, races: CF.races?.length ? CF.races : [{ priority: "A", ...CF.goal }], block: { name: plan.block, note: (FTP ? `Targets use FTP ${FTP} W, ` : "Targets use ") + `LTHR ${LT}, easy-run HR ≤${E1}.` }, thresholds: { ftp: FTP, lthr: LT, threshold_pace: TP },
    zones: { bike: FTP ? `Z1 <${round(FTP * .55)} W · Z2 ${round(FTP * .65)}–${round(FTP * .72)} W · SS ${round(FTP * .88)}–${round(FTP * .92)} W · FTP ${FTP} W` : "FTP: set after the bike test", run: `Easy HR ${E0}–${E1} · Threshold HR ${LT} (~${TP}/km)`, swim: CSS ? `CSS ${CSS} per 100 m` : "CSS: set after the swim test" },
    nutrition_plan: { goal: CF.nutrition_goal || "Maintain / performance", bodyweight_kg: KG }, links: [{ label: "PB leaderboard", href: "leaderboard.html", icon: "🏆" }, { label: "Weekly reports", href: "reports.html", icon: "📋" }],
    days: plan.days, drills: Object.fromEntries(Object.entries(used).map(([k, v]) => [k, Object.fromEntries(["name", "how", "focus", "tip"].map(q => [q, v[q]]))])), decisions: T.decisions,
    team: T.teamDays?.filter(x => !x.skipped).map(({ key, date, sport, kind, title, start, min, load, opponent, home, place, result, set_scores, note, done }) => ({ key, date, sport, kind, title, start, min, load, opponent, home, place, result, set_scores, note, done })),
  });
}
export function pmcJs(T, today, seed = 0) {
  const rows = compute(readLoads(T.daily.filter(r => r.date <= today)), readLoads(T.planned.filter(r => r.date > today)), seed, seed, today); if (!rows.some(r => !r.planned)) return js("COACH_PMC", null);
  const cut = plus(today, -180); return js("COACH_PMC", { summary: summarize(rows), series: rows.filter(r => r.date >= cut) });
}
export function seasonJs(T) {
  const { _about, ...S } = T.season, weeks = {};
  for (const [mon, w] of Object.entries(T.suggested).sort()) {
    const items = w.items || []; if (items.some(x => !SPORTS.includes(x.sport) || !/^\d{4}-\d\d-\d\d$/.test(x.date || "") || !x.title)) continue;   // a broken suggestion never stops the dashboard
    weeks[mon] = { source: w.source || "", items: items.map(x => Object.fromEntries(["date", "sport", "title", "min", "distance", "target", "note", "after"].filter(k => x[k]).map(k => [k, x[k]]))) };
  }
  return js("COACH_SEASON", { ...S, suggested: weeks });
}
export const SETUP_PAGE = `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Coach</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1622;color:#fff;font:18px/1.55 system-ui,sans-serif}main{width:min(460px,88vw)}h1{font-size:30px;line-height:1.2;margin:0 0 12px}a.b{display:inline-block;margin-top:10px;padding:12px 18px;border-radius:12px;background:#ffce6b;color:#0b1622;font-weight:700;text-decoration:none}</style>
<main><h1>Your coach is ready for the first talk</h1><p>You are signed in. The dashboard appears here as soon as your coach knows you and your goal.</p><p>Open Claude and say: “Help me set up my coach.”</p><a class="b" href="https://claude.ai/new" target="_blank" rel="noopener">Open Claude</a></main></html>`;
