// Charts: one axis each, nearest-point read-out on hover or tap, a table next to every important one.
window.Charts = (function () {
  const A = window.App, { esc, B, M, dm, short, clock, hm, S } = A, $ = s => document.querySelector(s);
  function chart(el, h, draw) {
    if (typeof el === 'string') el = $(el); const W = el?.clientWidth; if (!W) return; const r = draw(W, h); if (!r) return;
    el.innerHTML = `<svg height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(r.label)}">${r.svg}<g class="hv"></g></svg><div class="tip"></div>`;
    const sv = el.firstChild, hv = sv.querySelector('.hv'), tip = el.lastChild; if (!r.pts?.length) return;
    sv.onpointermove = sv.onpointerdown = e => { const b = sv.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top; let q, bd = 1e9; for (const p of r.pts) { const d = Math.hypot(p.x - mx, r.xonly ? 0 : p.y - my); if (d < bd) { bd = d; q = p; } }
      hv.innerHTML = (r.xonly ? `<path d="M${q.x} 8V${h - 22}" stroke="var(--mute)"/>` : '') + (q.dots || [q]).map(d => `<circle cx="${d.x ?? q.x}" cy="${d.y}" r="7" fill="none" stroke="var(--ink)" stroke-width="2"/>`).join(''); tip.textContent = q.t; tip.style.opacity = 1; const tw = tip.offsetWidth; tip.style.transform = `translate(${Math.max(0, Math.min(W - tw, q.x - tw / 2))}px,${q.y < 48 ? q.y + 16 : q.y - 44}px)`; };
    sv.onpointerleave = () => { hv.innerHTML = ''; tip.style.opacity = 0; };
  }
  // round axis steps; never outside [min,max] when a scale has hard ends
  function axis(lo, hi, n = 4, min = -Infinity, max = Infinity) { const raw = (hi - lo) / n || 1, m = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 5, 10].map(k => k * m).find(k => k >= raw), a = Math.max(min, Math.floor(lo / st) * st), b = Math.min(max, Math.ceil(hi / st) * st), t = []; for (let v = a; v <= b + st / 1e6; v += st) t.push(+v.toFixed(6)); return { a, b, t }; }
  const grid = (t, y, a, b, f = v => v) => t.map(v => `<path d="M${a} ${y(v)}H${b}" stroke="var(--hair)"/><text x="${a - 6}" y="${y(v) + 4}" text-anchor="end">${f(v)}</text>`).join('');
  const path = p => { let d = '', pen = 0; for (const q of p) { if (!q) { pen = 0; continue; } d += `${pen ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`; pen = 1; } return d; };

  const runs = (el, R, easy) => chart(el, 240, (W, H) => {
    if (!R.length) return null; const hr = R.map(r => r.hr), ax = axis(Math.min(easy[0], ...hr), Math.max(easy[1] + 8, ...hr), 4), a = 34, b = W - 12, d0 = R[0].date, span = Math.max(1, B.diff(d0, A.todayISO())), x = r => a + 8 + B.diff(d0, r.date) / span * (b - a - 16), y = v => 12 + (ax.b - v) / (ax.b - ax.a) * (H - 44);
    let s = `<rect x="${a}" y="${y(easy[1])}" width="${b - a}" height="${y(easy[0]) - y(easy[1])}" fill="var(--band)"/>` + grid(ax.t, y, a, b) + `<text class="k" x="${a + 8}" y="${y(easy[0]) - 8}">Easy, up to ${easy[1]} bpm</text>`;
    const pts = R.map(r => ({ x: x(r), y: y(r.hr), t: `${dm(r.date)}: ${r.km.toFixed(1)} km, ${clock(r.pace)}/km, ${Math.round(r.hr)} bpm` }));
    R.forEach((r, i) => s += Math.round(r.hr) <= easy[1] ? `<circle cx="${pts[i].x}" cy="${pts[i].y}" r="6" fill="var(--run)" stroke="var(--page)" stroke-width="2"/>` : `<circle cx="${pts[i].x}" cy="${pts[i].y}" r="5" fill="var(--page)" stroke="var(--run)" stroke-width="2.5"/>`);
    return { svg: s + `<text x="${a}" y="${H - 6}">${dm(d0)}</text><text x="${b}" y="${H - 6}" text-anchor="end">today</text>`, pts, label: `Average heart rate of ${R.length} runs against the easy limit of ${easy[1]}` };
  });
  const effort = (el, R) => chart(el, 230, (W, H) => {
    if (R.length < 3) return null; const v = R.map(r => r.same), lo = Math.floor(Math.min(...v) / 15) * 15, hi = Math.ceil(Math.max(...v) / 15) * 15, step = hi - lo > 75 ? 30 : 15, t = []; for (let q = lo; q <= hi; q += step) t.push(q);
    const a = 42, b = W - 12, d0 = R[0].date, span = Math.max(1, B.diff(d0, A.todayISO())), x = r => a + 8 + B.diff(d0, r.date) / span * (b - a - 16), y = q => 14 + (q - lo) / (hi - lo || 1) * (H - 48), pts = R.map(r => ({ x: x(r), y: y(r.same), t: `${dm(r.date)}: ${clock(r.same)}/km at ${A.Z.easy[1]} bpm (ran ${clock(r.flat)}/km flat, ${Math.round(r.hr)} bpm)` }));
    const av = R.map((r, i) => i < 2 ? null : [x(r), y(B.mean(R.slice(Math.max(0, i - 4), i + 1).map(q => q.same)))]);
    return { svg: grid(t, y, a, b, clock) + pts.map(p => `<circle cx="${p.x}" cy="${p.y}" r="5" fill="var(--soft)"/>`).join('') + `<path d="${path(av)}" fill="none" stroke="var(--run)" stroke-width="3"/><text x="${a}" y="${H - 6}">${dm(d0)}</text><text x="${b}" y="${H - 6}" text-anchor="end">today</text>`, pts, label: 'Estimated flat pace at the easy heart rate limit, per run' };
  });
  const wall = (el, W12) => chart(el, 230, (W, H) => {
    const n = W12.length, bw = W / n, base = H - 28, k = (base - 26) / Math.max(4, ...W12.map(w => Math.max(w.h, w.done))), pts = []; let s = `<path d="M0 ${base}H${W}" stroke="var(--ink)"/>`;
    const now = W12.findIndex(w => w.kind === 'now'), big = W12.reduce((m, w, i) => w.kind !== 'done' && w.h > (W12[m]?.h || 0) && i > now ? i : m, -1), fp = W12.findIndex(w => w.kind === 'plan');
    W12.forEach((w, i) => { const h = w.h * k, X = i * bw + 2, bx = bw - 4, sk = w.kind === 'sketch' || w.kind === 'suggested' || (w.kind === 'now' && w.planned === null);
      s += `<rect x="${X}" y="${base - h}" width="${bx}" height="${h}" fill="${w.kind === 'done' ? 'var(--line)' : sk ? 'none' : 'var(--soft)'}"${sk ? ' stroke="var(--mute)" stroke-dasharray="4 4"' : ''}/>`; if (w.kind === 'now' && w.done) s += `<rect x="${X}" y="${base - w.done * k}" width="${bx}" height="${w.done * k}" fill="var(--line)"/>`;
      if (i === 1 || i === now || i === fp && fp - now > 1) s += `<text x="${X}" y="${H - 8}"${i === now ? ' class="k"' : ''}>${i === now ? 'now' : dm(w.start)}</text>`; if (i === n - 1 && n - 1 - fp > 2) s += `<text x="${W}" y="${H - 8}" text-anchor="end">${dm(w.start)}</text>`;
      if (i === now - 1 || i === fp || i === big && Math.abs(big - fp) > 1) s += `<text class="k" x="${X + bx / 2}" y="${base - h - 8}" text-anchor="middle">${hm(w.h * 60)}</text>`; pts.push({ x: X + bx / 2, y: base - h, t: `Week of ${dm(w.start)}: ${w.label}` }); });
    return { svg: s, pts, xonly: true, label: 'Training hours per week, done and planned' };
  });
  const ctl = (el, R) => chart(el, 270, (W, H) => {
    if (R.length < 5) return null; const mx = Math.max(...R.map(r => r.ctl)), ax = axis(0, mx * 1.12, 3), a = 28, b = W - 8, n = R.length, x = i => a + i / (n - 1) * (b - a), y = v => 16 + (ax.b - v) / ax.b * (H - 46), nw = R.findIndex(r => r.planned) < 0 ? n - 1 : R.findIndex(r => r.planned) - 1, pk = R.slice(0, nw + 1).reduce((m, r, i) => r.ctl > R[m].ctl ? i : m, 0);
    let s = grid(ax.t, y, a, b) + `<path d="${path(R.slice(0, nw + 1).map((r, i) => [x(i), y(r.ctl)]))}" fill="none" stroke="var(--line)" stroke-width="3"/>` + (nw < n - 1 ? `<path d="${path(R.slice(nw).map((r, i) => [x(nw + i), y(r.ctl)]))}" fill="none" stroke="var(--line)" stroke-width="3" stroke-dasharray="3 5"/>` : '');
    const dot = (i, t, an) => s += `<circle cx="${x(i)}" cy="${y(R[i].ctl)}" r="6" fill="var(--line)" stroke="var(--page)" stroke-width="2"/><text class="k" x="${x(i)}" y="${y(R[i].ctl) - 14}" text-anchor="${an}">${t}</text>`;
    if (x(nw) - x(pk) > 110) dot(pk, `${Math.round(R[pk].ctl)} in ${A.dt(R[pk].date).toLocaleDateString('en-GB', { month: 'long' })}`, x(pk) < 90 ? 'start' : 'middle'); dot(nw, `${Math.round(R[nw].ctl)} now`, W - x(nw) < 50 ? 'end' : 'middle'); if (n - 1 - nw > 6 && x(n - 1) - x(nw) > 70) dot(n - 1, `${Math.round(R[n - 1].ctl)}`, 'end');
    return { svg: s + `<text x="${a}" y="${H - 6}">${dm(R[0].date)}</text><text x="${b}" y="${H - 6}" text-anchor="end">${dm(R[n - 1].date)}</text>`, xonly: true, pts: R.map((r, i) => ({ x: x(i), y: y(r.ctl), t: `${dm(r.date)}: ${Math.round(r.ctl)}${r.planned ? ' (if you follow the plan)' : ''}` })), label: 'Fitness score over time, dotted part is planned' };
  });
  const LINES = [['ctl', 'var(--line)', 'Fitness'], ['atl', 'var(--fat)', 'Fatigue'], ['tsb', 'var(--form)', 'Form']];
  const load = (el, R) => chart(el, 280, (W, H) => {
    if (R.length < 5) return null; const all = R.flatMap(r => [r.ctl, r.atl, r.tsb]), ax = axis(Math.min(0, ...all), Math.max(...all), 5), n = R.length, a = 32, b = W - 8, x = i => a + i / (n - 1) * (b - a), y = v => 10 + (ax.b - v) / (ax.b - ax.a) * (H - 40), f = R.findIndex(r => r.planned), k = f < 0 ? n : f;
    let s = grid(ax.t, y, a, b) + `<path d="M${a} ${y(0)}H${b}" stroke="var(--mute)"/>`; for (const [q, c] of LINES) { s += `<path d="${path(R.slice(0, k).map((r, i) => [x(i), y(r[q])]))}" fill="none" stroke="${c}" stroke-width="2.4"/>`; if (f > 0) s += `<path d="${path(R.slice(k - 1).map((r, i) => [x(k - 1 + i), y(r[q])]))}" fill="none" stroke="${c}" stroke-width="2.2" stroke-dasharray="3 4"/>`; }
    if (f > 0) s += `<path d="M${x(k - 1)} 10V${H - 30}" stroke="var(--mute)" stroke-dasharray="2 3"/><text x="${x(k - 1) - 5}" y="${H - 6}" text-anchor="middle">today</text>`;
    return { svg: s + `<text x="${a}" y="${H - 6}">${dm(R[0].date)}</text><text x="${b}" y="${H - 6}" text-anchor="end">${dm(R[n - 1].date)}</text>`, xonly: true, pts: R.map((r, i) => ({ x: x(i), y: Math.min(y(r.ctl), y(r.atl)), dots: LINES.map(([q]) => ({ y: y(r[q]) })), t: `${dm(r.date)}${r.planned ? ' (plan)' : ''}: fitness ${Math.round(r.ctl)}, fatigue ${Math.round(r.atl)}, form ${Math.round(r.tsb)}, load ${Math.round(r.load)}` })), label: 'Fitness, fatigue and form over time' };
  });

  // ---------- body signals over 60 days
  const DAYS = 60, r0 = v => String(Math.round(v));
  const HC = [
    { k: 'hrv', t: 'Heart rate variability', u: 'ms', sub: 'Dots: each night. Line: 7-night average. Shaded: your normal range.', avg: 1, band: ['hrv_lo', 'hrv_hi'], f: r0 },
    { k: 'rhr', t: 'Resting heart rate', u: 'bpm', sub: 'Dots: each day. Line: 7-day average. Lower is usually better.', avg: 1, f: r0 },
    { k: 'sleep_h', t: 'Sleep', u: 'h', sub: 'Hours asleep per night. Dashed line: 7 hours.', bar: 1, ref: 7, avg7: 1, f: v => v.toFixed(1) },
    { k: 'readiness', t: 'Training readiness', u: '/100', sub: 'Garmin score per day.', fixed: [0, 100], f: r0 },
    { k: 'stress', t: 'Stress', u: '/100', sub: 'Garmin daily average. Line: 7-day average.', avg: 1, min: 0, f: r0 },
    { k: 'bb_hi', lo: 'bb_lo', t: 'Body battery', u: '/100', sub: 'Lowest to highest per day. A top that stays low means you are not recharging.', fixed: [0, 100], f: r0 },
    { k: 'vo2_run', t: 'VO2max, running', s: 'VO2max', u: '', sub: 'Garmin estimate. It moves slowly.', step: 1, f: v => v.toFixed(1) },
    { k: 'weight', t: 'Weight', u: 'kg', sub: 'Weigh-ins only.', f: v => v.toFixed(1) }];
  function rows60() { const by = Object.fromEntries((S.health || []).map(d => [d.date, d])), end = A.todayISO(); return [...Array(DAYS)].map((_, i) => { const date = A.addDays(end, i - DAYS + 1), d = by[date] || {}; return { ...d, date, sleep_h: d.sleep_s ? d.sleep_s / 3600 : null }; }); }
  const got = (R, k, a, b) => R.slice(Math.max(0, a), b).map(r => r[k]).filter(v => v !== null && v !== undefined), avg7 = (R, k) => R.map((_, i) => { const w = got(R, k, i - 6, i + 1); return w.length >= 3 ? B.mean(w) : null; });
  function spark(c, R) { const W = 100, H = 30, v = c.avg || c.avg7 ? avg7(R, c.k) : R.map(r => r[c.k] ?? null), all = v.filter(q => q !== null); if (all.length < 2) return ''; const lo = Math.min(...all), hi = Math.max(...all), x = i => i / (R.length - 1) * W, y = q => H - 4 - (q - lo) / (hi - lo || 1) * (H - 8), p = []; v.forEach((q, i) => q !== null && p.push([x(i), y(q)])); return `<svg class="sp" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${path(p)}" fill="none" stroke="var(--line)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`; }
  const health = (el, c, R) => chart(el, 200, (W, H) => {
    const av = c.avg ? avg7(R, c.k) : null, all = R.flatMap(r => [r[c.k], c.lo && r[c.lo], c.band && r[c.band[0]], c.band && r[c.band[1]]]).filter(v => typeof v === 'number'); if (!all.length) return null;
    const ax = c.fixed ? axis(0, 100, 4) : c.bar ? axis(0, Math.max(c.ref + 1, ...all), 4) : axis(Math.min(...all), Math.max(...all), 4, c.min ?? -Infinity), n = R.length, a = 34, b = W - 6, w = (b - a) / n, x = i => a + (i + .5) * w, y = v => 10 + (ax.b - v) / (ax.b - ax.a || 1) * (H - 40); let s = '';
    if (c.band) { const q = R.map((r, i) => r[c.band[0]] != null && r[c.band[1]] != null ? [x(i), y(r[c.band[0]]), y(r[c.band[1]])] : null).filter(Boolean); if (q.length > 1) s += `<path d="M${q.map(p => `${p[0]} ${p[2]}`).join('L')}L${q.reverse().map(p => `${p[0]} ${p[1]}`).join('L')}Z" fill="var(--band)"/>`; }
    s += grid(ax.t, y, a, b); const pts = [];
    R.forEach((r, i) => { const v = r[c.k]; if (v == null) return; const h = c.lo ? r[c.lo] : null; if (c.bar || c.lo) { const y1 = c.lo ? y(h ?? v) : y(0); s += `<rect x="${x(i) - w / 2 + 1}" y="${y(v)}" width="${Math.max(1, w - 2)}" height="${Math.max(1, y1 - y(v))}" fill="var(--line)"/>`; } else if (!c.step) s += `<circle cx="${x(i)}" cy="${y(v)}" r="${av ? 3 : 4}" fill="var(--${av ? 'soft' : 'line'})"/>`; pts.push({ x: x(i), y: y(v), t: `${short(r.date)}: ${h != null ? h + ' to ' : ''}${c.f(v)}${c.u.startsWith('/') ? '' : ' ' + c.u}${av && av[i] !== null ? `, 7-day average ${c.f(av[i])}` : ''}` }); });
    if (av) s += `<path d="${path(av.map((v, i) => v === null ? null : [x(i), y(v)]))}" fill="none" stroke="var(--line)" stroke-width="3"/>`; else if (!c.bar && !c.lo) { const q = R.map((r, i) => r[c.k] == null ? null : [x(i), y(r[c.k])]).filter(Boolean); s += `<path d="${path(q)}" fill="none" stroke="var(--line)" stroke-width="${c.step ? 3 : 2}"/>`; }
    if (c.ref) s += `<path d="M${a} ${y(c.ref)}H${b}" stroke="var(--ink)" stroke-dasharray="5 4"/>`;
    return { svg: s + `<text x="${a}" y="${H - 6}">${dm(R[0].date)}</text><text x="${b}" y="${H - 6}" text-anchor="end">today</text>`, pts, xonly: true, label: `${c.t}, last ${DAYS} days` };
  });

  // ---------- map of the trip
  const trip = (el, T) => {
    if (typeof el === 'string') el = $(el); const W = el?.clientWidth, G = window.TRIP_MAP; if (!W || !G) return; const st = A.SEASON.trip.stops, k = Math.cos(49 * Math.PI / 180), box = [2.1, 46.3, 9.7, 51.7], sc = W / ((box[2] - box[0]) * k), H = Math.round((box[3] - box[1]) * sc), x = l => (l - box[0]) * k * sc, y = l => (box[3] - l) * sc;
    const land = Object.values(G.land).flat().map(r => `<path d="M${r.map(p => `${x(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join('L')}Z"/>`).join(''), P = st.map(s => [x(s[2]), y(s[1])]), me = [x(T.lon), y(T.lat)], i = st.findIndex(s => s[0] === T.next), side = Object.fromEntries(st.map((s, q) => [s[0], q % 2 ? 1 : -1]));
    el.innerHTML = `<svg height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Map from ${esc(st[0][0])} to ${esc(st[st.length - 1][0])}, you are ${Math.round(T.toNext)} km before ${esc(T.next)}" style="overflow:hidden"><g fill="var(--band)" stroke="var(--page)" stroke-width="2" stroke-linejoin="round">${land}</g><path d="${path(P)}" fill="none" stroke="var(--mute)" stroke-width="3" stroke-dasharray="2 6"/><path d="${path([...P.slice(0, i), me])}" fill="none" stroke="var(--run)" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>${st.map((s, q) => `<circle cx="${P[q][0]}" cy="${P[q][1]}" r="${q === st.length - 1 ? 7 : 5}" fill="${q < i ? 'var(--run)' : 'var(--page)'}" stroke="var(--${q < i ? 'run' : 'ink'})" stroke-width="2.5"/><text class="k" x="${P[q][0] + side[s[0]] * 12}" y="${P[q][1] + 5}" text-anchor="${side[s[0]] < 0 ? 'end' : 'start'}" style="font-size:15px;paint-order:stroke;stroke:var(--band);stroke-width:4px">${s[0]}</text>`).join('')}<circle cx="${me[0]}" cy="${me[1]}" r="10" fill="var(--sun)" stroke="#101820" stroke-width="3"/></svg>`;
  };
  return { chart, axis, runs, effort, wall, ctl, load, health, trip, spark, HC, rows60, got, avg7, LINES };
})();
