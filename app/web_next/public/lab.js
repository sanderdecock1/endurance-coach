// The sums behind "race your old self", "did you hold it" and the race simulator. Pure functions, no DOM (tested in tests/test_race.cjs).
(function (root) {
  const G = 9.81, mean = a => a.reduce((t, v) => t + v, 0) / a.length;

  // ---- one run as a line: time, distance (hills counted or not) and heart rate, from its laps
  function track(laps, flatEq, hills) {
    const P = [{ t: 0, d: 0, km: 0 }], L = []; let t = 0, d = 0, km = 0;
    for (const l of laps || []) { if (!(l.d > 0) || !(l.t > 0)) continue; const e = hills ? flatEq(l.d, l.eg, l.el) : l.d; L.push({ t0: t, d0: d, t: l.t, d: e, real: l.d, hr: l.hr || null }); t += l.t; d += e; km += l.d; P.push({ t, d, km }); }
    const at = s => { s = Math.max(0, Math.min(t, s)); const l = L.find(q => s <= q.t0 + q.t) || L[L.length - 1]; return l ? { d: l.d0 + (s - l.t0) / l.t * l.d, hr: l.hr, i: L.indexOf(l) } : { d: 0, hr: null, i: 0 }; };
    const when = m => { const l = L.find(q => m <= q.d0 + q.d + 1e-6) || L[L.length - 1]; return l ? l.t0 + Math.min(1, (m - l.d0) / l.d) * l.t : 0; };
    const hrTo = s => { let a = 0, b = 0; for (const l of L) { const w = Math.max(0, Math.min(s, l.t0 + l.t) - l.t0); if (w && l.hr) { a += l.hr * w; b += w; } } return b ? a / b : null; };
    return { L, t, d, km, at, when, hrTo };
  }
  function duel(a, b, flatEq, hills) { // a = this run, b = the older one, over the distance both covered
    const A = track(a, flatEq, hills), B = track(b, flatEq, hills), D = Math.min(A.d, B.d); if (!(D > 500)) return null;
    const ta = A.when(D), tb = B.when(D), ha = A.hrTo(ta), hb = B.hrTo(tb), pa = ta / D * 1000, pb = tb / D * 1000;
    // pace each run would have had at the average heart rate of the two; negative = faster now
    const h = ha && hb ? (ha + hb) / 2 : null, same = h ? pa * ha / h - pb * hb / h : null;
    return { A, B, D, ta, tb, ha, hb, pa, pb, dt: ta - tb, dh: h ? ha - hb : null, same, gapAt: s => A.at(Math.min(s, ta)).d - B.at(Math.min(s, tb)).d };
  }
  const place = n => String(n || '').replace(/\s*(Hardlopen|Running|Run)\s*$/i, '').trim();
  function twin(runs, id) { // the most comparable earlier run: same place and about the same distance, older is better
    const me = runs.find(r => r.id === id); if (!me) return null; const day = s => +new Date(s + 'T12:00:00Z') / 864e5;
    return runs.filter(r => r.id !== id && r.date < me.date && r.distance_m > 2500).map(r => ({ r, s: Math.abs(Math.log(r.distance_m / me.distance_m)) * 3 + (place(r.name) === place(me.name) ? 0 : .5) - Math.min(60, day(me.date) - day(r.date)) / 200 })).sort((p, q) => p.s - q.s)[0]?.r || null;
  }
  // ---- did speed per heartbeat hold up? first km is warm-up, then first half against second half
  function drift(laps, flatEq) {
    const L = (laps || []).filter(l => l.d >= 900 && l.t > 0 && l.hr).slice(1); if (L.length < 4) return null; const k = Math.floor(L.length / 2);
    const half = q => { const t = q.reduce((s, l) => s + l.t, 0), d = q.reduce((s, l) => s + flatEq(l.d, l.eg, l.el), 0), hr = q.reduce((s, l) => s + l.hr * l.t, 0) / t; return { pace: t / d * 1000, hr, ef: d / t / hr }; };
    const a = half(L.slice(0, k)), b = half(L.slice(-k)); return { a, b, pct: (a.ef / b.ef - 1) * 100, dhr: b.hr - a.hr, dp: b.pace - a.pace };
  }

  // ---- your race. Riding speed from watts, weight, air and climbing. The climbs are spread over steep (5%) and rolling (2%) roads.
  function bike(watts, m, climb, km = 180, cda = .31) {
    if (!km) return 0; climb = Math.min(climb, km * 14); // more climbing than this does not fit the road
    const rho = 1.13, crr = .0042, eff = .975, s = climb / 2 / .05, r = climb / 2 / .02, flat = km * 1000 - 2 * s - 2 * r, seg = [[s, .05, 1.15], [r, .02, 1.08], [flat, 0, 1], [r, -.02, .9], [s, -.05, .55]];
    const v = (p, gr) => { let a = .5, b = 30; for (let i = 0; i < 40; i++) { const x = (a + b) / 2; (.5 * rho * cda * x * x + m * G * (crr + gr)) * x > p * eff ? b = x : a = x; } return Math.min(a, 16.7); };
    let T = 0, k = 1; for (let n = 0; n < 12; n++) { T = 0; let W = 0; for (const [d, gr, f] of seg) { const t = d / v(watts * k * f, gr); T += t; W += t * watts * k * f; } k *= watts / (W / T); } return T;
  }
  function race(o, c) { // o: swim s/100 m, watts, run s/km. c: { kg, climb, t1, t2, start, swim_m, bike_km, run_km }
    const { swim_m = 3800, bike_km = 180, run_km = 42.195 } = c, swim = swim_m / 100 * o.swim, ride = bike(o.watts, c.kg + 11, c.climb, bike_km), run = run_km * o.run, legs = [['swim', 'Swim', swim], ['t1', 'Change', c.t1], ['bike', 'Bike', ride], ['t2', 'Change', c.t2], ['run', 'Run', run]].map(l => ({ k: l[0], name: l[1], s: l[2] })), total = legs.reduce((t, l) => t + l.s, 0);
    let t = 0; for (const l of legs) { l.at = t; t += l.s; }
    return { legs, total, swim, ride, run, kmh: bike_km / ride * 3600, burn: Math.round((o.watts * ride / 1000 + c.kg * run_km + 1000) / 100) * 100, carbs: Math.round((80 * ride / 3600 + 60 * run / 3600) / 10) * 10 };
  }
  // a race with only running. o: run s/km (the average), split: how much slower the second half is, in s/km. Up and down again costs 2 m for every metre climbed, as in flatEq
  function runRace(o, c) {
    const km = c.run_km + 2 * Math.min(c.climb || 0, c.run_km * 60) / 1000, a = o.run - (o.split || 0) / 2, b = o.run + (o.split || 0) / 2, at = f => km * (Math.min(f, .5) * a + Math.max(0, f - .5) * b), total = at(1), eat = total > 9000 ? 60 : total > 4500 ? 40 : 0;
    return { km, total, at, half: at(.5), eat, carbs: Math.round(eat * total / 36000) * 10 };
  }
  const predict = (thr, km) => 3600 * Math.pow(km * thr / 3600, 1.06) / km; // Riegel: threshold pace (s/km) is what you hold for about an hour, longer is slower
  function solve(goal, base, c, lim) { // same effort more or less in all three sports until the goal time fits
    const cl = (v, [a, b]) => Math.max(a, Math.min(b, v)), at = e => ({ swim: cl(base.swim / (1 + e * .5), lim.swim), watts: cl(base.watts * (1 + e), lim.watts), run: cl(base.run / (1 + e), lim.run) }); let a = -.5, b = .8;
    for (let i = 0; i < 40; i++) { const e = (a + b) / 2; race(at(e), c).total > goal ? a = e : b = e; } const o = at((a + b) / 2); return { swim: Math.round(o.swim), watts: Math.round(o.watts), run: Math.round(o.run) };
  }
  const api = { track, duel, twin, place, drift, bike, race, runRace, predict, solve, mean };
  if (typeof module !== 'undefined') module.exports = api; else root.Lab = api;
})(this);
