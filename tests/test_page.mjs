// The dashboard straight from the database against the files that the Python builders make, for the invented triathlete, the runner and somebody on day one.
import { demo, today, thisYear } from './demo_db.mjs'; import { modules, report } from './d1.mjs'; import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { fileURLToPath } from 'url'; import { isDeepStrictEqual as eq } from 'util';
const use = modules(), P = await use('page.js'), D = await use('docs.js'), { ok, end } = report('page'), drills = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../app/library/swim_drills.json'), 'utf8'));
const load = (t, n) => { const w = {}; vm.runInNewContext(t, { window: w }); return JSON.parse(JSON.stringify(w[n])); };
function where(a, b, p = '') { if (eq(a, b)) return null; if (a && b && typeof a === 'object' && typeof b === 'object') for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const w = where(a[k], b[k], p + '.' + k); if (w) return w; } return `${p}: js ${JSON.stringify(a)?.slice(0, 200)} | py ${JSON.stringify(b)?.slice(0, 200)}`; }
for (const who of ['triathlete', 'runner', 'fresh']) {
  const env = demo(who), T = await D.loadState(env), site = f => fs.readFileSync(path.join(env.dir, 'site', f), 'utf8'), cmp = (n, js, py) => { const w = where(js, py); ok(`${who}: ${n}`, !w, w); };
  cmp('season', load(P.seasonJs(T), 'COACH_SEASON'), load(site('season.js'), 'COACH_SEASON')); cmp('fitness', load(P.pmcJs(T, today, 32), 'COACH_PMC'), load(site('pmc.js'), 'COACH_PMC'));
  const a = load(P.dataJs(T, drills, thisYear + '-03-10T10:00:00'), 'COACH_DATA'), b = load(site('data.js'), 'COACH_DATA'); ok(`${who}: says it runs in the cloud`, a.cloud === true); for (const o of [a, b]) for (const k of ['updated', 'cloud', 'routes', 'moves_host', 'readiness']) delete o[k]; cmp('plan, food, zones and drills', a, b);
}
ok('text can not break out of the script', !P.seasonJs({ season: { x: '</script>' }, suggested: {} }).includes('</script>'));
end();
