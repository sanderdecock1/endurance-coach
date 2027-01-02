// Exercises in 3D: the information button in a strength workout opens #move-<id>, the whole catalogue is #moves (under More).
// The list is moves.json, the player moves3d.js (both only loaded when needed), the 3D files live on their own address (HOST). See ../moves/README.md.
window.Moves = (function () {
  const A = window.App, V = window.Views, { esc, todayISO } = A, HOST = (A.D.moves_host || '').replace(/\/$/, '') + '/v1', body = document.body;
  const keep = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
  const ic = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, PREV = ic('M15 5l-7 7 7 7'), NEXT = ic('M9 5l7 7-7 7'), PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z" fill="currentColor"/></svg>', STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="4.5" width="4.6" height="15" rx="1.3" fill="currentColor"/><rect x="13.9" y="4.5" width="4.6" height="15" rx="1.3" fill="currentColor"/></svg>';
  const T = { id: null, sex: keep('mv-body') === 'female' ? 'female' : 'male', on: true, speed: 1, muscle: 0, miss: null, wrong: false, state: '', msg: '' }, thumb = id => `${HOST}/thumbs/${id}-${T.sex}.webp`;

  // ---------- the list
  let L = null, by = {}, asked = null, failed = false;
  const need = () => L ? Promise.resolve(L) : asked ||= fetch('moves.json').then(r => r.ok ? r.json() : Promise.reject(Error(r.status))).then(j => { L = j; by = Object.fromEntries(j.list.map(e => [e.i, e])); failed = false; const g = Object.fromEntries(j.groups); for (const e of j.list) e.s = [e.n, g[e.g], ...e.m.map(m => j.muscles[m[0]])].join(' ').toLowerCase(); return j; }).catch(e => { asked = null; failed = true; throw e; });
  const wait = what => failed ? `<p class="s">The ${what} didn't load. Check your connection.</p><p><button type="button" class="btn sm" data-mv="again">Try again</button></p>` : '<p class="s">Loading…</p>', got = () => { if (!L && !failed) need().then(() => A.render(), () => A.render()); };

  // ---------- which exercises belong to a workout: the coach's file gives every strength step its `moves`
  const parts = d => String(d || '').split('+').map(x => x.trim()), flat = s => (s?.steps || []).flatMap(x => x.repeat ? x.steps : [x]);
  const ofSession = s => flat(s).filter(x => x.moves?.length).flatMap(st => st.moves.map((id, k) => ({ id, st, k, dur: parts(st.dur).length === st.moves.length ? parts(st.dur)[k] : st.dur })));
  const session = over => { const m = String(over || '').match(/^#day-(\d{4}-\d\d-\d\d)(?:\.(\d+))?$/); return m ? V.items(m[1])[+(m[2] || 0)]?.s : null; };
  const planned = () => { const o = []; for (const d of A.planDays) if (d.date >= todayISO()) for (const s of d.sessions || []) if (s.sport === 'strength') for (const q of ofSession(s)) if (!o.includes(q.id)) o.push(q.id); return o; };
  let order = null; // the row of exercises the arrows walk through: what was on the page when one was opened

  // ---------- one exercise
  const FORM = () => T.miss === null ? '' : `<span class="fm2 ${T.wrong ? 'no' : 'yes'}">${T.wrong ? 'Mistake' : 'Right form'}</span>`;
  function controls() { return `<div class="mvc"><button type="button" class="pl2" data-mv="play" aria-label="${T.on ? 'Pause' : 'Play'}">${T.on ? STOP : PLAY}</button><input class="rg" type="range" min="0" max="100" value="0" step="1" aria-label="Move through the exercise"><button type="button" class="sp2" data-mv="speed" aria-label="Speed: ${T.speed === 1 ? 'normal' : T.speed === .5 ? 'half' : 'a quarter'}">${T.speed === 1 ? '1×' : T.speed === .5 ? '½×' : '¼×'}</button></div>`; }
  function move(id, over) {
    const s = session(over), row = s ? ofSession(s) : null, e = by[id]; let n = row ? row.findIndex(q => q.id === id) : -1; const ids = n >= 0 ? row.map(q => q.id) : order?.includes(id) ? order : L ? L.list.filter(q => q.g === e?.g).map(q => q.i) : [], at = ids.indexOf(id), here = n >= 0 ? row[n] : null, ar = (i, dir, l) => ids[i] ? `<a class="ar" href="#move-${esc(ids[i])}" data-${dir} aria-label="${l}">${dir === 'prev' ? PREV : NEXT}</a>` : `<a class="ar off" aria-disabled="true" aria-label="${l}">${dir === 'prev' ? PREV : NEXT}</a>`;
    const top = `<div class="pop-top"><button type="button" class="back" data-close>${PREV}<span>${s ? 'Workout' : 'Exercises'}</span></button><b>${ids.length > 1 ? `${at + 1} of ${ids.length}` : ''}</b><span class="ars">${ar(at - 1, 'prev', 'Previous exercise')}${ar(at + 1, 'next', 'Next exercise')}</span></div>`;
    if (!e) return { html: `${top}<div class="pop-in"><section class="sess"><h2 id="pop-t">${L ? 'Exercise not found' : 'Exercise'}</h2>${L ? '<p class="s">This exercise is not in the catalogue.</p><p><a class="btn sm ln" href="#moves">All exercises</a></p>' : wait('exercise')}</section></div>`, after() { got(); show(null); } };
    const twins = here ? here.st.moves : [], tabs = twins.length > 1 ? `<div class="pts mvt">${twins.map(q => `<a href="#move-${esc(q)}"${q === id ? ' aria-current="true"' : ''}>${esc(by[q]?.n || q)}</a>`).join('')}</div>` : '';
    const task = here ? `<div class="mvs"><b>${esc(here.dur || '')}</b><span>${[here.st.target, here.st.note].filter(Boolean).map(esc).join('. ')}</span></div>${here.st.moves_note ? `<p class="s">${esc(here.st.moves_note)}</p>` : ''}` : '';
    const miss = e.x.length ? `<section class="b"><h2>Common mistakes</h2><p class="s">Tap one to see it, then switch to the right form.</p><ul class="mvm">${e.x.map((x, i) => `<li><button type="button" data-mv="miss" data-i="${i}" aria-pressed="${T.id === id && T.miss === i}">${esc(x[2])}</button><div class="two2"${T.id === id && T.miss === i ? '' : ' hidden'} role="group" aria-label="Show"><button type="button" data-mv="wrong" aria-pressed="${T.wrong}">Mistake</button><button type="button" data-mv="right" aria-pressed="${!T.wrong}">Right form</button></div></li>`).join('')}</ul></section>` : '';
    const work = `<section class="b"><h2>Muscles that work</h2><p class="s">Tap one to see only that muscle.</p><ul class="mvw">${e.m.map(([m, v], i) => `<li><button type="button" data-mv="muscle" data-i="${i + 1}" aria-pressed="${T.id === id && T.muscle === i + 1}"><span>${esc(L.muscles[m])}</span><i aria-hidden="true"><u style="width:${Math.round(v * 100)}%"></u></i></button></li>`).join('')}</ul></section>`;
    return { html: `${top}<div class="mv3"><div class="stage"><img class="poster" src="${esc(thumb(id))}" alt="" aria-hidden="true"><p class="say" aria-live="polite"></p><span class="fmb">${T.id === id ? FORM() : ''}</span></div>${controls()}</div><div class="pop-in mvi">${tabs}<section class="sess"><h2 id="pop-t">${esc(e.n)}</h2>${task}</section>${miss}${work}<section class="b"><h2>Body</h2><div class="two2" role="group" aria-label="Body"><button type="button" data-mv="body" data-s="male" aria-pressed="${T.sex === 'male'}">Man</button><button type="button" data-mv="body" data-s="female" aria-pressed="${T.sex === 'female'}">Woman</button></div></section><p class="key">Drag to turn the body, pinch or scroll to zoom. The movement is calculated, not filmed, and the colours show roughly how hard a muscle works.</p></div>`, after(el) { show(id, el); } };
  }

  // ---------- the player: one for the whole app, it moves along with the panel
  let P = null, canvas = null, script = null, box = null, token = 0;
  const code = () => window.Moves3D ? Promise.resolve() : script ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'moves3d.js'; s.onload = ok; s.onerror = () => { script = null; s.remove(); no(Error('player')); }; document.head.append(s); });
  const say = t => { T.msg = t; const e = box?.querySelector('.say'); if (e) e.innerHTML = t; }, $ = s => box?.querySelector(s);
  const colour = () => P?.setColors(document.documentElement.classList.contains('night') ? '#ff4f9a' : '#d81b70', null);
  function frame(n) { const r = $('.mvc input'); if (r) { r.value = n; r.style.setProperty('--at', `${(100 * n / Math.max(1, P.frames - 1)).toFixed(1)}%`); } }
  function press() {
    if (!box) return; box.querySelectorAll('[data-mv=muscle]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === T.muscle)); box.querySelectorAll('.mvm li').forEach((li, i) => { const on = T.miss === i; li.firstChild.setAttribute('aria-pressed', on); li.lastChild.hidden = !on; li.querySelector('[data-mv=wrong]').setAttribute('aria-pressed', T.wrong); li.querySelector('[data-mv=right]').setAttribute('aria-pressed', !T.wrong); });
    $('.fmb').innerHTML = FORM(); const c = $('.mvc'), v = c.querySelector('input').value; const f = c.contains(document.activeElement) && document.activeElement.dataset.mv; c.outerHTML = controls(); const r = $('.mvc input'); r.max = Math.max(1, (P?.frames || 101) - 1); r.value = v; if (f) $(`.mvc [data-mv=${f}]`)?.focus();
  }
  async function show(id, el) {
    box = id ? el : null; body.classList.toggle('has-mv', !!id); dispatchEvent(new Event('mv')); if (!id) { P?.pause(); T.id = null; return; }
    const fresh = T.id !== id; if (fresh) Object.assign(T, { id, muscle: 0, miss: null, wrong: false, on: true, state: '' }); if (canvas) $('.stage').prepend(canvas); colour();
    if (!fresh && T.state === 'ok') { el.querySelector('.mv3').classList.add('ok'); press(); T.on ? P.play() : P.pause(); frame(P.frame); return; }
    const my = ++token; el.querySelector('.mv3').classList.remove('ok'); say('Loading…'); T.state = 'wait';
    try {
      await code(); if (my !== token) return;
      if (!P) { canvas = document.createElement('canvas'); canvas.setAttribute('role', 'img'); try { P = new window.Moves3D.ExercisePlayer(canvas, { data: HOST, calm: !!window.FX?.calm, onFrame: frame, onMuscle: m => { if (T.miss === null) { T.muscle = m === T.muscle ? 0 : m; P.select(T.muscle); press(); } } }); } catch (x) { console.warn('3D off:', x.message); canvas = null; T.state = 'no'; return say('This browser can\'t show 3D. The picture shows the start of the exercise.'); } colour(); $('.stage').prepend(canvas); }
      canvas.setAttribute('aria-label', `${by[id].n}, moving 3D figure`); P.speed = T.speed; const ok = await P.load(id, T.sex, by[id].m.map(m => m[1])); if (!ok || my !== token) return;
      T.state = 'ok'; say(''); $('.mv3')?.classList.add('ok'); press(); T.on && box ? P.play() : P.pause(); const q = nav(1); if (q) near(q);
    } catch (x) { if (my !== token || x.name === 'AbortError') return; console.warn('exercise:', x.message); T.state = 'bad'; say('The exercise didn\'t load. <button type="button" class="linkb" data-mv="again">Try again</button>'); }
  }
  const nav = d => box?.querySelector(`[data-${d > 0 ? 'next' : 'prev'}]`)?.getAttribute('href')?.slice(6), near = id => setTimeout(() => { if (T.state === 'ok') fetch(`${HOST}/clips/${id}-${T.sex}.gz`, { priority: 'low' }).catch(() => { }); }, 900); // the next one is ready when you tap the arrow
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-mv]'); if (!b) return; const k = b.dataset.mv, i = +b.dataset.i;
    if (k === 'again') { failed = false; T.state = ''; if (L) show(T.id, box); else A.render(); return; } if (k === 'body') { if (T.sex === b.dataset.s) return; T.sex = b.dataset.s; keep('mv-body', T.sex); T.state = ''; T.muscle = 0; T.miss = null; T.wrong = false; box.querySelectorAll('[data-mv=body]').forEach(q => q.setAttribute('aria-pressed', q.dataset.s === T.sex)); $('.poster').src = thumb(T.id); document.querySelectorAll('.mt').forEach(m => { m.firstChild.src = thumb(m.hash.slice(6)); }); press(); return show(T.id, box); }
    if (!P || T.state !== 'ok') return; const X = by[T.id].x, cmp = () => { P.compare(T.miss === null ? null : { id: X[T.miss][0], region: X[T.miss][1] }, T.wrong); };
    if (k === 'play') { T.on = !T.on; T.on ? P.play() : P.pause(); } if (k === 'speed') { T.speed = T.speed === 1 ? .5 : T.speed === .5 ? .25 : 1; P.speed = T.speed; }
    if (k === 'muscle') { if (T.miss !== null) { T.miss = null; T.wrong = false; cmp(); } T.muscle = T.muscle === i ? 0 : i; P.select(T.muscle); }
    if (k === 'miss') { T.muscle = 0; P.select(0); T.miss = T.miss === i ? null : i; T.wrong = T.miss !== null; cmp(); if (T.miss !== null && !T.on) { T.on = true; P.play(); } } if (k === 'wrong' || k === 'right') { T.wrong = k === 'wrong'; cmp(); }
    press();
  });
  document.addEventListener('input', e => { if (!e.target.closest('.mvc') || !P || T.state !== 'ok') return; if (T.on) { T.on = false; P.pause(); const b = $('.pl2'); b.innerHTML = PLAY; b.setAttribute('aria-label', 'Play'); } P.seek(+e.target.value); });
  new MutationObserver(colour).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  // ---------- the catalogue
  const F = { q: '', g: '' }, SAME = { rdl: 'romanian deadlift', ohp: 'overhead press', trx: 'suspension', abs: 'core', hamstrings: 'back of the thigh', hamstring: 'back of the thigh', quads: 'front of the thigh', quad: 'front of the thigh', delts: 'shoulder', adductors: 'inner thigh' }, bare = t => t.replace(/[^a-z0-9]/g, '');
  const hit = (e, w) => { const s = e.s, b = e.b ||= bare(s); return w.every(x => s.includes(x) || b.includes(bare(x) || x) || (x.length > 4 && x.endsWith('s') && b.includes(bare(x.slice(0, -1)))) || (SAME[x] && s.includes(SAME[x]))); };
  const tile = e => `<a class="mt" href="#move-${e.i}"><img src="${thumb(e.i)}" alt="" loading="lazy" decoding="async" width="240" height="240" onerror="this.style.visibility='hidden'"><b>${esc(e.n)}</b><small>${esc(L.muscles[e.m[0][0]])}</small></a>`;
  function found() { const w = F.q.toLowerCase().split(/\s+/).filter(Boolean); return L.list.filter(e => (!F.g || e.g === F.g) && hit(e, w)); }
  function results() {
    const R = found(), one = F.g || F.q.trim(); if (!R.length) return `<section class="b"><h2>Nothing found</h2><p class="s">No exercise with “${esc(F.q.trim())}”${F.g ? ' in this group' : ''}. Try a shorter word, like “press” or “row”.</p></section>`;
    return L.groups.map(([k, n]) => { const G = R.filter(e => e.g === k); return G.length ? `<section class="b mg" style="--n:${G.length}"><div class="hd2 c"><h2>${esc(n)}</h2><span class="mute">${G.length}${one ? '' : ' exercises'}</span></div><div class="mts">${G.map(tile).join('')}</div></section>` : ''; }).join('');
  }
  function moves() {
    const hero = `${V.bar()}<h1>Exercises</h1><p class="kick"><a href="#more">More</a> · ${L ? `${L.list.length} exercises in 3D` : 'in 3D'}</p>`; if (!L) return { hero, main: `<section class="b">${wait('list')}</section>`, after: got };
    const mine = planned(), P1 = mine.length ? `<section class="b" data-plan${F.g || F.q.trim() ? ' hidden' : ''}><div class="hd2 c"><h2>In your plan</h2><span class="mute">${mine.length}</span></div><div class="mts row" data-mine>${mine.filter(i => by[i]).map(i => tile(by[i])).join('')}</div></section>` : '';
    const main = `<div class="mvp"><section class="b"><label class="sr" for="mvq">Search exercises</label><input id="mvq" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" placeholder="Search, for example bench press" value="${esc(F.q)}"><div class="seg mvg scroll" role="group" aria-label="Part of the body"><button type="button" data-g="" aria-pressed="${!F.g}">All</button>${L.groups.map(([k, n]) => `<button type="button" data-g="${k}" aria-pressed="${F.g === k}">${esc(n)}</button>`).join('')}</div><p class="sr" aria-live="polite" id="mvn"></p></section>${P1}<div id="mvr">${results()}</div></div><p class="key credit">Exercises and 3D player: <a href="https://github.com/cihataykas/talktofit-3d-exercises">TalktoFit 3D Exercises</a> by Mustafa Cihat Aykaş (<a href="https://github.com/cihataykas/talktofit-3d-exercises/blob/main/LICENSE">MIT licence</a>). Gym machines: <a href="https://github.com/devteamdrew/gym3d">gym3d</a> (<a href="https://github.com/devteamdrew/gym3d/blob/main/LICENSE">MIT licence</a>). The movements are calculated, not filmed. This is not medical advice.</p>`;
    return { hero, main, after() {
      const q = document.getElementById('mvq'), r = document.getElementById('mvr'), upd = () => { r.innerHTML = results(); const p = document.querySelector('[data-plan]'); if (p) p.hidden = !!(F.g || F.q.trim()); document.getElementById('mvn').textContent = `${found().length} exercises`; }; q.oninput = () => { F.q = q.value; upd(); }; q.onkeydown = e => { if (e.key === 'Enter') q.blur(); };
      document.querySelector('.mvg').onclick = e => { const b = e.target.closest('button'); if (!b) return; F.g = b.dataset.g; document.querySelectorAll('.mvg button').forEach(x => x.setAttribute('aria-pressed', x === b)); upd(); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: window.FX?.calm ? 'auto' : 'smooth' }); };
      document.querySelector('.mvp').addEventListener('click', e => { const a = e.target.closest('.mt'); if (a) order = a.closest('[data-mine]') ? mine : L.groups.flatMap(([k]) => found().filter(x => x.g === k)).map(x => x.i); }, true); code().catch(() => { });
    } };
  }
  V.moves = moves; V.move = move;
  const ahead = el => { if (el.querySelector('a[href^="#move-"]')) { need().catch(() => { }); code().catch(() => { }); } }; // a workout with exercises is open: have the player ready
  return { need, show, ahead, thumb, get player() { return P; }, get state() { return T; }, get list() { return L; } };
})();
