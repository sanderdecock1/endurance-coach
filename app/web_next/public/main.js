// Router, the mountain in the header, and all events.
(function () {
  const A = window.App, V = window.Views, { S, B, SEASON, esc, addDays, monday, todayISO, dm, hm } = A, $ = s => document.querySelector(s), body = document.body, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAB = { today: 0, wall: 0, load: 1, race: 2, road: 2, checkin: 3, more: 3, moves: 3 }, NAME = { moves: 'Exercises', wall: 'Home', today: 'Home', week: 'Week', load: 'Progress', race: 'Race', road: 'Road', checkin: 'Check-in', more: 'More', print: 'Swim sheets' };
  let cur = { v: null }, pop = null, page = null, W = [], N = 34, U = null, whole = true, flying = 0;
  const wx = s => Math.max(0, Math.min(N - .05, B.diff(SEASON.start, s) / 7 + .07));

  // ---------- the mountain
  let scene = null, tried = false, marks = [];
  const flags = () => [{ d: todayISO(), t: 'You are here', c: 'me' }, ...SEASON.checkpoints.filter(c => c.test || c.big).map(c => ({ d: c.date, t: c.title, c: c.big ? 'a' : '' }))];
  function setPins() { $('#pins').innerHTML = ''; marks = flags().map(m => { const e = document.createElement('div'); e.className = 'pin ' + m.c; e.innerHTML = `<i></i><span>${esc(m.t)}</span>`; $('#pins').append(e); return { x: wx(m.d), c: m.c, e, w: e.lastChild.offsetWidth || 90 }; }); }
  let taken = []; const measure = () => { const hb = $('.hero').getBoundingClientRect(); taken = [...document.querySelectorAll('#hero :is(h1,.lead,.rk,.bar,.btn)')].filter(e => e.offsetWidth).map(e => { const r = document.createRange(); r.selectNodeContents(e); const b = e.matches('.btn') ? e.getBoundingClientRect() : r.getBoundingClientRect(); return [b.left - 8, b.top - hb.top - 8, b.right + 8, b.bottom - hb.top + 8]; }); };
  function frame(project, s) {
    const busy = taken.slice();
    for (const m of marks.slice().sort((a, b) => (b.c ? 1 : 0) - (a.c ? 1 : 0))) {
      const p = project(s.crest(m.x)), far = m.x - s.u, now = wx(todayISO()); let on = !!p && p.x > 4 && p.x < s.W - 40 && p.y > 60;
      on = on && (s.mode === 'road' ? far > -2 && far < 10 : s.mode === 'today' ? m.x > now - 1 && m.x < now + 6 && m.c !== 'me' : s.mode === 'stage' ? false : !!m.c);
      if (on) { const flip = p.x + m.w > s.W - 8, x0 = flip ? p.x - m.w : p.x, r = [x0 - 6, p.y - 62, x0 + m.w + 6, p.y]; if (busy.some(t => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1])) on = false; else { busy.push(r); m.e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; m.e.lastChild.style.transform = flip ? 'translateX(calc(-100% + 2px))' : ''; } }
      m.e.style.visibility = on ? 'visible' : 'hidden';
    }
  }
  function flat() { // for phones without WebGL: the same season as a drawn ridge
    const el = $('.flat'), w = el.clientWidth, h = el.clientHeight; if (!w || !W.length) return; const k = h * .42 / 14, now = U ?? wx(todayISO()), x = i => (i + .5) / N * w, y = v => h * .82 - v * k, p = W.map((q, i) => [x(i), y(q.h)]), L = a => a.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('');
    const c = Math.min(N - 1, Math.floor(now)), t = wx(todayISO()), done = p.slice(0, Math.floor(t) + 1);
    el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="M0 ${h * .62}L${w * .14} ${h * .44}L${w * .27} ${h * .58}L${w * .45} ${h * .36}L${w * .6} ${h * .54}L${w * .8} ${h * .33}L${w} ${h * .5}V${h}H0Z" fill="#33415c"/><path d="M0 ${p[0][1]}${L(p).replace('M', 'L')}L${w} ${p[N - 1][1]}V${h}H0Z" fill="#16283a"/><path d="${L(p)}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 5"/><path d="${L(done)}" fill="none" stroke="#f2c21b" stroke-width="5"/><circle cx="${p[c][0]}" cy="${p[c][1]}" r="8" fill="#f2c21b" stroke="#0b1622" stroke-width="3"/></svg>`;
  }
  function mountain(mode, u) {
    const H = W.map(w => Math.max(.3, w.h)), now = wx(todayISO());
    if (!tried) { tried = true; try { if (!A.Q.has('flat')) scene = window.Scene.init($('#gl'), H, now, frame, () => { scene = null; body.classList.replace('gl', 'nogl'); flat(); }); } catch (e) { console.warn('3D off:', e.message); scene = null; } body.classList.add(scene ? 'gl' : 'nogl'); setPins(); }
    if (scene) { scene.update(H, now); scene.go(mode, u); measure(); } else flat();
  }

  // ---------- road controls
  function strip() {
    const el = $('.strip svg'); if (!el) return; const w = el.clientWidth, h = el.clientHeight, base = h - 22, k = (base - 6) / Math.max(14, ...W.map(q => q.h)), bw = w / N; let o = '';
    W.forEach((q, i) => { const sel = Math.floor(Math.min(U, N - .01)) === i; o += `<rect x="${(i * bw + 1).toFixed(1)}" y="${(base - q.h * k).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${(q.h * k).toFixed(1)}" fill="${sel ? '#f2c21b' : q.kind === 'done' ? '#fff' : 'rgba(255,255,255,.42)'}"/>`; });
    SEASON.phases.forEach(p => { if (p.label) o += `<text x="${(p.from * bw + 1).toFixed(1)}" y="${h - 4}" fill="#fff" font-size="13" font-weight="750" style="font-stretch:64%">${esc(p.label)}</text>`; });
    el.innerHTML = o + `<path d="M${U * bw} 0V${base}" stroke="#fff" stroke-width="2"/>`;
  }
  function setU(v, all) {
    const rk = $('.rk'); if (!rk) return; U = Math.max(0, Math.min(N - .01, v)); whole = !!all; const i = Math.floor(U), w = W[i], end = U > N - .35, now = W.findIndex(q => q.kind === 'now'), wn = A.weekNo(w.start), first = A.planDays[0]?.date, total = first ? N - Math.floor(B.diff(SEASON.start, monday(first)) / 7) : N, k = first ? i - (N - total) + 1 : 0, L = rk.children, race = SEASON.race;
    L[0].textContent = all ? `${dm(todayISO())}: ${A.daysTo(race.date) > 0 ? Math.ceil(A.daysTo(race.date) / 7) + ' weeks to go' : 'the season is done'}` : end ? A.long(race.date) : `${i === now ? 'This week' : i === now + 1 ? 'Next week' : k > 0 ? `Week ${k} of ${total}` : i < now ? 'Done' : 'Coming up'}, from ${dm(w.start)}`;
    L[1].textContent = all ? `The road to ${A.RACE}` : end ? A.RACE : w.phase.name; L[2].textContent = all ? `From ${Math.round(Math.min(...W.slice(0, 8).map(q => q.h).filter(Boolean)))} to ${Math.round(Math.max(...W.map(q => q.h)))} hours a week` : end ? race.sub : w.label.replace(/^./, c => c.toUpperCase()); L[3].textContent = all ? 'Drag over the weeks below to travel along it.' : end ? race.text : w.phase.text;
    const r = $('.strip input'); r.value = U; r.setAttribute('aria-valuetext', `${dm(w.start)}, ${w.phase.name}, ${w.label}`); strip(); mountain(all ? 'over' : 'road', U);
  }
  const land = () => { cancelAnimationFrame(flying); flying = 0; const b = $('#fly'); if (b) b.textContent = 'Fly the season'; };
  function fly() { if (flying) return land(); setU(U > N - 1 || whole ? wx(todayISO()) : U); $('#fly').textContent = 'Stop'; let last = 0; const f = t => { const d = last ? Math.min(.05, (t - last) / 1000) : 0; last = t; setU(U + d * 1.55); if (U >= N - .02) return land(); flying = requestAnimationFrame(f); }; flying = requestAnimationFrame(f); }

  // ---------- router
  // A workout is not a page: it opens on top of the page you are on (its "base"), and closing it brings you back to the same spot.
  // Home is one page with two faces: the big screen (wall) and the phone (today). A week is a panel too.
  const home = () => ({ v: window.Wall.big() ? 'wall' : 'today' });
  const parse = h => { if (A.D.shared) return home(); /* the shared link has this one page */ const m = (h ?? location.hash).match(/^#(today|wall|day|week|race|road|load|checkin|moves|move|more|info|print|weather|route|tips)(?:-(.+))?$/) || [, 'today']; if (m[1] === 'today' || m[1] === 'wall') return home(); if (m[1] === 'tips') return { v: 'move', arg: 'tips' }; if (m[1] === 'weather') return { v: 'move', arg: 'weather' }; if (m[1] === 'route') return { v: 'move', arg: 'route-' + (m[2] || 'run') }; return m[1] === 'day' && !m[2] ? { v: 'day', arg: todayISO() } : { v: m[1] === 'info' ? 'more' : m[1], arg: m[2] }; };
  const P = $('#pop'), scrim = $('#scrim'), hashOf = c => '#' + (c.v === 'wall' ? 'today' : c.v) + (c.arg ? '-' + c.arg : ''), spot = {}; let from = null;
  function draw() {
    page = V[cur.v](cur.arg); W = V.weeks(); N = W.length; body.dataset.v = cur.v; body.classList.toggle('scene', !!page.scene); body.classList.toggle('printing', cur.v === 'print');
    $('#hero').innerHTML = page.hero; $('#main').innerHTML = page.main; if (page.scene === 'road') { if (U === null) U = wx(todayISO()); $('.strip input').oninput = e => { land(); setU(+e.target.value); }; $('#fly').onclick = fly; $('#all').onclick = () => { land(); setU(wx(todayISO()), true); }; setU(U, whole); }
    page.after?.();
  }
  function drawPop(fresh) {
    const y = P.querySelector('.pop-in')?.scrollTop || 0, old = P.dataset.k, up = pop && (old?.startsWith('#move-') && !pop.mv || old?.startsWith('#day-') && pop.wk) ? old : ''; if (/^#(day|week)-/.test(old || '')) spot[old] = y; P.dataset.k = pop ? (pop.wk ? '#week-' : pop.mv ? '#move-' : '#day-') + pop.arg : ''; if (!pop?.mv) window.Moves?.show(null); if (!pop) { if (!P.hidden && P.classList.contains('on')) { P.classList.remove('on'); scrim.classList.remove('on'); body.classList.remove('has-pop'); for (const e of ['.hero', '#main', 'nav.tabs']) $(e).inert = false; const done = () => { if (!pop) { P.hidden = scrim.hidden = true; P.innerHTML = ''; } }; still ? done() : setTimeout(done, 240); const q = from && [...document.querySelectorAll(`[href="${CSS.escape(from)}"],[data-go="${CSS.escape(from)}"]`)].find(e => e.offsetWidth); q?.focus({ preventScroll: true }); from = null; } return; }
    const d = pop.wk ? V.weekPanel(pop.arg, NAME[cur.v] || 'Back') : pop.mv ? V.move(pop.arg, history.state?.over) : V.day(pop.arg, history.state?.over ? 'Week' : NAME[cur.v] || 'Back'); P.hidden = scrim.hidden = false; P.classList.toggle('rt', !!d.rt); P.innerHTML = d.html; d.after(P); pop.iso = d.iso; pop.shown = true; if (!fresh || up) P.querySelector('.pop-in').scrollTop = fresh ? spot[P.dataset.k] || 0 : y;
    if (!P.classList.contains('on')) { P.offsetWidth; P.classList.add('on'); scrim.classList.add('on'); body.classList.add('has-pop'); for (const e of ['.hero', '#main', 'nav.tabs']) $(e).inert = true; P.focus({ preventScroll: true }); } else if (fresh && !P.contains(document.activeElement)) (up && [...P.querySelectorAll('a.inf,.ws')].find(a => (a.dataset.go || a.hash) === up) || P).focus({ preventScroll: true });
  }
  const swap = h => { history.replaceState(history.state, '', h); route(); }; // to another workout without a new step back
  function close() { if (history.state?.app) history.back(); else { const b = history.state?.base || '#today'; history.replaceState(null, '', b); route(); } }
  A.goto = (day, key) => { const L = V.items(day), n = L.findIndex(q => q.id === key), h = `#day-${day}${n > 0 ? '.' + n : ''}`; pop ? swap(h) : location.hash = h; };
  let seq = 0; const pos = {}; history.scrollRestoration = 'manual';
  async function route(keep) {
    let b = parse(), np = null; const my = ++seq;
    if (b.v === 'move') { np = { arg: b.arg || '', mv: true }; if (!history.state?.base) history.replaceState({ base: cur.v ? hashOf(cur) : ['weather', 'tips'].includes(b.arg) ? '#today' : b.arg?.startsWith('route-') ? '#more' : '#moves', app: !!cur.v, over: pop && !pop.mv ? (pop.wk ? '#week-' : '#day-') + pop.arg : null }, ''); if (!from) from = location.hash; b = parse(history.state.base); }
    else if (b.v === 'day' || b.v === 'week') { const wk = b.v === 'week'; np = { arg: b.arg || (wk ? monday(todayISO()) : ''), wk }; if (!history.state?.base) history.replaceState({ base: cur.v ? hashOf(cur) : '#today', app: !!cur.v, over: !wk && pop?.wk ? '#week-' + pop.arg : null }, ''); if (!from) from = location.hash; b = parse(history.state.base); }
    if (b.v === 'week' || b.v === 'day') b = home(); // an address remembered from before weeks were panels
    const changed = b.v !== cur.v || b.arg !== cur.arg, y = scrollY; if (changed || keep) { land(); if (cur.v) pos[hashOf(cur)] = y; if (b.v === 'road' && cur.v !== 'road') { U = wx(todayISO()); whole = true; } cur = b;
      document.querySelectorAll('nav.tabs a').forEach((a, i) => i === TAB[b.v] ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); draw(); scrollTo(0, !changed ? y : fwd ? 0 : pos[hashOf(cur)] || 0); }
    fwd = false; document.title = np ? np.arg === 'weather' ? 'Weather' : np.arg.startsWith('route-') ? 'Routes' : np.arg === 'tips' ? 'Good to know' : np.mv ? 'Exercise' : np.wk ? 'Week' : 'Workout' : A.D.shared && A.D.athlete?.name ? `${A.D.athlete.name}'s training` : NAME[b.v] || 'Coach'; const fresh = !np || np.arg !== pop?.arg || !!np.mv !== !!pop?.mv || !!np.wk !== !!pop?.wk; if (np) np.shown = !!pop; pop = np; drawPop(fresh);
    if (A.justMoved) { const k = `.ws[data-key="${CSS.escape(A.justMoved)}"]`, e = $('#pop ' + k) || $(k); if (e) { e.classList.add('just'); if (keyed) e.focus(); } A.justMoved = null; keyed = false; }
    if (pop && S.live) { const d = pop.iso, ids = S.activities.filter(a => a.date === d && S.laps[a.id] === undefined).map(a => a.id); if (ids.length) { await Promise.all(ids.map(A.lapsFor)); if (my === seq && !typing()) drawPop(false); } }
  }
  let fwd = true; document.addEventListener('click', e => { if (e.target.closest('a[href^="#"],.ws.mv,.wk')) fwd = true; }, true); // anything else that changes the address is the back button
  A.render = () => route(true);
  const typing = () => document.activeElement?.matches?.('textarea,input:not([type=range]),select') || $('form[data-dirty]');
  addEventListener('hashchange', () => route()); let rw = innerWidth;
  addEventListener('resize', () => { if (page && (cur.v === 'wall' || cur.v === 'today') && home().v !== cur.v && !typing()) { rw = innerWidth; return route(true); } if (innerWidth === rw) return; rw = innerWidth; if (!page) return; page.after && cur.v !== 'checkin' && page.after(); if (pop && !typing()) drawPop(false); if (cur.v === 'road') { strip(); if (!scene) flat(); } else if (page.scene && !scene) flat(); measure(); });

  // ---------- clicks and forms
  if (A.D.shared) { body.classList.add('shared'); addEventListener('click', e => { if (e.target.closest?.('a[href^="#"],.ws,.wk')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true); }
  async function sync(btns) { btns.forEach(b => { b.disabled = true; b.classList.add('spin'); }); let bad = null; try { await A.send('POST', 'sync'); } catch (e) { bad = e.message; } S.laps = {}; await A.load(true); if (bad) S.sync_error = bad; route(true); A.toast(bad ? 'Garmin sync didn\'t work' : 'Garmin is up to date', { sub: bad || '' }); }
  document.addEventListener('click', async e => {
    const t = e.target; if (t.closest('[data-close]')) return close(); const inp = pop && t.closest(pop.wk ? '#pop a[href^="#week-"]' : pop.mv ? '#pop a[href^="#move-"]' : '#pop a[href^="#day-"]'); if (inp) { e.preventDefault(); return swap(inp.getAttribute('href')); } if (t.closest('[data-sync]')) return sync([...document.querySelectorAll('[data-sync]')]);
    if (t.closest('[data-logout]')) { await A.send('POST', 'logout').catch(() => { }); S.checkins = {}; await A.load(); return route(true); }
    const um = t.closest('[data-unmove]'); if (um) return A.move(um.dataset.unmove, um.dataset.to, { go: true });
    if (Date.now() - dropAt < 300) return e.preventDefault();
    const rl = t.closest('[data-relink]'); if (rl) { try { await A.send('PUT', 'match', { activity_id: +rl.dataset.relink, reset: true }); } catch (x) { A.toast('That didn\'t work', { sub: x.message }); } await A.load(); return route(true); }
    const mv = t.closest('.ws.mv'); if (mv) { location.hash = mv.dataset.go; return; } const row = t.closest('.wk[data-href]'); if (row && !t.closest('a')) location.hash = row.dataset.href;
  });
  document.addEventListener('input', e => { const f = e.target.closest('.cform,#checkin'); if (f) f.dataset.dirty = 1; });
  document.addEventListener('change', async e => {
    const mv = e.target.closest('[data-move]'); if (mv) return A.move(mv.dataset.move, mv.value, { go: true });
    const l = e.target.closest('[data-link]'); if (!l) return; try { await A.send('PUT', 'match', { activity_id: +l.dataset.link, session_key: l.value === '__none' ? null : l.value }); } catch (x) { A.toast('That didn\'t work', { sub: x.message }); } l.blur(); await A.load(); route(true);
  });
  document.addEventListener('submit', async e => {
    const f = e.target; e.preventDefault(); const b = f.querySelector('[type=submit]'), out = f.querySelector('.saved,.err'); b.disabled = true;
    try {
      if (f.id === 'login') { await A.send('POST', 'login', { pin: f.querySelector('#pin').value }); document.activeElement?.blur(); await A.load(); route(true); return; }
      if (f.id === 'checkin') { const o = {}; for (const [k, v] of new FormData(f)) if (v !== '') o[k] = /^(overall|sleep|stress|motivation|calf|shoulder|hours)$/.test(k) ? +v : v; await A.send('PUT', 'checkin/' + f.dataset.week, o); S.checkins[f.dataset.week] = { ...o, _questions: S.checkins[f.dataset.week]?._questions, updated_at: new Date().toISOString() }; }
      if (f.classList.contains('cform')) { const t = f.dataset.target, q = f.elements, o = { target: t, text: q.text.value, rpe: q.rpe.value || null, pain: q.pain.value || null }; await A.send('PUT', 'comment', o); S.comments[t] = { text: o.text, rpe: o.rpe ? +o.rpe : null, pain: o.pain !== null ? +o.pain : null, updated_at: new Date().toISOString() }; }
      delete f.dataset.dirty; out.textContent = 'Saved for your coach'; out.className = 'saved';
    } catch (x) { if (out) { out.textContent = x.message; out.className = 'err'; } } finally { b.disabled = false; }
  });

  // ---------- drag a session to another day (mouse: press and move, touch: press and hold, keys: arrows)
  let drag = null, dropAt = 0, keyed = false;
  function start() { const d = drag, r = d.el.getBoundingClientRect(); d.on = true; d.dx = d.x0 - r.left; d.dy = d.y0 - r.top; d.g = document.createElement('div'); d.g.className = 'dragged'; d.g.style.width = r.width + 'px'; d.g.innerHTML = d.el.outerHTML.replace(/ (tabindex|data-key|data-day|role)="[^"]*"/g, '') + '<span class="to"></span>'; body.append(d.g); d.el.classList.add('ph'); body.classList.add('dragging'); if (d.touch) navigator.vibrate?.(12); drift(d.x0, d.y0); d.raf = requestAnimationFrame(scroller); }
  function drift(x, y) { const d = drag; d.x = x; d.y = y; d.g.style.transform = `translate(${x - d.dx}px,${y - d.dy}px) rotate(-1.5deg)`; const day = document.elementFromPoint(x, y)?.closest('[data-drop]')?.dataset.drop || null; if (day === d.day) return; d.day = day; document.querySelectorAll('.drop').forEach(e => e.classList.remove('drop')); const ok = day && day !== d.from; if (ok) document.querySelectorAll(`[data-drop="${day}"]`).forEach(e => e.classList.add('drop')); d.g.lastChild.textContent = ok ? `Move to ${A.wday(day)}` : 'Drop on another day'; }
  function scroller() { if (!drag?.on) return; const y = drag.y, bot = innerHeight - (innerWidth >= 960 ? 40 : 90), v = y < 90 ? -Math.min(18, (90 - y) / 4) : y > bot ? Math.min(18, (y - bot) / 4) : 0; if (v) { (drag.el.closest('.pop-in') || window).scrollBy(0, v); drift(drag.x, drag.y); } drag.raf = requestAnimationFrame(scroller); }
  function stop(commit) { const d = drag; drag = null; if (!d) return; clearTimeout(d.hold); if (!d.on) return; cancelAnimationFrame(d.raf); dropAt = Date.now(); d.g.remove(); body.classList.remove('dragging'); d.el.classList.remove('ph'); document.querySelectorAll('.drop').forEach(e => e.classList.remove('drop')); if (commit && d.day && d.day !== d.from) A.move(d.key, d.day); }
  const grab = (el, x, y, touch) => ({ el, key: el.dataset.key, from: el.dataset.day, x0: x, y0: y, x, y, on: false, touch });
  document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || e.button) return; const el = e.target.closest('.ws.mv'); if (!el) return; e.preventDefault(); drag = grab(el, e.clientX, e.clientY, false); });
  addEventListener('pointermove', e => { if (!drag || drag.touch) return; if (!drag.on && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 5) start(); if (drag.on) drift(e.clientX, e.clientY); });
  addEventListener('pointerup', () => { if (drag && !drag.touch) stop(true); });
  let sw = null;
  document.addEventListener('touchstart', e => { const t = e.touches[0], el = e.target.closest('.ws.mv'); sw = e.touches.length === 1 && (pop || cur.v === 'checkin') && !e.target.closest('.scroll,textarea,select,input,form,.ride,.chart,.pop-top,.mv3') ? [t.clientX, t.clientY] : null; if (!el || e.touches.length > 1) return; drag = grab(el, t.clientX, t.clientY, true); drag.hold = setTimeout(() => { if (drag && !drag.on) start(); }, 260); }, { passive: true });
  addEventListener('touchmove', e => { if (!drag?.touch) return; const t = e.touches[0]; if (!drag.on) { if (Math.hypot(t.clientX - drag.x0, t.clientY - drag.y0) > 8) stop(false); return; } e.preventDefault(); drift(t.clientX, t.clientY); }, { passive: false });
  addEventListener('touchend', e => { if (drag?.touch) stop(true); if (!sw || Date.now() - dropAt < 400) return; const t = e.changedTouches[0], dx = t.clientX - sw[0], dy = t.clientY - sw[1]; sw = null; if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * .6) return; const h = $(`${pop ? '#pop ' : '#hero '}${dx < 0 ? '[data-next]' : '[data-prev]'}`)?.getAttribute('href'); if (h) { fwd = true; pop ? swap(h) : location.hash = h; } });
  // pull the panel down by its top bar to close it (phone)
  let pull = null; P.addEventListener('touchstart', e => { pull = innerWidth < 960 && e.target.closest('.pop-top') ? e.touches[0].clientY : null; }, { passive: true }); P.addEventListener('touchmove', e => { if (pull === null) return; const d = Math.max(0, e.touches[0].clientY - pull); P.style.transition = 'none'; P.style.transform = `translateY(${d}px)`; }, { passive: true }); P.addEventListener('touchend', e => { if (pull === null) return; const d = e.changedTouches[0].clientY - pull; pull = null; sw = null; P.style.transition = P.style.transform = ''; if (d > 110) close(); });
  addEventListener('touchcancel', () => { if (drag?.touch) stop(false); }); document.addEventListener('contextmenu', e => { if (e.target.closest('.ws.mv')) e.preventDefault(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && drag) return stop(false); if (e.key === 'Escape' && pop) return close(); const el = e.target.closest?.('.ws.mv'); if (!el) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); location.hash = el.dataset.go; return; } const st = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key]; if (!st) return; e.preventDefault(); const to = addDays(el.dataset.day, st); if (monday(to) !== monday(el.dataset.day)) return; keyed = true; A.move(el.dataset.key, to); });

  // ---------- stay fresh: new Garmin activities show up while the page is open; a new day starts by itself
  let day = todayISO(); const mark = () => [S.activities.length, S.live, S.health?.length, S.health?.at(-1)?.readiness, JSON.stringify(S.moves), JSON.stringify(S.matches)].join();
  async function refresh() { if (document.visibilityState !== 'visible' || drag || flying) return; const m = mark(); await A.load(); const nd = todayISO() !== day; if ((mark() !== m || nd) && !typing()) { day = todayISO(); if (nd) setPins(); route(true); } }
  document.addEventListener('visibilitychange', refresh); setInterval(refresh, 120000);
  A.load().then(async () => { await route(); document.fonts.ready.then(() => { marks.forEach(m => m.w = m.e.lastChild.offsetWidth || 90); if (cur.v === 'road') measure(); }); });
})();
