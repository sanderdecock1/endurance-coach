// A stand-in for Cloudflare D1 on Node's own SQLite, with the real schema. For the tests only.
import { DatabaseSync } from 'node:sqlite'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const web = path.join(path.dirname(fileURLToPath(import.meta.url)), '../app/web');
export function d1() {
  const db = new DatabaseSync(':memory:'); db.exec(fs.readFileSync(path.join(web, 'schema.sql'), 'utf8')); const stats = { queries: 0, batches: 0 };
  // ?1 ?2 count by number and ? in order, the same as D1. Node's SQLite does not take values for ?1 in order, so they are written out
  const plain = r => r && { ...r }, go = (s, how) => { stats.queries++; const num = [...s.sql.matchAll(/\?(\d+)/g)].map(m => m[1] - 1), st = db.prepare(s.sql.replace(/\?\d+/g, '?')), a = (num.length ? num.map(i => s.args[i]) : s.args).map(v => v === undefined ? (() => { throw new Error('D1_TYPE_ERROR: undefined'); })() : typeof v === 'boolean' ? Number(v) : v);
    if (how === 'first') return plain(st.get(...a)) ?? null; if (/^\s*(SELECT|WITH)|RETURNING/i.test(s.sql)) return { results: st.all(...a).map(plain), meta: {} }; const r = st.run(...a); return { results: [], meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; };
  const make = (sql, args = []) => ({ sql, args, bind: (...a) => make(sql, a), first: async () => go({ sql, args }, 'first'), all: async () => go({ sql, args }), run: async () => go({ sql, args }) });
  return { raw: db, stats, prepare: sql => make(sql), batch: async l => { stats.batches++; db.exec('BEGIN'); try { const r = l.map(s => go(s)); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } } };
}
/** the modules of the Worker, as ES modules in a temporary folder */
export function modules() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ec_web_')); fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}'); for (const f of fs.readdirSync(path.join(web, 'src'))) fs.copyFileSync(path.join(web, 'src', f), path.join(tmp, f));
  return f => import(pathToFileURL(path.join(tmp, f)));
}
export function report(name) { let bad = 0; const ok = (n, c, m = '') => { bad += !c; console.log((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : '  -> ' + JSON.stringify(m))); };
  const refuses = async (n, f, re) => { try { const r = await f(); ok(n, false, r ?? 'no error'); } catch (e) { ok(n, re.test(e.message), e.message); } }; return { ok, refuses, end: () => { console.log(name + ':', bad ? bad + ' failed' : 'all fine'); process.exit(bad ? 1 : 0); } }; }
