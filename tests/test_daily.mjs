// The daily planning: always seven days ahead, a week that grows day by day, limits that stay honest.
import { demo, sessions as S } from './demo_db.mjs'; import { modules, report } from './d1.mjs'; import { fakeGarmin, jwt } from './garmin_fake.mjs';
const use = modules(), C = await use('coach.js'), D = await use('docs.js'), { ok, refuses, end } = report('daily'), G = fakeGarmin(), env = demo(), doc = p => JSON.parse(env.DB.raw.prepare('SELECT body FROM docs WHERE path=?').get(p)?.body ?? 'null');
await D.kvSet(env, 'garmin_tokens', JSON.stringify({ di_token: jwt(9e4), di_refresh_token: 'r', di_client_id: 'c' })); await C.saveSetup(env, { config: { auto_plan: true } });
const base = globalThis.Date; let shift = 0; globalThis.Date = class extends base { constructor(...a) { if (a.length) super(...a); else super(base.now() + shift); } static now() { return base.now() + shift; } };
const add = (d, n) => new base(base.parse(d) + n * 864e5).toISOString().slice(0, 10), W = (mon, f = () => []) => [0, 1, 2, 3, 4, 5, 6].map(i => add(mon, i)).map(date => ({ date, sessions: f(date) }));
// the demo plans further ahead: take next week out, as after a season's start
const plan = doc('plan'); plan.days = plan.days.filter(d => d.date < '2027-03-15'); env.DB.raw.prepare("UPDATE docs SET body=? WHERE path='plan'").run(JSON.stringify(plan));
const go = (week, days, o = {}) => C.planWeek(env, { week, days, summary: 'One day further, all easy', changes: ['One day added'], log: { decision: 'Go on' }, ...o }), keepAll = async (mon, extra = {}) => { const w = await C.week(env, mon, false, true); return W(mon, d => [...w.planned_now.filter(p => p.date === d).map(p => ({ keep: p.key })), ...(extra[d] || [])]); };
const B = [{ id: 'block-2027-03-22', text: 'Start the next block?', options: [{ label: 'Yes', approves: 'new_block' }, { label: 'No' }] }];
// Wednesday 10 March: up to Wednesday 17
let w = await C.week(env, '2027-03-15', false, true); ok('Wednesday plans up to next Wednesday', w.until === '2027-03-17' && !w.growing, w.until); const lim0 = w.limits;
ok('further is refused', (await go('2027-03-15', W('2027-03-15', d => d === '2027-03-18' ? [S.run] : []))).errors?.some(x => /too far ahead: plan up to 2027-03-17/.test(x)));
ok('a hard start of the week is refused, also when the week is not complete', (await go('2027-03-15', W('2027-03-15', d => d <= '2027-03-16' ? [{ ...S.bike, load: 480 }] : []))).errors?.some(x => /fitness would rise/.test(x)));
let r = await go('2027-03-15', W('2027-03-15', d => d === '2027-03-16' ? [S.run] : []), { questions: B }); const has = () => doc('plan').days.filter(d => d.date >= '2027-03-15').map(d => d.date.slice(8)).join();
ok('Monday to Wednesday are in the plan, the days after it are open', r.id && has() === '15,16,17', [r, has()]); ok('on Garmin', G.on().join() === '2027-03-16 AEC · Run · easy', G.on());
// a day later
shift = 864e5; w = await C.week(env, '2027-03-15', false, true); ok('the day after: one day further, and the limits are those of a whole week, not of the half that is there', w.until === '2027-03-18' && w.growing && w.limits.minutes === lim0.minutes && w.approved_week === null, [w.until, w.limits, lim0]);
r = await go('2027-03-15', await keepAll('2027-03-15', { '2027-03-18': [S.bike] })); ok('a training is added, the others stay', r.id && has() === '15,16,17,18' && G.on().length === 2 && !doc('baseline:2027-03-15'), [r, has(), G.on()]);
await C.undo(env, r.id); ok('and can be undone', has() === '15,16,17' && G.on().length === 1, has());
let p = await C.propose(env, { week: '2027-03-15', summary: 'A ride on Wednesday as well', reason: 'x', changes: [{ op: 'add', date: '2027-03-17', session: S.bike }] }); await C.apply(env, p.id); ok('a change in the chat does not fill the open days', has() === '15,16,17', has());
// the running week
shift = 0; w = await C.week(env, '2027-03-10', false, true); const last = w.planned_now.filter(q => q.date > '2027-03-10' && q.session.sport === 'run' && !q.test).at(-1); ok('the running week says what was done', w.did.length > 0 && w.can_change_from === '2027-03-11', [w.did.length, w.can_change_from]);
const days = (await keepAll('2027-03-08')).map(d => ({ ...d, sessions: d.sessions.map(s => s.keep === last.key ? { ...S.run, duration_min: 30, load: 25, steps: [{ ...S.run.steps[0], dur: '30 min' }], exec: [{ k: 'work', s: 1800, hr: [134, 146] }] } : s) }));
r = await go('2027-03-08', days, { questions: undefined }); ok('a session becomes shorter', r.id && doc('plan').days.flatMap(d => d.sessions).some(s => s.duration_min === 30 && s.title === S.run.title), r); ok('the week as it was approved is kept', doc('baseline:2027-03-08')?.days.length === 7);
r = await go('2027-03-08', await keepAll('2027-03-08', { '2027-03-13': [{ ...S.bike, duration_min: 400, load: 300 }] })); ok('more than the approved week is refused', r.errors?.some(x => /minutes planned/.test(x)), r);
// recovery now, not that of Monday
for (const d of ['2027-03-08', '2027-03-09', '2027-03-10']) env.DB.raw.prepare('UPDATE health SET hrv_weekly=30, hrv_lo=50, hrv_hi=70, rhr=75 WHERE date=?').run(d);
w = await C.week(env, '2027-03-10', false, true); ok('poor recovery of the last days counts at once', w.recovery === 'poor' && w.limits.no_hard.length === 3, [w.recovery, w.recovery_signs]); ok('the weekly rules did not change', (await C.week(env, '2027-03-10', true)).recovery !== 'poor');
// Sunday: the week is complete
shift = 4 * 864e5; w = await C.week(env, '2027-03-15', false, true); ok('on Sunday up to the next Sunday', w.until === '2027-03-21', w.until); r = await go('2027-03-15', await keepAll('2027-03-15')); w = await C.week(env, '2027-03-15', false, true); ok('then the week is complete', r.id && has() === '15,16,17,18,19,20,21' && !w.growing && w.approved_week, [r, has()]);
// questions stay
const Q = [...B, { id: 'move-long', text: 'Is Saturday better?', options: [{ label: 'Yes' }] }]; await go('2027-03-15', await keepAll('2027-03-15'), { questions: Q }); await go('2027-03-15', await keepAll('2027-03-15')); ok('a question stays on the form the next day', JSON.parse(await D.kvGet(env, 'questions:2027-03-15')).length === 2);
end();
