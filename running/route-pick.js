// Which three loops fit this workout? Same rules on the site and for the coach in the chat (tools/routes/pick_cli.js). Data: routes-run.json, routes-bike.json (tools/routes/make_routes.py).
(function (root) {
  const dec = p => { const o = []; let i = 0, la = 0, lo = 0; const n = () => { let s = 0, r = 0, b; do { b = p.charCodeAt(i++) - 63; r |= (b & 31) << s; s += 5; } while (b >= 32); return r & 1 ? ~(r >> 1) : r >> 1; }; while (i < p.length) { la += n(); lo += n(); o.push([la / 1e5, lo / 1e5]); } return o; };
  const dist = (a, b) => Math.hypot((a[0] - b[0]) * 111200, (a[1] - b[1]) * 111320 * Math.cos(a[0] * Math.PI / 180));
  // what the workout asks for. speed = usual km/h outdoors on the bike
  const flat = L => (L || []).flatMap(s => s.repeat ? flat(s.steps) : [s]);
  function need(s, speed) {
    const t = `${s.title || ''} ${s.time_hint || ''}`, sport = s.sport; if (sport !== 'run' && sport !== 'bike') return null;
    if (/indoor|trainer|treadmill|zwift|erg\b|track|binnen|loopband/i.test(t.replace(/indoors? (or|\/) outdoors?|outdoors? (or|\/) indoors?|flat route or track/ig, ''))) return null;
    const Z = flat(s.steps).map(x => x.zone), test = Z.includes('test') || /\btest\b/i.test(s.title || ''), hills = /hill|heuvel|climb/i.test(s.title || ''), hard = !hills && !test && flat(s.steps).filter(x => ['ss', 'z4', 'z5'].includes(x.zone) && !/stride/i.test(x.name || '')).length > 1;
    const m = String(s.distance || '').match(/(\d+(?:[.,]\d+)?)\s*km/i), min = +s.duration_min || 0, v = sport === 'bike' ? speed || 27 : test || hard ? 10.4 : 9.4, km = m ? +m[1].replace(',', '.') : min / 60 * v; if (!km) return null;
    return { sport, km, min: min || km / v * 60, given: !!m, kind: test ? 'test' : hills ? 'hills' : hard ? 'hard' : 'easy' };
  }
  const cells = r => r._c || (r._c = (() => { const P = dec(r.p), o = new Set(); for (let i = 1; i < P.length; i++) { const n = Math.ceil(dist(P[i - 1], P[i]) / 40) || 1; for (let j = 0; j <= n; j++) { const f = j / n; o.add(Math.round((P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f) * 1112) + ',' + Math.round((P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f) * 702)); } } return o; })());
  const same = (a, b) => { const A = cells(a), B = cells(b); let n = 0; for (const c of A) if (B.has(c)) n++; return n / Math.min(A.size, B.size); };
  // three loops that differ: one that fits best, one on familiar roads, one on new roads. wish = flat | hilly | known | new | quiet: all three that way
  function pick(R, { sport, km, kind = 'easy', wish = '', skip = [] }) {
    const no = new Set(skip), all = R.filter(r => r.s === sport); let L = [], w = Math.max(sport === 'run' ? .6 : 2.5, km * .06); for (let i = 0; i < 5 && L.length < 9; i++, w *= 1.4) L = all.filter(r => !no.has(r.id) && Math.abs(r.km - km) <= w);
    const hill = r => r.up / r.km, base = r => r.q - 3 * Math.abs(r.km - km) / km, fam = r => r.fam / 100 + (r.me ? .4 : 0), k = sport === 'run' ? .09 : .06;
    const by = { flat: r => base(r) - 2 * k * hill(r), hilly: r => base(r) + 2 * k * hill(r), known: r => base(r) + 1.1 * fam(r), new: r => base(r) - 1.1 * fam(r), quiet: r => base(r) - (r.busy + r.li / r.km * 20) / 25 };
    by.fit = kind === 'hills' ? by.hilly : kind === 'easy' ? r => base(r) - k * hill(r) : r => base(r) - 1.6 * k * hill(r) - r.li / r.km * .25; // hard work: even and without stops
    const got = []; for (const f of wish ? [by[wish], by[wish], by[wish]] : [by.fit, by.known, by.new]) { const S = L.filter(r => !got.includes(r)).sort((a, b) => f(b) - f(a)); let hit; for (const lim of [.45, .6, .75, 1.01]) if ((hit = S.find(r => got.every(g => same(r, g) < lim)))) break; if (hit) got.push(hit); }
    // a label only says what is true between these three, and each label is used once
    const used = new Set(), least = (r, f) => got.length > 1 && got.every(g => g === r || f(r) < f(g)), T = [['me', r => r.me], ['flat', r => least(r, hill) && kind !== 'hills'], ['known', r => r.fam >= 40 && least(r, g => -g.fam)], ['new', r => r.fam <= 45 && least(r, g => g.fam)], ['hilly', r => least(r, g => -hill(g))], ['free', r => r.free >= 15 && least(r, g => -g.free)], ['quiet', r => least(r, g => g.busy)]];
    return got.map(r => { const t = T.find(([n, f]) => !used.has(n) && f(r)); if (t) used.add(t[0]); return { r, why: t ? t[0] : r === got[0] && !wish ? 'fit' : '' }; });
  }
  const WHY = { fit: () => 'Best fit overall', me: r => r.me.n > 1 ? `Your own loop, done ${r.me.n} times` : 'Your own loop, done before', flat: () => 'Flattest of the three', known: () => 'Most roads you know', new: () => 'Mostly new roads', hilly: () => 'Most climbing', free: () => 'Most car-free paths', quiet: () => 'Least traffic' };
  const why = q => q.why ? WHY[q.why](q.r) : '';
  function name(r) { const v = r.via || [], a = r.s === 'run' && v.length > 2 ? [v[0], v[v.length - 1]] : v; if (a.length) return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]; const P = dec(r.p), h = P[0], y = P.reduce((t, p) => t + p[0] - h[0], 0) * 1.58, x = P.reduce((t, p) => t + p[1] - h[1], 0); return 'Loop to the ' + ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][(Math.round(Math.atan2(x, y) / (Math.PI / 4)) + 8) % 8]; }
  const side = r => name({ ...r, via: [] }).replace('Loop to the ', '') + ' side';
  const api = { dec, dist, need, pick, why, name, side, same }; if (typeof module === 'object') module.exports = api; else root.RoutePick = api;
})(this);
