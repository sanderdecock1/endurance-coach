// A stand-in for Garmin Connect: the calendar and the workouts, behind the real web addresses. For the tests only.
export const jwt = (s = 3600, n = '') => 'x.' + Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + s, n })).toString('base64url') + '.y';
export function fakeGarmin() {
  const G = { workouts: new Map(), cal: new Map(), log: [], tokens: 0, next: 900, fail: null, delay: 0, ftp: 250 }, reply = (o, status = 200) => new Response(o === null ? null : JSON.stringify(o), { status });
  G.on = () => [...G.cal.values()].map(x => `${x.date} ${G.workouts.get(x.workoutId)?.workoutName}`).sort();
  globalThis.fetch = async (url, o = {}) => {
    const u = new URL(url), m = o.method || 'GET', p = u.pathname, body = typeof o.body === 'string' ? JSON.parse(o.body) : null; await new Promise(r => setTimeout(r, G.delay));
    if (u.host === 'diauth.garmin.com') { G.tokens++; return reply({ access_token: jwt(3600, String(G.tokens)), refresh_token: 'r' + G.tokens }); }
    if (u.host !== 'connectapi.garmin.com') throw new Error('unexpected address ' + url);
    G.log.push(`${m} ${p}`); const bad = G.fail?.(m, p, G.log.length); if (bad) return new Response('', { status: bad }); let q;
    if (p.startsWith('/biometric-service/')) return reply({ functionalThresholdPower: G.ftp });
    if (m === 'POST' && p === '/workout-service/workout') { const w = { ...body, workoutId: ++G.next }; G.workouts.set(w.workoutId, w); return reply(w); }
    if ((q = p.match(/^\/workout-service\/workout\/(\d+)$/))) { const w = G.workouts.get(+q[1]); if (!w) return reply({}, 404); if (m === 'DELETE') { G.workouts.delete(+q[1]); return reply(null, 204); } return reply(w); }
    if ((q = p.match(/^\/workout-service\/schedule\/(\d+)$/))) { if (m === 'POST') { const id = ++G.next; G.cal.set(id, { id, workoutId: +q[1], date: body.date }); return reply({ workoutScheduleId: id }); } if (m === 'DELETE') { G.cal.delete(+q[1]); return reply(null, 204); } }
    if ((q = p.match(/^\/calendar-service\/year\/(\d+)\/month\/(\d+)$/))) { const ym = `${q[1]}-${String(+q[2] + 1).padStart(2, '0')}`; return reply({ calendarItems: [...G.cal.values()].filter(x => x.date.startsWith(ym)).map(x => ({ ...x, itemType: 'workout', title: G.workouts.get(x.workoutId)?.workoutName })) }); }
    return reply({}, 404);
  };
  return G;
}
