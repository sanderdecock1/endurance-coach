// Coach's rules: turns plan + Garmin data into short, honest messages. Pure functions, no DOM (tested in tools/test_brain.js).
(function (root) {
  const DAY = 864e5, dt = s => new Date(s + 'T12:00:00Z');
  const add = (s, n) => new Date(+dt(s) + n * DAY).toISOString().slice(0, 10), diff = (a, b) => Math.round((dt(b) - dt(a)) / DAY);
  const monday = s => add(s, -((dt(s).getUTCDay() + 6) % 7));
  const mean = a => a.length ? a.reduce((t, v) => t + v, 0) / a.length : null, ok = v => v !== null && v !== undefined;
  const pct = (a, p) => { a = a.slice().sort((x, y) => x - y); return a[Math.round((a.length - 1) * p)]; };
  const hm = m => { m = Math.round(m); return m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}` : `${m} min`; };
  const NAME = { swim: 'swim', bike: 'ride', run: 'run', strength: 'strength session', other: 'session' };

  // ---- this morning's body signals, each against your own normal range
  function signals(days, today) {
    const by = Object.fromEntries((days || []).map(d => [d.date, d])), at = n => by[add(today, -n)] || {};
    const last = (k, max = 2) => { for (let n = 0; n <= max; n++) if (ok(at(n)[k])) return { v: at(n)[k], n }; return null; };
    const hist = (k, from, to) => { const a = []; for (let n = from; n <= to; n++) if (ok(at(n)[k])) a.push(at(n)[k]); return a; };
    const out = [], when = n => n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`;
    const put = (k, name, unit, x, band, bad, sub, f, scale = 1) => {
      if (!x) return;
      const v = x.v * scale, dots = hist(k === 'hrv_weekly' ? 'hrv' : k, 1, 14).map(d => d * scale);
      let st = 'ok', word = 'Normal';
      if (!band) { st = 'info'; word = 'Learning your normal range'; }
      else if (v < band[0]) [st, word] = bad === 'lo' ? ['watch', 'Below normal'] : ['ok', 'Lower than usual'];
      else if (v > band[1]) [st, word] = bad === 'hi' ? ['watch', 'Above normal'] : ['ok', 'Higher than usual'];
      out.push({ k, name, unit, v, text: f(v), lo: band?.[0], hi: band?.[1], dots, st, word, sub, n: x.n });
    };
    const own = (k, s = 1) => { const a = hist(k, 1, 28); return a.length >= 10 ? [pct(a, .1) * s, pct(a, .9) * s] : null; };
    const r0 = v => String(Math.round(v)), r1 = v => v.toFixed(1);
    const w = last('hrv_weekly'), b = w && at(w.n);
    if (w) put('hrv_weekly', 'Heart rate variability', 'ms', w, ok(b.hrv_lo) && ok(b.hrv_hi) ? [b.hrv_lo, b.hrv_hi] : null, 'lo', '7-night average', r0);
    let x = last('rhr'); put('rhr', 'Resting heart rate', 'bpm', x, own('rhr'), 'hi', x && when(x.n), r0);
    x = last('sleep_s'); put('sleep_s', 'Sleep', 'h', x, own('sleep_s', 1 / 3600), 'lo', x && (x.n ? when(x.n) : 'last night'), r1, 1 / 3600);
    x = last('readiness'); put('readiness', 'Training readiness', '/100', x, own('readiness'), 'lo', x && `Garmin, ${when(x.n)}`, r0);
    return out;
  }
  function recovery(sig) {
    const flags = sig.filter(s => s.st === 'watch'), rd = sig.find(s => s.k === 'readiness' && s.n === 0);
    const level = !sig.length || sig.every(s => s.n > 1) ? 'unknown' : flags.length >= 2 || (rd && rd.v < 35) ? 'low' : flags.length ? 'watch' : 'good';
    const known = sig.filter(s => s.st !== 'info').length;
    const text = !sig.length ? 'No Garmin health data yet.' : !flags.length ? (known === sig.length ? `All ${sig.length} signals look normal.` : 'Nothing stands out.')
      : `${known - flags.length} of ${known} signals look good. Keep an eye on your ${flags.map(f => f.name.toLowerCase()).join(' and ')}.`;
    return { level, flags, text };
  }

  // ---- light weeks: match what was done to the coach's suggestions, on any day of that week.
  // `after`: he chose this day in the chat at that moment, so what he had done before it is not this session
  function suggested(season, mon, acts, taken = new Set()) {
    const w = season?.suggested?.[mon]; if (!w) return null;
    const free = acts.filter(a => a.date >= mon && a.date <= add(mon, 6) && !taken.has(a.id)), used = new Set();
    const items = w.items.map(i => ({ ...i, a: null }));
    for (const pass of [0, 1]) for (const i of items) {
      if (i.a) continue;
      const c = free.filter(a => a.sport === i.sport && !used.has(a.id) && (a.date === i.date || (pass && (!i.after || (a.start_local || a.date) > i.after)))).sort((p, q) => Math.abs(diff(p.date, i.date)) - Math.abs(diff(q.date, i.date)) || p.date.localeCompare(q.date))[0];
      if (c) { i.a = c; used.add(c.id); }
    }
    return { source: w.source, items, done: items.filter(i => i.a).length };
  }

  const HARD = new Set(['ss', 'z4', 'z5', 'test']);
  const flat = st => (st || []).flatMap(s => s.repeat ? flat(s.steps) : [s]);
  const isTest = s => flat(s.steps).some(x => x.zone === 'test'), isHard = s => isTest(s) || flat(s.steps).filter(x => HARD.has(x.zone) && !/stride/i.test(x.name)).length > 1;

  // ---- the message at the top of Today
  function brief({ today, sessions = [], doneKeys = new Set(), extras = [], isPlanDay = false, rec, next, sugg, title }) {
    const left = sessions.filter(s => !doneKeys.has(s.key)), did = extras.length + sessions.length - left.length, L = rec.level;
    const xmas = /-12-2[45]$/.test(today) ? ' Merry Christmas.' : '';
    const why = rec.flags.length ? `Your ${rec.flags.map(f => f.name.toLowerCase()).join(' and ')} ${rec.flags.length > 1 ? 'are' : 'is'} outside your normal range` : '';
    if (left.length) {
      const names = left.map(title), hard = left.some(isHard), mins = left.reduce((t, s) => t + (s.duration_min || 0), 0);
      const head = left.length === 1 ? names[0] : left.length === 2 ? left.map(s => NAME[s.family || s.sport]).join(', then ').replace(/^./, c => c.toUpperCase()) : `${left.length} sessions today`;
      if (L === 'low' && hard) return { head: 'Take it easier', lead: `${why || 'Your readiness is low'}, and today's plan is hard. Swap it for an easy session, or move it to another day this week.`, tone: 'low' };
      if (L === 'low') return { head, lead: `${hm(mins)} planned. ${why || 'Your readiness is low'}, so keep it truly easy and stop early if it feels wrong.`, tone: 'low' };
      if (L === 'watch') return { head, lead: `${hm(mins)} planned. ${why}. ${hard ? 'Warm up well and only go hard if you feel good.' : 'Easy is fine, just keep it easy.'}`, tone: 'watch' };
      return { head, lead: `${hm(mins)} planned${did ? ', the rest is done' : ''}. ${L === 'private' ? '' : L === 'unknown' ? 'No recovery data yet today, so go by feel.' : 'Your body looks ready, so go as planned.'}`, tone: 'good' };
    }
    if (did) return { head: 'Done for today', lead: `${did > 1 ? `${did} sessions are` : 'Your session is'} in. ${why ? `${why}, so rest is the right choice.` : 'Eat, drink and rest well.'}${xmas}`, tone: 'done' };
    if (isPlanDay) return { head: 'Rest day', lead: `Nothing planned, on purpose. ${why ? `${why}, so use it well.` : 'This is when you get fitter.'}${xmas}`, tone: 'rest' };
    const s = sugg?.items.find(i => !i.a && i.date === today);
    if (s) return { head: s.title, lead: `A suggestion, not a must. ${s.target ? s.target + '.' : ''}${L === 'low' ? ` ${why || 'Your readiness is low'}, so skipping it is fine.` : ''}${xmas}`, tone: L };
    return { head: 'A free day', lead: `${next ? `Next up: ${next}.` : 'Nothing is planned.'}${why ? ` ${why}, so take it easy.` : ''}${xmas}`, tone: 'rest' };
  }

  // ---- weeks and hours
  function weeks({ season, acts, planDays, sugg, today }) {
    const n = Math.max(...season.phases.map(p => p.to)) + 1, now = monday(today), P = {}, A = {};
    for (const d of planDays) for (const s of d.sessions || []) { const m = monday(d.date); P[m] = (P[m] || 0) + (s.duration_min || 0) / 60; }
    for (const a of acts) { const m = monday(a.date); A[m] = (A[m] || 0) + (a.duration_s || 0) / 3600; }
    return [...Array(n)].map((_, i) => {
      const start = add(season.start, i * 7), p = P[start], a = A[start] || 0, ph = season.phases.find(q => i >= q.from && i <= q.to), sg = season.suggested?.[start], sh = sg ? sg.items.reduce((t, x) => t + (x.min || 0), 0) / 60 : null;
      let h, kind, label;
      if (start < now) { h = a; kind = 'done'; label = p ? `${hm(a * 60)} of ${hm(p * 60)} planned` : `${hm(a * 60)} done`; }
      else { const plan = p ?? sh ?? season.sketch[i] ?? 0; h = Math.max(plan, start === now ? a : 0); kind = start === now ? 'now' : p ? 'plan' : sg ? 'suggested' : 'sketch';
        label = p ? `${hm(p * 60)} planned` : sg ? `about ${Math.round(sh)} h suggested` : (season.range[i] || `about ${Math.round(plan)} h`); if (start === now) label = `${hm(a * 60)} done, ${label}`; }
      return { i, start, h: Math.round(h * 100) / 100, done: a, planned: p ?? null, kind, label, phase: ph };
    });
  }
  function ramp(W, today) {
    const full = W.filter(w => w.kind === 'done').slice(-6), base = mean(full.map(w => w.h)), next = W.find(w => w.start > today && w.planned && diff(today, w.start) <= 21);
    if (!base || full.length < 3 || !next) return null;
    const r = next.planned / base; return { base, next, ratio: r, steep: r >= 1.4 && next.planned - base >= 1.5, n: full.length };
  }

  // ---- things worth saying out loud (most important first)
  function headsUp({ season, acts, today, W, fmt, comments, owner }) {
    const out = [], lastOf = sp => acts.filter(a => a.sport === sp && a.date <= today).map(a => a.date).sort().pop();
    for (const c of season.checkpoints.filter(c => c.test && c.date >= today && diff(today, c.date) <= 21)) {
      const l = lastOf(c.sport), gap = l ? diff(l, today) : null, d = diff(today, c.date);
      if (gap === null || gap >= 21) out.push({ id: 'test-' + c.sport, head: `${c.title} ${d ? `in ${d} day${d === 1 ? '' : 's'}` : 'today'}. Last ${NAME[c.sport]}: ${gap === null ? 'none this season' : gap + ' days ago'}.`,
        text: `An all-out test after a long break is hard on your body and gives a poor result. ${d ? `Do one easy ${NAME[c.sport]} before ${fmt(c.date)}` : 'Start easy and stay controlled'}${c.sport === 'swim' ? ', and stop if your shoulder aches' : ''}.` });
    }
    const r = ramp(W, today);
    if (r?.steep) out.push({ id: 'ramp', head: r.ratio >= 1.9 && r.ratio < 2.3 ? 'Your training is about to double.' : 'A big step up is coming.', text: `You averaged ${hm(r.base * 60)} a week over the last ${r.n} full weeks. The week of ${fmt(r.next.start)} asks for ${hm(r.next.planned * 60)}. Talk it through with your coach before then.`, go: '#race' });
    if (owner && comments) { const p = acts.filter(a => diff(a.date, today) <= 7 && a.date <= today).map(a => ({ a, c: comments['act:' + a.id] })).filter(x => x.c?.pain >= 4).pop();
      if (p) out.push({ id: 'pain', head: `You logged pain ${p.c.pain} out of 10.`, text: `That was on ${fmt(p.a.date)}. If it's still there, skip hard and long runs and tell your coach in the check-in.`, go: '#checkin' }); }
    return out;
  }

  // ---- what seems to affect your body: average of clearly different days, only when there is enough data
  function links(days, acts, today) {
    const by = Object.fromEntries((days || []).map(d => [d.date, d])), first = acts.map(a => a.date).sort()[0], L = {}, out = [];
    for (const a of acts) L[a.date] = (L[a.date] || 0) + (a.training_load || 0);
    const corr = p => { const x = mean(p.map(q => q[0])), y = mean(p.map(q => q[1])); let a = 0, b = 0, c = 0; for (const [u, v] of p) { a += (u - x) * (v - y); b += (u - x) ** 2; c += (v - y) ** 2; } return b && c ? a / Math.sqrt(b * c) : 0; };
    const split = (p, t) => { p = p.slice().sort((a, b) => a[0] - b[0]); const k = Math.floor(p.length / 3); return [p.slice(0, k), p.slice(-k)].map(g => mean(g.map(q => q[1]))); };
    const test = (id, p, o) => { if (p.length < 24) return; const r = corr(p), [lo, hi] = split(p); out.push({ id, r, n: p.length, lo, hi, d: hi - lo, seen: Math.abs(r) * Math.sqrt(p.length) >= 2.1, /* about 1 in 28 by chance */ ...o }); };
    const pairs = (x, y) => Object.keys(by).filter(d => d < today).map(d => [x(d), y(by[add(d, 1)] || {})]).filter(p => ok(p[0]) && ok(p[1]));
    if (first) test('load', pairs(d => d >= first ? (L[d] || 0) : null, n => n.hrv), { a: 'Lightest days', b: 'Hardest days', what: 'HRV the night after', unit: 'ms', title: 'Hard training' });
    test('stress', pairs(d => by[d].stress, n => n.rhr), { a: 'Calmest days', b: 'Most stressful days', what: 'resting heart rate the next day', unit: 'bpm', title: 'Daily stress' });
    test('sleep', Object.values(by).filter(d => ok(d.sleep_s) && ok(d.hrv)).map(d => [d.sleep_s / 3600, d.hrv]), { a: 'Shortest nights', b: 'Longest nights', what: 'HRV that night', unit: 'ms', title: 'Sleep length' });
    const wd = {}; for (const d of Object.values(by)) if (ok(d.sleep_s)) (wd[dt(d.date).getUTCDay()] = wd[dt(d.date).getUTCDay()] || []).push(d.sleep_s / 3600);
    const nights = Object.entries(wd).filter(([, v]) => v.length >= 6).map(([k, v]) => ({ day: (+k + 6) % 7, h: mean(v), n: v.length })); // morning of day k = night after the day before
    return { rows: out, nights: nights.length === 7 ? nights : null };
  }

  // ---- running: is easy easy, and how fast are you for the same effort?
  function runs(acts, flatEq, easy) {
    const R = acts.filter(a => a.sport === 'run' && a.avg_hr && a.distance_m > 2500).map(a => { const t = a.moving_s || a.duration_s, fe = flatEq(a.distance_m, a.elev_gain, a.elev_loss ?? a.elev_gain); return { id: a.id, date: a.date, km: a.distance_m / 1000, hr: a.avg_hr, pace: t / a.distance_m * 1000, flat: t / fe * 1000, same: t / fe * 1000 * a.avg_hr / easy }; });
    const inEasy = R.filter(r => r.hr <= easy).length, k = Math.min(5, Math.floor(R.length / 2)), a = k >= 3 ? mean(R.slice(0, k).map(r => r.same)) : null, b = k >= 3 ? mean(R.slice(-k).map(r => r.same)) : null;
    return { R, inEasy, k, first: a, last: b, change: a && b ? b - a : null };
  }

  // ---- all swum, ridden and run kilometres as a trip through real cities (straight lines between them)
  function trip(season, acts) {
    const S = season.trip.stops, rad = Math.PI / 180, seg = (a, b) => { const p = (b[1] - a[1]) * rad, q = (b[2] - a[2]) * rad, h = Math.sin(p / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(q / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
    const at = [0]; for (let i = 1; i < S.length; i++) at.push(at[i - 1] + seg(S[i - 1], S[i]));
    const by = {}; for (const a of acts) if (['swim', 'bike', 'run'].includes(a.sport) && a.date >= season.start) by[a.sport] = (by[a.sport] || 0) + (a.distance_m || 0) / 1000;
    const km = Object.values(by).reduce((t, v) => t + v, 0), total = at[at.length - 1], laps = Math.floor(km / total), pos = km % total, i = Math.max(0, at.findIndex(v => v > pos) - 1), f = (pos - at[i]) / (at[i + 1] - at[i]);
    return { km, total, by, at, laps, pos, next: S[i + 1][0], toNext: at[i + 1] - pos, prev: S[i][0], lat: S[i][1] + f * (S[i + 1][1] - S[i][1]), lon: S[i][2] + f * (S[i + 1][2] - S[i][2]) };
  }
  const api = { add, diff, monday, mean, hm, signals, recovery, suggested, brief, weeks, ramp, headsUp, links, runs, trip, isTest, isHard, flat };
  if (typeof module !== 'undefined') module.exports = api; else root.Brain = api;
})(this);
