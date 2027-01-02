// Core: dates, plan, live data, saving, moving sessions, live fitness line. No page markup here.
window.App = (function () {
  const D = window.COACH_DATA || {}, P = window.COACH_PMC || null, SEASON = window.COACH_SEASON, M = window.CoachModel, B = window.Brain;
  const local = ['localhost', '127.0.0.1'].includes(location.hostname), Q = new URLSearchParams(local ? location.search : '');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (v, d = 0) => (v === null || v === undefined || v === '' || Number.isNaN(+v)) ? '–' : Number(v).toFixed(d);
  const todayISO = () => Q.get('today') || new Date().toLocaleDateString('en-CA'); // ?today= works on localhost only (for tests)
  const dt = iso => new Date(iso + 'T12:00:00'), addDays = B.add, monday = B.monday, G = (iso, o) => dt(iso).toLocaleDateString('en-GB', o);
  const wday = iso => G(iso, { weekday: 'long' }), wd3 = iso => G(iso, { weekday: 'short' }), dm = iso => G(iso, { day: 'numeric', month: 'short' }), long = iso => G(iso, { day: 'numeric', month: 'long' }), short = iso => `${wd3(iso)} ${dm(iso)}`;
  const daysTo = iso => B.diff(todayISO(), iso), hm = m => { m = Math.round(m); return m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}` : `${m} min`; };
  const clock = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
  const km = m => m >= 1000 ? `${(m / 1000).toFixed(m >= 10000 ? 1 : 2)} km` : `${Math.round(m)} m`;
  const pace = (sp, s, d) => !d || !s ? null : sp === 'run' ? clock(s / (d / 1000)) + '/km' : sp === 'swim' ? clock(s / (d / 100)) + '/100m' : sp === 'bike' ? (d / 1000 / (s / 3600)).toFixed(1) + ' km/h' : null;
  const ago = iso => { const m = Math.round((Date.now() - new Date(iso)) / 6e4); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };
  const SPORT = { swim: 'Swim', bike: 'Bike', run: 'Run', strength: 'Strength', brick: 'Brick', other: 'Other' }, ORDER = ['swim', 'bike', 'run', 'strength', 'team', 'other'];
  const ZONES = { rec: 'Rest', z1: 'Very easy', z2: 'Easy', z3: 'Tempo', ss: 'Sweet spot', z4: 'Threshold', z5: 'Fast', test: 'Test', drill: 'Drill', strength: 'Strength', unk: 'Unknown' };
  const TEAM = D.team || []; SPORT.team = TEAM[0]?.sport.replace(/^./, c => c.toUpperCase()) || 'Team'; // trainings and matches that are not on Garmin: the coach keeps them
  const fam = s => ORDER.includes(s) ? s : s === 'brick' ? 'bike' : 'other';
  const note = D.block?.note || '', num = r => +((note.match(r) || [])[1]) || null, er = (D.zones?.run || '').match(/HR (\d+)[–-](\d+)/);
  const Z = { ftp: D.thresholds?.ftp || num(/FTP\s*(\d+)/), lthr: D.thresholds?.lthr || num(/LTHR\s*(\d+)/), tp: (m => m ? +m[1] * 60 + +m[2] : null)(String(D.thresholds?.threshold_pace || '').match(/^(\d+):(\d\d)$/)) }; Z.easy = er ? [+er[1], +er[2]] : [Math.round((Z.lthr || 175) * .78), Math.round((Z.lthr || 175) * .85)];
  const cap = t => t.replace(/^./, c => c.toUpperCase()), title = s => { const p = (s.title || '').split(' — '); return cap(p.length > 1 && s.sport !== 'strength' ? p.slice(1).join(' — ') : (s.title || '').replace(' — ', ': ')); };

  // ---------- plan: the coach's days, with your own moves applied (a session keeps its original key)
  const base = (D.days || []).slice().sort((a, b) => a.date.localeCompare(b.date)); M.keyPlan(base);
  const S = { owner: false, activities: [], matches: {}, moves: {}, comments: {}, last_sync: null, sync_error: null, live: false, laps: {}, health: null, checkins: {} };
  const RACE = SEASON.race.short || SEASON.race.name, HOME = D.place || { lat: 46.74, lon: 7.65, tz: 'Europe/Zurich' }; // the race in a few words; where the athlete lives (sun and weather)
  const A = { D, P, SEASON, RACE, HOME, S, Z, planDays: base, planBy: {}, MX: { byKey: {}, extra: {} } };
  const teamBy = {}; for (const s of TEAM) (teamBy[s.date] ||= []).push({ o: { ...s, team: true }, sp: 'team', id: s.key, m: s.min, a: s.done ? { id: s.key, date: s.date, sport: 'team', team: true, duration_s: s.min * 60, distance_m: 0 } : null });
  A.team = iso => teamBy[iso] || []; A.TEAM = TEAM;
  A.does = k => !!(SEASON.course || {})[{ swim: 'swim_m', bike: 'bike_km', run: 'run_km' }[k]] || S.activities.some(a => a.sport === k && a.date >= SEASON.start) || base.some(d => (d.sessions || []).some(s => fam(s.sport) === k)); // is this sport part of the season? The rest is left out
  function rematch() {
    const by = Object.fromEntries(base.map(d => [d.date, { ...d, sessions: [] }]));
    for (const d of base) for (const s of d.sessions || []) { const to = S.moves[s.key] && S.moves[s.key] !== d.date ? S.moves[s.key] : d.date; s.plan_date = d.date; s.moved_from = to !== d.date ? d.date : null; (by[to] = by[to] || { date: to, sessions: [] }).sessions.push(s); }
    A.planDays = Object.values(by).sort((a, b) => a.date.localeCompare(b.date)); A.planBy = Object.fromEntries(A.planDays.map(d => [d.date, d])); A.MX = M.match(A.planDays, S.activities, S.matches);
  }
  rematch();
  const sugg = mon => { const taken = new Set(Object.values(A.MX.byKey).map(a => a.id)); return B.suggested(SEASON, mon, S.activities, taken); };
  const range = () => { const all = [A.planDays[0]?.date, A.planDays[A.planDays.length - 1]?.date, S.activities[0]?.date, todayISO(), TEAM[0]?.date, TEAM[TEAM.length - 1]?.date, ...Object.keys(SEASON.suggested || {}).map(m => addDays(m, 6))].filter(Boolean).sort(); return [all[0], all[all.length - 1]]; };
  const weekNo = iso => { const f = base[0]?.date; return !f || iso < monday(f) || iso > addDays(base[base.length - 1].date, 6) ? null : Math.floor(B.diff(monday(f), monday(iso)) / 7) + 1; };
  const phase = iso => { const i = Math.floor(B.diff(SEASON.start, iso) / 7); return SEASON.phases.find(p => i >= p.from && i <= p.to) || null; };

  // ---------- server
  async function send(method, path, body) {
    const r = await fetch('api/' + path, { method, credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }), j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Error ' + r.status); return j;
  }
  let healthAt = 0;
  async function load(fresh) {
    const h = fresh || Date.now() - healthAt > 6e5 ? fetch('api/health?days=400', { credentials: 'same-origin' }).then(r => r.ok ? r.json() : null).catch(() => null) : null;
    try { const r = await fetch('api/state', { credentials: 'same-origin' }); if (!r.ok) throw 0; const j = await r.json(); Object.assign(S, { comments: {} }, j, { live: true }); S.moves = S.moves || {}; S.routes = S.routes || {}; S.courses = S.courses || {}; S.comments = S.comments || {}; } catch { S.live = false; }
    const hh = await h; if (hh) { S.health = hh.days || []; healthAt = Date.now(); }
    if (S.owner) { const w = checkinWeek(); if (S.checkins[w] === undefined) S.checkins[w] = await send('GET', 'checkin/' + w).catch(() => undefined); }
    rematch();
  }
  const checkinWeek = () => { const t = todayISO(); return monday(dt(t).getDay() === 1 ? addDays(t, -1) : t); }; // on Monday: the week just finished
  async function lapsFor(id) {
    if (S.laps[id] !== undefined) return S.laps[id];
    try { const a = await (await fetch('api/activity/' + id, { credentials: 'same-origin' })).json(); S.laps[id] = a.laps || null; if (a.comment) S.comments['act:' + id] = a.comment; } catch { S.laps[id] = null; }
    return S.laps[id];
  }

  // ---------- small message at the bottom
  let tt; const hideToast = () => document.getElementById('toast')?.classList.remove('on');
  function toast(msg, { sub = '', undo = null, ms = 6000 } = {}) {
    let t = document.getElementById('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
    t.dataset.msg = msg; t.innerHTML = `<div>${esc(msg)}${sub ? `<small>${esc(sub)}</small>` : ''}</div>${undo ? '<button type="button">Undo</button>' : ''}`; if (undo) t.lastChild.onclick = () => { hideToast(); undo(); };
    requestAnimationFrame(() => t.classList.add('on')); clearTimeout(tt); tt = setTimeout(hideToast, ms);
  }

  // ---------- moving a session: shown at once, saved one by one, with Undo
  let moveQ = Promise.resolve();
  function move(key, to, { undoable = true, go = false } = {}) {
    const s = base.flatMap(d => d.sessions || []).find(x => x.key === key); if (!s) return;
    const from = S.moves[key] || s.plan_date; if (from === to) return;
    const put = day => { S.moves = { ...S.moves }; if (day === s.plan_date) delete S.moves[key]; else S.moves[key] = day; rematch(); };
    put(to); A.justMoved = key; if (go) A.goto(to, key); else A.render();
    const msg = `${title(s)} moved to ${wday(to)}`, undo = undoable ? () => move(key, from, { undoable: false, go }) : null;
    toast(msg, { sub: 'Updating Garmin…', undo, ms: 9000 });
    moveQ = moveQ.then(async () => {
      try { const g = (await send('PUT', 'move', { session_key: key, to_date: to })).garmin, t = document.getElementById('toast');
        if (t?.classList.contains('on') && t.dataset.msg === msg) toast(msg, { sub: !g ? '' : g.ok ? 'Garmin calendar updated. Sync your watch.' : g.msg, undo, ms: g && !g.ok ? 10000 : 6000 });
      } catch (e) { if (S.moves[key] === to || (to === s.plan_date && !S.moves[key])) { put(from); if (go) A.goto(from, key); else A.render(); } toast(`Couldn't move ${title(s)}`, { sub: e.message, ms: 10000 }); }
    });
  }

  // ---------- fitness line: the coach's log up to its last day, then live estimates (same formula as pmc.py)
  function pmc() {
    const all = P?.series || [], asOf = P?.summary?.as_of, today = todayISO(); if (!all.length || !asOf) return null;
    const by = {}; for (const a of S.activities) if (a.date > asOf && a.date <= today) by[a.date] = (by[a.date] || 0) + (M.estLoad(a, Z) ?? (a.training_load || 0));
    const plan = Object.fromEntries(all.filter(r => r.planned && r.date > today).map(r => [r.date, r.load])), rows = all.filter(r => r.date <= asOf).map(r => ({ ...r, planned: false }));
    let { ctl, atl } = rows[rows.length - 1]; const kc = 1 - Math.exp(-1 / 42), ka = 1 - Math.exp(-1 / 7), last = Object.keys(plan).sort().pop() || today, r1 = v => Math.round(v * 10) / 10;
    for (let d = addDays(asOf, 1); d <= (last > today ? last : today); d = addDays(d, 1)) { const planned = d > today, load = r1((planned ? plan[d] : by[d]) || 0), tsb = ctl - atl; ctl += (load - ctl) * kc; atl += (load - atl) * ka; rows.push({ date: d, load, ctl: r1(ctl), atl: r1(atl), tsb: r1(tsb), planned, live: !planned }); }
    const past = rows.filter(r => !r.planned), cur = past[past.length - 1], L = past.map(r => r.load), l7 = L.slice(-7), l28 = L.slice(-28), wk = past.length > 7 ? past[past.length - 8].ctl : null, fut = rows.filter(r => r.planned);
    return { rows, cur, asOf, ramp: wk === null ? null : r1(cur.ctl - wk), load7: Math.round(l7.reduce((t, v) => t + v, 0)), acwr: l28.length >= 21 && B.mean(l28) > 0 ? B.mean(l7) / B.mean(l28) : null, end: fut[fut.length - 1] || null };
  }
  return Object.assign(A, { M, B, Q, esc, fmt, todayISO, dt, addDays, monday, wday, wd3, dm, long, short, daysTo, hm, clock, km, pace, ago, SPORT, ORDER, ZONES, fam, title, cap, rematch, sugg, range, weekNo, phase, send, load, checkinWeek, lapsFor, toast, move, pmc, render() {} });
})();
