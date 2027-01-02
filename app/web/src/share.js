// The shared homepage: a link that works without a login (docs/cloud.md). Cloudflare Access lets /s/* through, so everything here is public for whoever has the link.
// Nothing is passed on as it is: every field that goes out is named below. Notes, pain, reports, names of places, weight and laps never do, and the body data only when the athlete ticked it.
import { kvGet, kvSet, nowIso } from "./docs.js";
import { monday, plus } from "./pmc.js";

const pick = (o, ks) => Object.fromEntries(ks.filter(k => o?.[k] !== undefined && o[k] !== null).map(k => [k, o[k]])), half = v => Math.round(v * 2) / 2;
const read = async env => JSON.parse((await kvGet(env, "share")) || "null"), secret = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replace(/\+/g, "-").replace(/\//g, "_");
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", ...HEAD } });
const HEAD = { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "referrer-policy": "no-referrer" };

/** for the owner, behind the login: look, make or change, stop */
export async function shareSettings(req, env, url) {
  let s = await read(env);
  if (req.method === "PUT") { const b = await req.json().catch(() => ({})); s = { token: s?.token || secret(), body: b.body === true, at: s?.at || nowIso() }; await kvSet(env, "share", JSON.stringify(s)); }
  else if (req.method === "DELETE") { await env.DB.prepare("DELETE FROM kv WHERE k='share'").run(); s = null; }
  else if (req.method !== "GET") return json({ error: "Not possible" }, 405);
  return json(s ? { url: `${url.origin}/s/${s.token}/`, body: s.body, at: s.at } : { url: null });
}

const step = s => s.repeat ? { repeat: s.repeat, steps: (s.steps || []).map(step) } : pick(s, ["name", "dur", "target", "zone"]);
/** data.js, without what is not on the homepage. The steps of a workout only for this and next week */
export function sharedData(D, today, body) {
  const from = monday(today), to = plus(from, 13), race = r => pick(r, ["priority", "name", "date"]);
  return {
    updated: D.updated, cloud: true, shared: { body }, athlete: pick(D.athlete, ["name"]), coach_name: null, place: D.place ? { lat: half(D.place.lat), lon: half(D.place.lon), tz: D.place.tz } : null, moves_host: null, routes: false,
    goal: race(D.goal), races: (D.races || []).map(race), block: { name: "", note: "" }, thresholds: {}, zones: {}, nutrition_plan: {}, links: [], drills: {}, decisions: [],
    days: D.days.map(d => ({ date: d.date, sessions: d.sessions.map(s => ({ ...pick(s, ["sport", "title", "duration_min", "load", "distance", "purpose"]), steps: d.date >= from && d.date <= to ? (s.steps || []).map(step) : [] })) })),
    team: D.team?.map(t => pick(t, ["key", "date", "sport", "kind", "title", "start", "min", "load", "home", "result", "done"])),
  };
}
export const sharedSeason = S => ({
  ...pick(S, ["start", "course", "sketch", "range"]), race: pick(S.race, ["date", "name", "short", "sub", "text"]), phases: (S.phases || []).map(p => pick(p, ["from", "to", "name", "label", "text"])),
  checkpoints: (S.checkpoints || []).map(c => pick(c, ["date", "title", "sub", "sport", "test", "big"])),
  suggested: Object.fromEntries(Object.entries(S.suggested || {}).map(([k, w]) => [k, { source: "", items: w.items.map(i => pick(i, ["date", "sport", "title", "min", "distance", "target", "after"])) }])),
});
const NAMES = { swim: "Swim", bike: "Ride", run: "Run", strength: "Strength" }, kind = a => NAMES[a.sport] || (a.type_key ? a.type_key.replace(/_/g, " ").replace(/^./, c => c.toUpperCase()) : "Activity");
/** the load as the owner's page estimates it (estLoad in model.js), worked out here because the thresholds and the heart rate stay here */
const load = (a, z) => { const h = (a.duration_s || 0) / 3600, p = a.norm_power || a.avg_power, r = a.sport === "bike" && p && z.ftp ? p / z.ftp : a.sport !== "strength" && a.avg_hr && z.lthr ? a.avg_hr / z.lthr : null; return h && r ? Math.round(h * r * r * 100) : a.training_load; };
/** the activities, all of them (the longest one can be from before the season), get a number of their own: the one of Garmin leads to Garmin, and their names say where they were */
export function sharedState(s, z, body) {
  const no = new Map(), acts = s.activities.map((a, i) => { no.set(String(a.id), i + 1); return { id: i + 1, name: kind(a), ...pick(a, ["date", "sport", "duration_s", "moving_s", "distance_m", ...(body ? ["avg_hr"] : [])]), training_load: load(a, z) }; });
  return { owner: false, activities: acts, matches: Object.fromEntries(Object.entries(s.matches).filter(([k]) => no.has(k)).map(([k, v]) => [no.get(k), v])), moves: s.moves, courses: {}, routes: {}, last_sync: s.last_sync, sync_error: null };
}
export const sharedHealth = h => ({ days: h.days.map(d => pick(d, ["date", "hrv", "hrv_weekly", "hrv_lo", "hrv_hi", "rhr", "sleep_s", "readiness"])) });

const FILE = /^(?:(?:fonts|lib)\/)?[\w-]+(?:\.[\w-]+)*\.(?:js|css|webp|woff2|json)$/, NOT = /^(?:reports|leaderboard)\b/;
/** /s/<token>/…  from: { data, pmc, season, state, health } give the answers of the owner's page */
export async function shared(req, env, url, from) {
  const none = () => new Response("This link does not work any more.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", ...HEAD } });
  const m = /^\/s\/([\w-]{32})(\/.*)?$/.exec(url.pathname); if (!m || !["GET", "HEAD"].includes(req.method)) return none();
  const f = m[2]?.slice(1), file = q => env.ASSETS.fetch(new Request(new URL(q, url.origin), { headers: pick({ "if-none-match": req.headers.get("if-none-match") }, ["if-none-match"]) })), script = (n, o) => new Response(`window.${n} = ${JSON.stringify(o).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ")};\n`, { headers: { "content-type": "text/javascript; charset=utf-8", ...HEAD } });
  if (f === "reports.js") return script("REPORTS", null);
  const live = ["", undefined, "data.js", "pmc.js", "season.js", "api/state", "api/health"].includes(f);
  if (!live) return FILE.test(f) && !NOT.test(f) ? file("/" + f + url.search) : none();   // the program itself: the same for everybody, and in the public repo
  const s = await read(env); if (!s || s.token !== m[1]) return none();
  if (f === undefined) return new Response(null, { status: 302, headers: { location: url.pathname + "/", ...HEAD } });
  if (f === "") { const r = await env.ASSETS.fetch(new Request(new URL("/", url.origin))); return new Response(r.body, { status: r.status, headers: { "content-type": "text/html; charset=utf-8", ...HEAD } }); }
  if (f === "api/health") return json(s.body ? sharedHealth(await from.health()) : { days: [] });
  if (f === "pmc.js") return script("COACH_PMC", await from.pmc());
  if (f === "season.js") return script("COACH_SEASON", sharedSeason(await from.season()));
  return f === "data.js" ? script("COACH_DATA", sharedData(await from.data(), from.today(), s.body)) : json(sharedState(await from.state(), (await from.data()).thresholds || {}, s.body));
}
