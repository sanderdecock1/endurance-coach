// The rules in JavaScript (app/web/src) against the Python ones: the same facts, the same limits, the same words. make_cases.py makes the cases.
import { execFile } from 'child_process'; import { isDeepStrictEqual as eq, promisify } from 'util'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ec_rules_')), src = path.join(here, '../app/web/src'); fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}'); for (const f of fs.readdirSync(src)) fs.copyFileSync(path.join(src, f), path.join(tmp, f));
const use = f => import(pathToFileURL(path.join(tmp, f))), P = await use('pmc.js'), R = await use('rules.js'), X = await use('change.js');
const run = promisify(execFile), files = process.argv[2] ? [process.argv[2]] : await Promise.all(['triathlete', 'runner'].map(async w => { const f = path.join(tmp, w + '.json'); await run(process.env.PYTHON || 'python3', [path.join(here, 'make_cases.py'), f, w]); return f; }));
let bad = 0; const plain = o => JSON.parse(JSON.stringify(o));
function where(a, b, p = '') { if (eq(a, b)) return null; if (a && b && typeof a === 'object' && typeof b === 'object') for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const w = where(a[k], b[k], p + '.' + k); if (w) return w; } return `${p}: js ${JSON.stringify(a)?.slice(0, 300)} | py ${JSON.stringify(b)?.slice(0, 300)}`; }
for (const S of files.flatMap(f => JSON.parse(fs.readFileSync(f)).sets)) {
  const T = S.state, n = {}, t = (kind, c, js, py) => { const s = n[kind] ??= { ok: 0, bad: [] }; const w = where(plain(js), py); w ? s.bad.push(`${c.ex || ''} ${c.mon || ''} ${JSON.stringify(c.prop?.changes || '')?.slice(0, 120)} ${w}`) : s.ok++; };
  for (const c of S.context) t('context', c, R.context(T, S.ex[c.ex], c.mon, c.now), c.out);
  for (const c of S.check) t('check', c, R.check(c.prop, R.context(T, S.ex[c.ex], c.mon, c.now), T), c.out);
  for (const c of S.facts) t('facts', c, X.weekFacts(T, S.ex[c.ex], c.mon, c.now, 'my legs are really very tired today'), c.out);
  for (const c of S.change) { const r = X.checkChange(c.prop, X.weekFacts(T, S.ex[c.ex], c.mon, c.now, 'my legs are really very tired today'), T); t('change', c, { card: r.card, moves: r.moves, out: r.errors }, { card: c.card, moves: c.moves, out: c.out }); }
  for (const c of S.workout) t('workout', c, R.workout(c.s, c.s, c.ftp), c.out);
  for (const c of S.pmc) { const cut = (rows, f) => P.readLoads(rows.filter(f)), r = P.compute(cut(T.daily, r => r.date <= c.today), cut(T.planned, r => r.date > c.today), 32, 32, c.today); t('pmc', c, { r, s: P.summarize(r) }, { r: c.rows, s: c.summary }); }
  for (const [k, s] of Object.entries(n)) { bad += s.bad.length; console.log(`${s.bad.length ? 'FAIL' : 'ok  '} ${S.name}: ${k}, ${s.ok} equal${s.bad.length ? `, ${s.bad.length} not` : ''}`); s.bad.slice(0, 6).forEach(b => console.log('     ' + b)); }
}
console.log('rules:', bad ? bad + ' failed' : 'all fine'); process.exit(bad ? 1 : 0);
