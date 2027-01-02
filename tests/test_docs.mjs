// The documents of the coach in D1: save, history, undo, one at a time.
import { d1, modules, report } from './d1.mjs'; const D = await modules()('docs.js'), { ok, refuses, end } = report('docs'), env = { DB: d1() }, q = s => env.DB.raw.prepare(s).all().map(r => ({ ...r }));
const T0 = await D.loadState(env, []); ok('an empty database gives the empty start', T0.plan.days.length === 0 && T0.config.coach_name === 'Coach Puckie' && T0.daily.length === 0);
env.DB.stats.batches = 0; const a = await D.save(env, { kind: 'setup', summary: 'First' }, { config: { name: 'A' }, plan: { days: [] }, profile: 'Runs' }); ok('three documents are one batch', env.DB.stats.batches === 1 && q('SELECT * FROM docs').length === 3);
const b = await D.save(env, { kind: 'setup', summary: 'Second' }, { config: { name: 'B' } }); ok('the state has the new one', (await D.loadState(env, [])).config.name === 'B');
await refuses('undo is refused when a later change stands on it', () => D.canUndo(env, a), /Change 2 \(Second\).*Undo that one first/);
await D.canUndo(env, b); await D.restore(env, b); ok('undo gives the document back', (await D.loadState(env, [])).config.name === 'A'); await refuses('twice is refused', () => D.canUndo(env, b), /it is undone/);
await D.canUndo(env, a); await D.restore(env, a); ok('after that the first one can go too, and what was not there is gone', q('SELECT * FROM docs').length === 0); await refuses('an unknown change', () => D.canUndo(env, 99), /no change 99/);
try { await D.save(env, { kind: 'x', summary: 'Broken' }, { config: { name: 'C' } }, [env.DB.prepare('INSERT INTO nowhere VALUES(1)')]); } catch { } ok('all or nothing', q('SELECT * FROM docs').length === 0 && q('SELECT * FROM history').length === 0);
ok('the athlete\'s own clock', D.localNow('Europe/Brussels', new Date('2027-01-05T23:30:00Z')) === '2027-01-06T00:30:00', D.localNow('Europe/Brussels', new Date('2027-01-05T23:30:00Z')));
let inside = 0, most = 0; const job = async () => { most = Math.max(most, ++inside); await new Promise(r => setTimeout(r, 30)); inside--; return 1; };
const two = await Promise.allSettled([D.withLock(env, 'p', 60, job), D.withLock(env, 'p', 60, job)]); ok('the second one is refused while the first is busy', two.filter(x => x.status === 'fulfilled').length === 1 && most === 1, two);
await Promise.all([D.withLock(env, 'p', 60, job), D.withLock(env, 'p', 60, job, { wait: 5 })]); ok('or waits its turn', most === 1); env.DB.raw.exec("UPDATE kv SET v='1' WHERE k='lock:p'"); ok('a lock of a run that was cut off ends', await D.withLock(env, 'p', 60, job) === 1);
await D.withLock(env, 'p', 60, async () => { throw new Error('x'); }).catch(() => { }); ok('and an error lets it go', await D.withLock(env, 'p', 60, job) === 1);
end();
