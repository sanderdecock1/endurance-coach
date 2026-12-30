// Coach — data model: planned sessions (data.js) + done activities (/api/state) → matched days.
// No DOM here; index.html renders what this returns.
(function () {
  const FAMILY = { swim: 'swim', bike: 'bike', run: 'run', strength: 'strength', brick: 'bike', other: 'other' };

  // Stable key for a planned session: date, sport and its position among that sport's sessions that day.
  function keyPlan(days) {
    for (const d of days) {
      const n = {};
      (d.sessions || []).forEach(s => { const f = FAMILY[s.sport] || 'other'; n[f] = (n[f] || 0); s.key = `${d.date}:${f}:${n[f]}`; s.family = f; n[f]++; });
    }
  }

  // Match activities to planned sessions. Manual links (matches) win; then same day + same sport,
  // closest duration first. Returns { byKey: {sessionKey: activity}, extra: {date: [activity]} }.
  function match(days, activities, manual) {
    const byDate = {}; for (const a of activities) (byDate[a.date] = byDate[a.date] || []).push(a);
    const sessByKey = {}; for (const d of days) for (const s of d.sessions || []) sessByKey[s.key] = { s, date: d.date };
    const byKey = {}, used = new Set(), extra = {};
    for (const a of activities) {
      if (!(a.id in manual)) continue;
      const k = manual[a.id];
      used.add(a.id);
      if (k && sessByKey[k] && !byKey[k]) byKey[k] = a; else (extra[a.date] = extra[a.date] || []).push(a);
    }
    for (const d of days) {
      const free = (byDate[d.date] || []).filter(a => !used.has(a.id));
      for (const s of d.sessions || []) {
        if (byKey[s.key]) continue;
        const cands = free.filter(a => !used.has(a.id) && a.sport === s.family);
        if (!cands.length) continue;
        const want = (s.duration_min || 0) * 60;
        cands.sort((x, y) => Math.abs((x.duration_s || 0) - want) - Math.abs((y.duration_s || 0) - want));
        byKey[s.key] = cands[0]; used.add(cands[0].id);
      }
    }
    for (const a of activities) if (!used.has(a.id)) (extra[a.date] = extra[a.date] || []).push(a);
    return { byKey, extra };
  }

  // Status of a planned session on a given "today".
  const status = (s, done, today, date) => done ? 'done' : date < today ? 'missed' : date === today ? 'today' : 'planned';

  // ---------- numbers
  // "200 m", "1.5 km", "4×50 m"
  const parseDist = s => {
    const m = String(s || '').replace(/\s/g, '').match(/^(?:(\d+)[×x])?([\d.,]+)(km|m)$/i);
    if (!m) return null;
    const v = parseFloat(m[2].replace(',', '.')) * (m[3].toLowerCase() === 'km' ? 1000 : 1);
    return v * (m[1] ? +m[1] : 1);
  };
  // "10 min", "4 min 30 s", "45′", "1h30", "15 s", "60–90 s" (range → middle)
  const parseDur = s => {
    s = String(s || '').trim();
    let m;
    if ((m = s.match(/^(\d+)\s*h\s*(\d+)?$/i))) return (+m[1]) * 3600 + (+(m[2] || 0)) * 60;
    if ((m = s.match(/^(\d+(?:[.,]\d+)?)\s*(?:min|′|')(?:\s*(\d+)\s*s)?$/i))) return parseFloat(m[1].replace(',', '.')) * 60 + (+(m[2] || 0));
    if ((m = s.match(/^(\d+)(?:\s*[–-]\s*(\d+))?\s*(?:s|sec|″|")$/i))) return m[2] ? (+m[1] + +m[2]) / 2 : +m[1];
    return null;
  };
  // Estimated training load for a done activity (labelled as an estimate in the UI). Same model family as the coach's
  // load log: power TSS for bikes with power, HR-based (LTHR) otherwise, RPE-ish for strength.
  function estLoad(a, z) {
    const h = (a.duration_s || 0) / 3600;
    if (!h) return null;
    if (a.sport === 'bike' && (a.norm_power || a.avg_power) && z.ftp) { const IF = (a.norm_power || a.avg_power) / z.ftp; return Math.round(h * IF * IF * 100); }
    if (a.sport === 'strength') return Math.round(h * 60 * 0.25);
    if (a.avg_hr && z.lthr) { const r = a.avg_hr / z.lthr; return Math.round(h * r * r * 100); }
    return null;
  }

  // Flatten planned steps (expanding repeats) for lap alignment.
  function flatSteps(steps, out = []) {
    for (const st of steps || []) {
      if (st.repeat) for (let i = 0; i < st.repeat; i++) flatSteps(st.steps, out);
      else out.push(st);
    }
    return out;
  }
  // Try to align laps 1:1 with planned steps. Watches record one lap per workout step when the
  // Garmin workout was followed; otherwise we show laps on their own.
  function alignLaps(session, laps) {
    if (!laps?.length) return null;
    const steps = flatSteps(session.steps);
    if (!steps.length) return null;
    if (steps.length === laps.length) return steps.map((s, i) => ({ step: s, lap: laps[i] }));
    // pools: rests are separate zero-distance laps, or none at all
    const work = steps.filter(s => s.zone !== 'rec'), wl = laps.filter(l => (l.d || 0) > 0);
    if (work.length === wl.length) return work.map((s, i) => ({ step: s, lap: wl[i] }));
    return null;
  }

  // ---------- profiles: arrays of {w: seconds, h: 0..1, z: zone}
  const ZH = { rec: .14, z1: .3, drill: .3, strength: .4, z2: .46, z3: .6, ss: .7, z4: .8, test: .9, z5: 1, unk: .3 };
  const SWIM_PACE = 120; // s per 100 m when converting planned swim metres to time
  function planProfile(session) {
    if (session.sport === 'strength') return null;
    const steps = flatSteps(session.steps);
    if (!steps.length) return null;
    const segs = steps.map(st => {
      let w = parseDur(st.dur);
      if (w === null) { const d = parseDist(st.dur); if (d !== null) w = d / 100 * SWIM_PACE; }
      return { w, h: ZH[st.zone] ?? .3, z: st.zone || 'z1', name: st.name };
    });
    const known = segs.filter(s => s.w !== null);
    if (known.length < segs.length / 2) return null;
    const avg = known.reduce((a, s) => a + s.w, 0) / known.length;
    segs.forEach(s => { if (s.w === null) s.w = avg; });
    return segs;
  }
  // Zone limits. Bike: share of FTP (season plan). Run: easy range from the coach, then share of threshold heart rate.
  const bikeZones = z => { const w = f => Math.round(f * z.ftp); return [['z1', 0, w(.6) - 1], ['z2', w(.6), w(.75)], ['z3', w(.75) + 1, w(.88) - 1], ['ss', w(.88), w(.93)], ['z4', w(.93) + 1, w(1.05)], ['z5', w(1.05) + 1, 9999]]; };
  const hrZones = z => { const e = z.easy || [Math.round(z.lthr * .78), Math.round(z.lthr * .85)], t3 = Math.round(z.lthr * .94);
    return [['z1', 0, e[0] - 1], ['z2', e[0], e[1]], ['z3', e[1] + 1, t3], ['z4', t3 + 1, z.lthr], ['z5', z.lthr + 1, 999]]; };
  function zoneOf(a, lap, z) {
    const p = lap ? (lap.np || lap.p) : (a.norm_power || a.avg_power);
    if (a.sport === 'bike' && p && z.ftp) return bikeZones(z).find(q => Math.round(p) <= q[2])[0];
    const hr = lap ? lap.hr : a.avg_hr;
    if (hr && z.lthr) return hrZones(z).find(q => Math.round(hr) <= q[2])[0];
    return 'unk';
  }
  function doneProfile(a, laps, z) {
    if (laps && laps.length > 1) return laps.map(l => {
      const zone = (a.sport === 'swim' && !(l.d > 0)) ? 'rec' : zoneOf(a, l.hr || l.p ? l : null, z);
      return { w: l.t || 0, h: ZH[zone], z: zone };
    }).filter(s => s.w > 0);
    if (!a.duration_s) return null;
    const zone = zoneOf(a, laps?.length && (laps[0].hr || laps[0].p) ? laps[0] : null, z);
    return [{ w: a.duration_s, h: ZH[zone], z: zone }];
  }

  // Hill-adjusted ("flat-equivalent") distance for running: each metre climbed costs about as much as
// 4 m on the flat, each metre descended gives back about 2 m (gentle grades; steep descents give back less).
function flatEq(d, gain, loss) { if (!d) return null; return d + 4 * (gain || 0) - 2 * (loss || 0); }
window.CoachModel = { flatEq, keyPlan, match, status, parseDist, parseDur, estLoad, flatSteps, alignLaps, planProfile, doneProfile, zoneOf, hrZones, bikeZones, ZH };
})();
