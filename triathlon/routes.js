// Routes: three loops from the front door that fit the planned run or ride. #route-<day>.<n> opens over a workout, #route-run-8 (or -flat, -hilly, -known, -new, -quiet, and -<id> of routes/starts.json for the start) from More and from the chat.
// Which loops: route-pick.js. Map: MapLibre with OpenStreetMap data from openfreemap.org, loaded only here. No map (old device, offline)? Then the loops are drawn without one.
window.Routes = (function () {
  const A = window.App, V = window.Views, P = window.RoutePick, { S, esc, hm, wd3, dm, wday, todayISO } = A, $ = q => document.querySelector(q);
  const ic = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, PREV = ic('M15 5l-7 7 7 7'), NEXT = ic('M9 5l7 7-7 7'), LAMP = '<svg class="i rt-lp" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 10H11v4H2.500zM11 10l4.500-3v10L11 14M18.500 8.500l2.500-1.200M19 12h2.800M18.500 15.500l2.500 1.200"/></svg>';
  const FILE = k => `routes-${k}.json`, LIB = 'lib/maplibre-gl.js', CSS = 'lib/maplibre-gl.css', D = {}, wait = {};
  const load = s => D[s] ? Promise.resolve(D[s]) : wait[s] ||= fetch(FILE(s)).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(d => (D[s] = d)).finally(() => { delete wait[s]; });
  // the starting points for runs; the last choice is remembered on this device
  let ST = []; const begin = () => ST.length ? Promise.resolve() : load('starts').then(d => { ST = d; }).catch(() => { ST = [{ id: 'home', name: 'home' }]; }), known = id => id && (id === 'home' || !ST.length || ST.some(s => s.id === id)) ? id : 'home', liked = () => { try { return known(localStorage.rtStart); } catch { return 'home'; } }, spotOf = id => ST.find(s => s.id === id) || { id: 'home', name: 'home' };
  const lk = (s, from) => s === 'run' && from !== 'home' ? 'run-' + from : s, need = (s, from) => Promise.all([load(lk(s, from)), begin()]).then(r => r[0]), lib0 = () => D[lk(T.c.sport, T.from)];
  const km1 = v => v.toFixed(1), speed = () => { const v = S.activities.filter(a => a.sport === 'bike' && a.elev_gain > 30 && a.distance_m > 2e4 && !/indoor|virtual/.test(a.type_key || '')).map(a => a.distance_m / (a.moving_s || a.duration_s) * 3.6).sort((a, b) => a - b); return v.length > 2 ? Math.max(22, Math.min(32, v[v.length >> 1])) : 27; };

  // ---------- which workout
  function ofItem(q, iso) {
    if (!q || q.a || q.x || (iso < todayISO() && !q.o)) return null; const s = q.s || { sport: q.o.sport, title: q.o.title, duration_min: q.o.min, distance: q.o.distance, time_hint: q.o.target }, n = P.need(s, speed()); if (!n) return null;
    return { ...n, iso, key: q.s ? q.s.key : `sug:${iso}:${q.o.sport}`, title: q.s ? A.title(q.s) : q.o.title };
  }
  function ctx(arg) {
    let m = /^(\d{4}-\d\d-\d\d)(?:\.(\d+))?$/.exec(arg); if (m) return ofItem(V.items(m[1])[+(m[2] || 0)], m[1]);
    m = /^(run|bike)(?:-(\d+))?(?:-(flat|hilly|known|new|quiet))?(?:-([a-z]{2,20}))?$/.exec(arg) || [0, 'run']; const v = m[1] === 'bike' ? speed() : 9.4, km = +m[2] || (m[1] === 'bike' ? 40 : 8); return { free: true, sport: m[1], km, min: km / v * 60, kind: 'easy', wish: m[3] || '', from: m[1] === 'run' ? m[4] || '' : '' };
  }
  const mine = key => (S.routes || {})[key] || null;

  // ---------- the row in the workout
  function row(q, iso, n) {
    if (!A.D.routes) return ''; const c = ofItem(q, iso); if (!c) return ''; const r = mine(c.key);
    return `<a class="rt-row" href="#route-${iso}${n ? '.' + n : ''}" style="--c:var(--${c.sport})" data-rs="${c.sport}" data-rk="${esc(c.key)}"><span class="rt-th" aria-hidden="true"></span><span class="rt-tx"><b>${r ? esc(P.name(r)) : 'Pick a route'}</b><span>${r ? `Your route, ${km1(r.km)} km${off(r, c) ? `. The workout is now about ${Math.round(c.km)} km` : ''}` : `Loops from <span class="rt-fr">${esc(spotOf(c.sport === 'run' ? liked() : 'home').name)}</span>, about ${Math.round(c.km)} km`}</span></span>${NEXT}</a>`;
  }
  const off = (r, c) => Math.abs(r.km - c.km) / c.km > .15;
  const shape = (L, on, dk) => { const Q = L.map(r => P.dec(r.p)), k = Math.cos(Q[0][0][0] * Math.PI / 180), all = Q.flat(), x = all.map(p => p[1] * k), y = all.map(p => -p[0]), a = Math.min(...x), b = Math.min(...y), s = 52 / Math.max(Math.max(...x) - a, Math.max(...y) - b), ox = 32 - (Math.max(...x) - a) * s / 2, oy = 32 - (Math.max(...y) - b) * s / 2, X = p => ((p[1] * k - a) * s + ox).toFixed(1), Y = p => ((-p[0] - b) * s + oy).toFixed(1);
    return `<svg viewBox="0 0 64 64">${Q.map((q, i) => `<path d="M${q.map(p => X(p) + ' ' + Y(p)).join('L')}Z"${i === on ? ' class="on"' : ''}/>`).join('')}<circle cx="${X(Q[0][0])}" cy="${Y(Q[0][0])}" r="3.2"/></svg>`; };
  // the drawing in the row: your route, or the three that are waiting
  function ahead(el) { el.querySelectorAll('.rt-row').forEach(e => { const put = L => { if (L.length && e.isConnected) e.querySelector('.rt-th').innerHTML = shape(L, 0); }, r = mine(e.dataset.rk); if (r) return put([r]); need(e.dataset.rs, e.dataset.rs === 'run' ? liked() : 'home').then(d => { const c = ctx(e.hash.slice(7)), fr = e.querySelector('.rt-fr'); if (fr && e.dataset.rs === 'run') fr.textContent = spotOf(liked()).name; if (c) put(P.pick(d.routes, c).map(q => q.r).reverse()); }).catch(() => { }); }); }

  // ---------- the panel
  const T = { arg: '', c: null, L: [], on: 0, skip: [], km: 0, from: 'home', bad: false, at: null, busy: false };
  function find() {
    const c = T.c, d = lib0(), own = c.key && mine(c.key); T.L = P.pick(d.routes, { sport: c.sport, km: T.km, kind: c.kind, wish: c.wish, skip: T.skip });
    if (own && (own.from || 'home') === T.from && !T.skip.length && T.km === Math.round(c.km)) { const i = T.L.findIndex(q => q.r.id === own.id); T.L = [i >= 0 ? T.L[i] : { r: own, why: '' }, ...T.L.filter((_, j) => j !== i)].slice(0, 3); }
    T.names = T.L.map(q => P.name(q.r)); T.names = T.names.map((n, i) => T.names.filter(x => x === n).length > 1 ? `${n}, ${P.side(T.L[i].r)}` : n); T.on = 0; T.at = null;
  }
  const mins = r => r.km / T.c.km * T.c.min, dark = r => (r.dk || []).reduce((t, [a, b]) => t + b - a, 0) / 1000;
  const WISH = { flat: 'Flat loops', hilly: 'Hilly loops', known: 'Loops on roads you know', new: 'New loops', quiet: 'Quiet loops' };
  function panel(arg, over) {
    const c = ctx(arg); if (arg !== T.arg || !T.c || c?.km !== T.c.km) Object.assign(T, { arg, c, L: [], skip: [], km: c ? Math.round(c.km) : 0, from: c?.sport !== 'run' ? 'home' : c.from || (c.key && mine(c.key) ? mine(c.key).from || 'home' : liked()), on: 0, bad: false, cam: '' }); T.c = c;
    const back = over ? 'Workout' : 'Back', top = `<div class="pop-top"><button type="button" class="back" data-close>${PREV}<span>${back}</span></button><b id="pop-t">Routes</b><span class="ars"></span></div>`;
    if (!c) return { html: `${top}<div class="pop-in"><section class="sess"><h2>No route needed</h2><p class="s">This workout is done, or it is indoors.</p><p><a class="btn sm ln" href="#route-run">Look at routes anyway</a></p></section></div>`, after() { } };
    return { rt: true, html: `${top}<div class="rt-map" style="--c:var(--${c.sport})"></div><div class="pop-in rt-in" style="--c:var(--${c.sport})"></div>`, after(el) { el.querySelector('.rt-map').append(stage()); go(el); } };
  }
  function go(el) {
    const box = el.querySelector('.rt-in'); if (!T.L.length && !T.bad) { if (lib0() && ST.length) find(); else { box.innerHTML = head() + '<div class="rt-l" aria-busy="true"><span class="rt-sk"></span><span class="rt-sk"></span><span class="rt-sk"></span></div>'; const arg = T.arg, from = T.from; need(T.c.sport, from).then(() => { if (T.arg === arg && T.from === from) { find(); paint(); } }).catch(() => { if (T.arg === arg && T.from === from) { T.bad = true; paint(); } }); return; } }
    paint();
  }
  function head() {
    const c = T.c, n = Math.round(c.km), lim = c.sport === 'run' ? [3, 32] : [20, 180];
    return `<section class="sess rt-h">${c.free ? `<div class="two2" role="group" aria-label="Sport">${['run', 'bike'].map(s => `<button type="button" data-rt="sport" data-s="${s}" aria-pressed="${c.sport === s}">${s === 'run' ? 'Run' : 'Bike'}</button>`).join('')}</div>` : ''}<h2>${c.wish ? WISH[c.wish] : 'Your loops'}</h2>${c.free ? '' : `<p>For <b>${esc(c.title)}</b> ${c.iso === todayISO() ? 'today' : 'on ' + wday(c.iso)}: ${c.given ? `${n} km planned` : `${hm(c.min)} is about ${n} km`}.</p>`}
      <div class="rt-km" role="group" aria-label="Distance"><button type="button" data-rt="less" aria-label="Shorter"${T.km <= lim[0] ? ' disabled' : ''}>${ic('M5 12h14')}</button><b aria-live="polite">${T.km} km</b><button type="button" data-rt="more" aria-label="Longer"${T.km >= lim[1] ? ' disabled' : ''}>${ic('M5 12h14M12 5v14')}</button></div>${c.sport === 'run' && ST.length > 1 ? `<div class="rt-st"><div class="two2" role="group" aria-label="Start">${ST.map(s => `<button type="button" data-rt="from" data-s="${s.id}" aria-pressed="${s.id === T.from}">${esc(s.id === 'home' ? 'Home' : s.name)}</button>`).join('')}</div>${spotOf(T.from).km ? `<p>Ride there: ${km1(spotOf(T.from).km)} km. The way back climbs ${spotOf(T.from).back} m. Not part of the run.</p>` : ''}</div>` : ''}</section>`;
  }
  function paint(keep) {
    const el = $('#pop .rt-in'); if (!el) return; const c = T.c, foc = document.activeElement?.closest?.('.rt-in') && document.activeElement.dataset.rt, fs = foc && document.activeElement.dataset.s;
    if (T.bad || !T.L.length) { el.innerHTML = head() + (T.bad ? '<section class="b"><h2>The routes did not load</h2><p class="s">Check your connection and try again.</p><p><button type="button" class="btn sm" data-rt="again">Try again</button></p></section>' : `<section class="b"><h2>No loop of this length</h2><p class="s">Make it a bit shorter or longer.</p>${T.skip.length ? '<p><button type="button" class="btn sm ln" data-rt="first">Back to the first three</button></p>' : ''}</section>`); return draw(); }
    const own = c.key && mine(c.key);
    el.innerHTML = `${head()}<div class="rt-l" role="radiogroup" aria-label="Loops">${T.L.map((q, i) => { const r = q.r, k = dark(r); return `<label class="rt-o"><input type="radio" name="rt" value="${i}"${i === T.on ? ' checked' : ''}><span class="rt-th" aria-hidden="true">${shape([r], 0)}</span><span class="rt-tx"><b>${esc(T.names[i])}</b><span>${own?.id === r.id ? 'Your choice' : P.why(q)}</span><small>${km1(r.km)} km, ${r.up} m up, about ${hm(mins(r))}${k >= .1 ? `<em>${LAMP}headlamp for ${km1(k)} km</em>` : ''}</small></span></label>`; }).join('')}</div>
      <button type="button" class="linkb rt-m" data-rt="other">${T.skip.length ? 'Show three more' : 'Show three others'}</button><div class="rt-d"></div>`;
    detail(); draw(keep); if (foc) el.querySelector(`[data-rt="${foc}"]${fs ? `[data-s="${fs}"]` : ''}:not(:disabled)`)?.focus({ preventScroll: true });
  }

  // ---------- the chosen loop: heights, headlamp, what the road is like, what you can do with it
  function detail() {
    const el = $('#pop .rt-d'); if (!el) return; const c = T.c, r = T.L[T.on].r, own = c.key && mine(c.key), k = dark(r), h = r.up / r.km, F = [['Climbing', `${r.up} m`, h < 7 ? 'flat for this area' : h < 11 ? 'rolling' : 'hilly'], ['Busier roads', `${r.busy}%`], ['Paths without cars', `${r.free}%`], c.sport === 'run' ? ['Unpaved', `${r.soft}%`, r.mud >= 5 ? 'can be muddy' : ''] : ['Signed cycle route', `${r.net}%`], r.cob >= 3 && ['Cobbles', `${r.cob}%`], ['Traffic lights', r.li || 'none'], ['Roads you know', `${r.fam}%`]].filter(Boolean);
    const z = r.z, lo = Math.min(...z), hi = Math.max(...z), span = Math.max(40, hi - lo), X = i => i / (z.length - 1) * 1000, Y = v => 92 - (v - lo) / span * 76, line = z.map((v, i) => `${X(i).toFixed(0)} ${Y(v).toFixed(1)}`).join('L'), dk = (r.dk || []).map(([a, b]) => [a / 10 / r.km, b / 10 / r.km]);
    el.innerHTML = `<div class="rt-b">${S.owner ? !c.key || own?.id === r.id ? `${toDev(r)}${c.key ? '<button type="button" class="btn ln" data-rt="drop">Remove</button>' : ''}` : `<button type="button" class="btn" data-rt="use"${T.busy ? ' disabled' : ''}>Use this route</button>` : ''}<button type="button" class="btn ln" data-rt="gpx">Download GPX</button></div><p class="rt-snd" role="status">${S.owner && (!c.key || own?.id === r.id) ? told(r) : ''}</p>${!S.owner && S.live ? `<p class="s">Sign in under More to ${c.key ? 'save a route with the workout and ' : ''}send it to your ${gear(c.sport)}.</p>` : ''}<div class="rt-pr"><div class="rt-now" aria-live="off"><b>Heights</b><span>${lo} to ${hi} m</span></div><div class="rt-g"><svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="M0 100L${line}L1000 100Z"/>${dk.map(([a, b]) => `<rect x="${(a * 10).toFixed(1)}" y="0" width="${Math.max(3, (b - a) * 10).toFixed(1)}" height="100"/>`).join('')}<path class="l" d="M${line}"/></svg><i hidden></i><input type="range" min="0" max="1000" value="0" aria-label="Position on the loop"></div><div class="rt-ax" aria-hidden="true"><span>0</span><span>${km1(r.km / 2)}</span><span>${km1(r.km)} km</span></div></div>
      ${r.dk ? `<p class="rt-hl">${LAMP}<span>${k < .1 ? '<b>Street lights nearly all the way.</b> ' : `<b>Headlamp: ${km1(k)} km without street lights</b>, ${k / r.km > .5 ? 'more than half of the loop' : `the longest stretch from ${longest(r)}`}. `}<small>${k < .1 ? '' : 'Dashed on the map, shaded above. '}Estimated from map data; lights that switch off at night are not known.</small></span></p>` : ''}
      <dl class="rt-f">${F.map(([a, b, d]) => `<div><dt>${a}</dt><dd>${b}${d ? ` <small>${d}</small>` : ''}</dd></div>`).join('')}</dl>
      <p class="key rt-k">Every loop starts and ends at ${esc(spotOf(T.from).name)} and was worked out from OpenStreetMap roads and your own past ${c.sport === 'run' ? 'runs' : 'rides'}. Look at the road itself first: a map can be wrong. <a href="https://www.strava.com/maps/global-heatmap?sport=${c.sport === 'run' ? 'Run' : 'Ride'}#13/${lib0().home[0].toFixed(2)}/${lib0().home[1].toFixed(2)}" target="_blank" rel="noopener">Where others ${c.sport === 'run' ? 'run' : 'ride'}, on Strava</a></p>`;
    watch(); const inp = el.querySelector('input'), mk = el.querySelector('.rt-g i'), nw = el.querySelector('.rt-now');
    inp.oninput = () => { const f = inp.value / 1000, i = Math.min(z.length - 1, f * (z.length - 1)), v = z[Math.floor(i)] + (z[Math.ceil(i)] - z[Math.floor(i)]) * (i % 1), un = dk.some(([a, b]) => f * 100 >= a && f * 100 <= b), t = `${km1(f * r.km)} km`, u = `${Math.round(v)} m high${un ? ', no street lights' : ''}`; mk.hidden = false; mk.style.left = f * 100 + '%'; nw.innerHTML = `<b>${t}</b><span>${u}</span>`; inp.setAttribute('aria-valuetext', `${t}, ${u}`); T.at = f; spot(); };
  }
  // ---------- to the watch or the bike computer: the PC makes a private Garmin course and sends it
  const gear = s => s === 'run' ? 'watch' : 'Edge', sent = r => { const c = S.courses?.[r.id]; return c && c.name === title(r) ? c : null; };
  const title = r => { const c = T.c, d = c.iso && c.key ? new Date(c.iso + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '') + ' ' : '', i = T.L.findIndex(q => q.r.id === r.id), n = (T.names[i] || P.name(r)).replace(/[^\p{L}\p{N} .,'()-]/gu, ''); return `${d}${km1(r.km)} km ${n.length > 34 ? n.slice(0, 34).replace(/[ ,]+\S*$/, '') : n}`; };
  const toDev = r => { const s = sent(r)?.state; return ['queued', 'working'].includes(s) || T.sending === r.id ? `<button type="button" class="btn" disabled>Sending</button>` : `<button type="button" class="btn${s === 'done' ? ' ln' : ''}" data-rt="send">${s === 'done' ? 'Send again' : s ? 'Try again' : `Send to ${gear(r.s)}`}</button>`; };
  const told = r => { const c = T.c, s = sent(r), y = c.key ? `<b>Your route for ${c.iso === todayISO() ? 'today' : wday(c.iso)}.</b> ` : '', app = `open it in the Garmin app under Courses and choose Send to Device`;
    if (!s) return y; const nm = `“${esc(s.name)}”`;
    if (s.state === 'done') return `${y}Sent to your ${esc(s.note || gear(r.s))} as ${nm}. Sync it once. ${r.s === 'run' ? 'Then open Run on the watch and pick the route under Navigation, Courses.' : 'Then pick it on the home screen of the Edge, or under Navigation, Courses.'}`;
    if (s.state === 'saved') return `${y}${nm} is in Garmin Connect, but it didn't get to your ${gear(r.s)}. Try again, or ${app}.`; if (s.state === 'failed') return y + esc(s.note || 'It did not work. Try again.');
    return y + (s.online === false ? 'Your PC is off or asleep. It sends the route when it is on again.' : 'Your PC is sending it to Garmin.'); };
  async function dispatch() {
    const c = T.c, r = T.L[T.on].r, name = title(r); T.sending = r.id; detail();
    try { const j = await A.send('POST', 'course', { key: c.key || undefined, sport: c.sport, from: T.from, id: r.id, name }); (S.courses ||= {})[r.id] = j.course; } catch (e) { A.toast("Couldn't send the route", { sub: e.message, ms: 8000 }); }
    T.sending = null; if (T.c === c) { detail(); watch(); }
  }
  let eye; function watch() { // ask how it goes while this page is open
    clearTimeout(eye); const c = T.c, r = T.L[T.on]?.r, s = r && S.owner && sent(r); if (!s || !['queued', 'working'].includes(s.state) || !$('#pop .rt-d')) return;
    eye = setTimeout(async () => { try { const j = await A.send('GET', 'course/' + s.id), was = told(r); S.courses[r.id] = { ...j.course, online: j.online }; if (T.c === c && T.L[T.on]?.r === r && told(r) !== was) detail(); } catch { } watch(); }, s.online === false ? 8000 : 1500);
  }
  const longest = r => { const [a, b] = r.dk.reduce((p, q) => q[1] - q[0] > p[1] - p[0] ? q : p); return `km ${km1(a / 1000)} to ${km1(b / 1000)}`; };

  // ---------- points along a loop, by distance
  const geo = r => r._g ||= (() => { const Q = P.dec(r.p), at = [0]; for (let i = 1; i < Q.length; i++) at.push(at[i - 1] + P.dist(Q[i - 1], Q[i])); return { Q, at, len: at[at.length - 1] }; })();
  const point = (r, f) => { const { Q, at, len } = geo(r), d = Math.max(0, Math.min(1, f)) * len; let i = at.findIndex(v => v >= d); if (i < 1) i = 1; const t = (d - at[i - 1]) / (at[i] - at[i - 1] || 1); return [Q[i - 1][0] + (Q[i][0] - Q[i - 1][0]) * t, Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * t]; };
  const cut = (r, a, b) => { const { Q, at, len } = geo(r); return [point(r, a), ...Q.filter((_, i) => at[i] > a * len && at[i] < b * len), point(r, b)]; };
  const high = (r, f) => { const i = Math.max(0, Math.min(1, f)) * (r.z.length - 1), a = Math.floor(i), b = Math.ceil(i); return r.z[a] + (r.z[b] - r.z[a]) * (i - a); };
  function gpx(r, n) { const { Q, at, len } = geo(r), x = Q.map((p, i) => `<trkpt lat="${p[0].toFixed(5)}" lon="${p[1].toFixed(5)}"><ele>${high(r, at[i] / len).toFixed(1)}</ele></trkpt>`).join('\n'); return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Coach" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${esc(n)}</name><type>${r.s === 'run' ? 'running' : 'cycling'}</type><trkseg>\n${x}\n</trkseg></trk></gpx>\n`; }

  // ---------- the map: one map that stays alive while the page around it is drawn again
  let box, map, state = '', ready = false, dot, night;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  function stage() { if (!box) { box = document.createElement('div'); box.className = 'rt-s'; box.innerHTML = '<div class="rt-gl"></div><div class="rt-fb" aria-hidden="true"></div><p class="rt-lg"><i></i>No street lights</p>'; } return box; }
  const lib = () => window.maplibregl ? Promise.resolve() : lib.p ||= new Promise((ok, no) => { const l = document.createElement('link'), s = document.createElement('script'); l.rel = 'stylesheet'; l.href = CSS; s.src = LIB; s.onload = () => ok(); s.onerror = () => { lib.p = null; no(Error('map')); }; document.head.append(l, s); });
  function look(n) { // the map in the colours of the app
    const C = n ? { land: '#182241', town: '#1e2a4d', wood: '#173343', green: '#1a2f45', water: '#12406a', build: '#26335a', road: '#3b4a78', big: '#4a5b8c', edge: '#141c35', path: '#55689a', rail: '#33416a', text: '#b9c6dc', halo: '#141c35' } : { land: '#f3f6f4', town: '#ebeff2', wood: '#d5e7d3', green: '#e0eedc', water: '#b5d7ee', build: '#e0e5ea', road: '#ffffff', big: '#ffffff', edge: '#cfd8e1', path: '#b9c4ce', rail: '#d3dae1', text: '#43546a', halo: '#ffffff' };
    const z = (...a) => ['interpolate', ['exponential', 1.5], ['zoom'], ...a], cl = (...a) => ['match', ['get', 'class'], a, true, false], line = (id, f, color, width, x = {}, l = {}) => ({ id, type: 'line', source: 'o', 'source-layer': 'transportation', filter: f, layout: { 'line-cap': 'round', 'line-join': 'round', ...l }, paint: { 'line-color': color, 'line-width': width, ...x } }), fill = (id, sl, color, f, x = {}) => ({ id, type: 'fill', source: 'o', 'source-layer': sl, ...(f ? { filter: f } : {}), paint: { 'fill-color': color, ...x } }), minor = cl('minor', 'service'), mid = cl('secondary', 'tertiary'), big = cl('motorway', 'trunk', 'primary'), nm = ['coalesce', ['get', 'name:nl'], ['get', 'name']], halo = { 'text-color': C.text, 'text-halo-color': C.halo, 'text-halo-width': 1.4 };
    return { version: 8, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf', sources: { o: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } }, layers: [{ id: 'land', type: 'background', paint: { 'background-color': C.land } }, fill('town', 'landuse', C.town, cl('residential', 'suburb', 'neighbourhood')), fill('green', 'landcover', C.green, cl('grass')), fill('wood', 'landcover', C.wood, cl('wood')), fill('park', 'park', C.green, null, { 'fill-opacity': .6 }), fill('water', 'water', C.water), { id: 'river', type: 'line', source: 'o', 'source-layer': 'waterway', paint: { 'line-color': C.water, 'line-width': z(10, .6, 16, 4) } }, { ...fill('build', 'building', C.build), minzoom: 14 },
      line('rail', cl('rail'), C.rail, 1.2), line('path', cl('path', 'track'), C.path, z(12, .5, 16, 2), { 'line-dasharray': [2, 1.6] }, { 'line-cap': 'butt' }), line('minor0', minor, C.edge, z(12, .8, 16, 9)), line('mid0', mid, C.edge, z(9, .8, 16, 13)), line('big0', big, C.edge, z(7, 1.4, 16, 17)), line('minor', minor, C.road, z(12, .3, 16, 7)), line('mid', mid, C.road, z(9, .3, 16, 11)), line('big', big, C.big, z(7, .8, 16, 14)),
      { id: 'street', type: 'symbol', source: 'o', 'source-layer': 'transportation_name', minzoom: 14, layout: { 'symbol-placement': 'line', 'text-field': nm, 'text-font': ['Noto Sans Regular'], 'text-size': 11.5 }, paint: halo }, { id: 'place', type: 'symbol', source: 'o', 'source-layer': 'place', filter: cl('city', 'town', 'village', 'hamlet', 'suburb'), layout: { 'text-field': nm, 'text-font': ['match', ['get', 'class'], ['city', 'town'], ['literal', ['Noto Sans Bold']], ['literal', ['Noto Sans Regular']]], 'text-size': ['match', ['get', 'class'], 'city', 16, 'town', 14.5, 'village', 13, 11.5], 'text-max-width': 7, 'symbol-sort-key': ['get', 'rank'] }, paint: halo }] };
  }
  const F = (g, p = {}) => ({ type: 'Feature', properties: p, geometry: g }), LS = q => ({ type: 'LineString', coordinates: q.map(p => [p[1], p[0]]) }), FC = f => ({ type: 'FeatureCollection', features: f });
  function data() {
    const L = T.L.map(q => q.r), r = L[T.on], step = r.s === 'run' ? r.km > 16 ? 2 : 1 : r.km > 90 ? 20 : r.km > 45 ? 10 : 5, K = []; for (let k = step; k < r.km - step * .3; k += step) { const p = point(r, k / r.km); K.push(F({ type: 'Point', coordinates: [p[1], p[0]] }, { k: '' + k })); }
    return { rest: FC(L.map((q, i) => F(LS(geo(q).Q), { i })).filter((_, i) => i !== T.on)), on: FC([F(LS(geo(r).Q))]), dark: FC((r.dk || []).map(([a, b]) => F(LS(cut(r, a / 1000 / r.km, b / 1000 / r.km))))), km: FC(K) };
  }
  function layers() {
    const c = css('--' + T.c.sport), page = css('--page'), ink = css('--ink'), G = data(), w = (a, b) => ['interpolate', ['linear'], ['zoom'], 9, a, 15, b], rd = { 'line-cap': 'round', 'line-join': 'round' }, at = 'street';
    if (!map.hasImage('rt-ar')) { const v = document.createElement('canvas'); v.width = v.height = 28; const x = v.getContext('2d'); x.strokeStyle = '#fff'; x.lineWidth = 5; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(10, 6); x.lineTo(19, 14); x.lineTo(10, 22); x.stroke(); map.addImage('rt-ar', x.getImageData(0, 0, 28, 28), { pixelRatio: 2, sdf: false }); }
    for (const k in G) map.addSource('r-' + k, { type: 'geojson', data: G[k] });
    const add = (id, src, type, paint, layout = {}, before) => map.addLayer({ id, type, source: 'r-' + src, paint, layout }, before);
    add('r-rest0', 'rest', 'line', { 'line-color': page, 'line-width': w(5, 8), 'line-opacity': .8 }, rd, at); add('r-rest', 'rest', 'line', { 'line-color': css('--mute'), 'line-width': w(2.2, 4), 'line-opacity': .6 }, rd, at); add('r-hit', 'rest', 'line', { 'line-color': '#000', 'line-width': 26, 'line-opacity': 0 }, {}, at);
    add('r-on0', 'on', 'line', { 'line-color': page, 'line-width': w(7, 12) }, rd, at); add('r-on', 'on', 'line', { 'line-color': c, 'line-width': w(4, 7) }, rd, at); add('r-dark0', 'dark', 'line', { 'line-color': night ? '#0a1024' : '#0e1c2e', 'line-width': w(4, 7) }, { 'line-join': 'round' }, at); add('r-dark', 'dark', 'line', { 'line-color': '#ffce6b', 'line-width': w(4, 7), 'line-dasharray': [1.1, 1.1] }, { 'line-join': 'round' }, at);
    add('r-ar', 'on', 'symbol', {}, { 'symbol-placement': 'line', 'symbol-spacing': 110, 'icon-image': 'rt-ar', 'icon-size': .62, 'icon-allow-overlap': true, 'icon-rotation-alignment': 'map' });
    add('r-km0', 'km', 'circle', { 'circle-radius': 10, 'circle-color': page, 'circle-stroke-color': c, 'circle-stroke-width': 1.5 }); add('r-km', 'km', 'symbol', { 'text-color': ink }, { 'text-field': ['get', 'k'], 'text-font': ['Noto Sans Bold'], 'text-size': 11, 'text-allow-overlap': true });
  }
  let base; const door = () => { if (!base || !lib0()) return; const at = lib0().home, e = base.getElement(), n = spotOf(T.from).name; if (e.dataset.s !== T.from) { e.dataset.s = T.from; e.innerHTML = ic(T.from === 'home' ? 'M5 11l7-6 7 6v8h-5v-5h-4v5H5z' : 'M6 21V4M6 4.500c4-2.500 8 2.500 12 0V13c-4 2.500-8-2.500-12 0'); e.title = A.cap(n); } base.setLngLat([at[1], at[0]]).addTo(map); };
  function fit(quick) { if (!map) return; const Q = (T.cam === 'all' ? T.L : [T.L[T.on]]).flatMap(q => geo(q.r).Q), y = Q.map(p => p[0]), x = Q.map(p => p[1]); map.fitBounds([[Math.min(...x), Math.min(...y)], [Math.max(...x), Math.max(...y)]], { padding: 30, duration: quick || matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 500, maxZoom: 15 }); }
  function spot() { if (!map || !window.maplibregl) return; if (T.at === null) { dot?.remove(); return; } const p = point(T.L[T.on].r, T.at); if (!dot) { const e = document.createElement('span'); e.className = 'rt-dot'; dot = new maplibregl.Marker({ element: e }); } dot.setLngLat([p[1], p[0]]).addTo(map); }
  function draw(keep) {
    if (!box) return; const fb = box.querySelector('.rt-fb'); box.style.setProperty('--c', `var(--${T.c.sport})`); box.classList.toggle('none', !T.L.length); box.classList.toggle('dk', !!T.L.length && dark(T.L[T.on].r) >= .1); if (T.L.length) fb.innerHTML = shape([...T.L.filter((_, i) => i !== T.on), T.L[T.on]].map(q => q.r), T.L.length - 1);
    if (!T.L.length || state === 'no') return; if (!keep) T.cam = 'all';
    const n = document.documentElement.classList.contains('night'); if (map) { box.classList.toggle('live', ready); map.resize(); door(); if (n !== night) { night = n; ready = false; map.setStyle(look(n), { diff: false }); map.once('style.load', () => { ready = true; layers(); }); } else if (ready) { const G = data(); for (const k in G) map.getSource('r-' + k).setData(G[k]); map.setPaintProperty('r-on', 'line-color', css('--' + T.c.sport)); map.setPaintProperty('r-km0', 'circle-stroke-color', css('--' + T.c.sport)); } if (T.cam !== T.was || !keep) fit(keep === 'still'); spot(); return; }
    if (state) return; state = 'on'; night = n;
    lib().then(() => {
      if (!box.isConnected) { state = ''; return; }
      try { map = new maplibregl.Map({ container: box.querySelector('.rt-gl'), style: look(night), center: [lib0().home[1], lib0().home[0]], zoom: 12, attributionControl: false, dragRotate: false, pitchWithRotate: false, fadeDuration: 0, pixelRatio: document.documentElement.classList.contains('lite') ? 1 : Math.min(2, devicePixelRatio), maxZoom: 17, minZoom: 7 }); } catch { state = 'no'; map = null; return; }
      map.touchZoomRotate.disableRotation(); map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left'); map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
      const h = document.createElement('span'); h.className = 'rt-home'; base = new maplibregl.Marker({ element: h }); door(); fit(true);
      map.once('load', () => { ready = true; layers(); box.classList.add('live'); box.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'); draw(true); });
      map.on('click', 'r-hit', e => { const i = e.features[0]?.properties.i; if (i !== undefined) choose(i); }); for (const [e, c] of [['mouseenter', 'pointer'], ['mouseleave', '']]) map.on(e, 'r-hit', () => { map.getCanvas().style.cursor = c; });
      new ResizeObserver(() => box.isConnected && map.resize()).observe(box);
    }).catch(() => { state = ''; }); // no library: the drawing stays, the next opening tries again
  }
  function choose(i) { T.on = i; T.at = null; T.cam = 'one'; document.querySelectorAll('#pop .rt-o input').forEach((e, j) => { e.checked = j === i; }); detail(); draw(true); }

  // ---------- what you tap
  async function save(id) {
    const c = T.c, was = S.routes || {}, r = T.L[T.on].r, gone = !id && sent(r)?.state; T.busy = true; detail();
    try { const j = await A.send('PUT', 'route', { key: c.key, sport: c.sport, from: T.from, id }); S.routes = { ...was }; if (id) S.routes[c.key] = j.route || r; else delete S.routes[c.key]; A.toast(id ? 'Route saved with your workout' : 'Route removed', { sub: id ? j.garmin?.msg || '' : ['done', 'saved'].includes(gone) ? 'The course stays in Garmin Connect until you delete it there.' : '' }); } catch (e) { A.toast(id ? "Couldn't save the route" : "Couldn't remove the route", { sub: e.message, ms: 8000 }); }
    T.busy = false; if (T.c === c) { const at = T.L[T.on]?.r.id, y = $('#pop .rt-in')?.scrollTop; detail(); document.querySelectorAll('#pop .rt-o').forEach((e, i) => { e.querySelector('.rt-tx>span').textContent = mine(c.key)?.id === T.L[i].r.id ? 'Your choice' : P.why(T.L[i]); }); }
  }
  document.addEventListener('change', e => { if (e.target.matches('.rt-o input')) choose(+e.target.value); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-rt]'); if (!b || b.disabled) return; const k = b.dataset.rt, c = T.c;
    if (k === 'less' || k === 'more') { const s = c.sport === 'run' ? 1 : T.km + (k === 'more' ? 1 : -1) > 105 ? 10 : 5, lim = c.sport === 'run' ? [3, 32] : [20, 180]; T.km = Math.max(lim[0], Math.min(lim[1], c.sport === 'run' ? T.km + (k === 'more' ? s : -s) : (k === 'more' ? Math.floor(T.km / s) + 1 : Math.ceil(T.km / s) - 1) * s)); T.skip = []; if (lib0()) find(); paint(); }
    else if (k === 'from') { if (b.dataset.s === T.from) return; T.from = b.dataset.s; try { localStorage.rtStart = T.from; } catch { } Object.assign(T, { L: [], skip: [], bad: false, cam: '' }); go($('#pop')); $(`#pop [data-rt=from][data-s=${T.from}]`)?.focus({ preventScroll: true }); }
    else if (k === 'other') { T.skip.push(...T.L.map(q => q.r.id)); find(); if (!T.L.length) { T.skip = []; find(); A.toast('Those were all the loops of this length'); } paint(); $('#pop .rt-in').scrollTo({ top: 0 }); }
    else if (k === 'first') { T.skip = []; find(); paint(); } else if (k === 'again') { T.bad = false; go($('#pop')); } else if (k === 'sport') { history.replaceState(history.state, '', '#route-' + b.dataset.s); A.render(); }
    else if (k === 'use') save(T.L[T.on].r.id); else if (k === 'drop') save(null); else if (k === 'send') dispatch();
    else if (k === 'gpx') { const r = T.L[T.on].r, n = `${T.names[T.on]} ${km1(r.km)} km`, a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([gpx(r, n)], { type: 'application/gpx+xml' })); a.download = n.replace(/[^\w. -]+/g, '') .replace(/ +/g, '-') + '.gpx'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  });
  { const old = V.move; V.move = (arg, over) => arg.startsWith('route-') ? panel(arg.slice(6), over) : old(arg, over); }
  return { row, ahead, gpx, geo, get state() { return T; }, get map() { return map; }, get ready() { return ready; } };
})();
