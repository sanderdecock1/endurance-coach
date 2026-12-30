// Talk to the coach: a round button with the coach on every page, a sheet on a phone, a window in the corner on a big screen.
// The site only keeps the messages. The answers come from the coach program on the PC (tools/coachchat), so the coach sleeps when the PC is off.
(function () {
  const A = window.App, NAME = A.D.coach_name || 'Coach Puckie', { S, esc } = A, body = document.body, phone = () => innerWidth < 960, $ = (s, r = W) => r.querySelector(s);
  // Coach Puckie: a Chartreux cat with copper eyes and a whistle (other faces: tools/avatars.js). Moods (data-mood): calm, think, happy, sleep.
  const FACE = `<svg class="cface" viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" fill="#f3c56b"/><path d="M-4 62 18 34l10 11 16-23 18 24 9-9 29 27v32H-4Z" fill="#a98a6a"/><path d="m44 22 9 12-6-1-4 4-5-4-3 2ZM18 34l6 7-5-1-4 3-4-1Z" fill="#fff6e0"/><path d="M-2 76q50-14 100 0v24H-2Z" fill="#6f7f5c"/><path d="M13 100c0-19 14-27 35-27s35 8 35 27Z" fill="#66707f"/><path d="M35 100c0-13 5-19 13-19s13 6 13 19Z" fill="#7f8a99"/>
  <path d="M21 47C16 34 15 22 18 14c9 2 18 8 23 16ZM75 47c5-13 6-25 3-33-9 2-18 8-23 16Z" fill="#66707f"/><path d="M24 36c-3-6-4-11-3-16 5 2 10 6 13 10ZM72 36c3-6 4-11 3-16-5 2-10 6-13 10Z" fill="#4a4550"/>
  <path d="M48 25c-19 0-29 11-29 27 0 5-1 8 0 12 3 10 15 16 29 16s26-6 29-16c1-4 0-7 0-12 0-16-10-27-29-27Z" fill="#7b8695"/><path d="M48 25c-6 0-10 1-14 3 5 5 9 14 10 25h8c1-11 5-20 10-25-4-2-8-3-14-3Z" fill="#8a95a4" opacity=".7"/>
  <ellipse cx="40.500" cy="66" rx="9.500" ry="7.500" fill="#97a2b0"/><ellipse cx="55.500" cy="66" rx="9.500" ry="7.500" fill="#97a2b0"/><path d="M41 72q7 6 14 0-1 5-7 5t-7-5Z" fill="#8a95a4"/>
  <g class="ey"><ellipse cx="34" cy="50" rx="6.800" ry="6.300" fill="#e58a2b"/><ellipse cx="62" cy="50" rx="6.800" ry="6.300" fill="#e58a2b"/><ellipse cx="34.500" cy="50" rx="3.600" ry="4.700" fill="#1d1a1c"/><ellipse cx="61.500" cy="50" rx="3.600" ry="4.700" fill="#1d1a1c"/><circle cx="36" cy="48.200" r="1.500" fill="#fff"/><circle cx="63" cy="48.200" r="1.500" fill="#fff"/><path d="M25 48.500c2-6 14-7.500 17.500.5-5-3-12-3-17.500-.5ZM71 48.500c-2-6-14-7.500-17.500.5 5-3 12-3 17.500-.5Z" fill="#66707f"/></g>
  <g class="eh" fill="none" stroke="#2b2a33" stroke-width="3" stroke-linecap="round"><path d="M28 52q6-6.500 12 0M56 52q6-6.500 12 0"/></g><g class="es" fill="none" stroke="#2b2a33" stroke-width="2.800" stroke-linecap="round"><path d="M28 50q6 4.500 12 0M56 50q6 4.500 12 0"/></g>
  <path d="M43.500 59q4.500-2.500 9 0-1 4.500-4.500 4.500T43.500 59Z" fill="#3b3a45"/><path d="M48 63.500V67M40.500 68.500q4.500 3 7.500-1.500 3 4.500 7.500 1.500" fill="none" stroke="#3b3a45" stroke-width="1.900" stroke-linecap="round"/>
  <path d="M34 64 13 60M34 67l-21 2M35 70l-18 7M62 64l21-4M62 67l21 2M61 70l18 7" stroke="#fff" stroke-width="1.200" stroke-linecap="round" opacity=".9"/><path d="M31 77q7 13 17 14M65 77q-7 13-17 14" fill="none" stroke="#d8312b" stroke-width="2.2"/><path d="M44 88h11v3h-3a5 5 0 1 1-8-1Z" fill="#ffce6b" stroke="#8a5a10" stroke-width=".9"/><circle cx="47.8" cy="92.3" r="1.5" fill="#8a5a10"/></svg>`;
  const I = { x: '<path d="M18 6 6 18M6 6l12 12"/>', send: '<path d="M12 5v14M6 11l6-6 6 6"/>', new: '<path d="M12 5v14M5 12h14"/>', down: '<path d="M12 5v14M18 13l-6 6-6-6"/>', ok: '<path d="m5 12 5 5L20 7"/>' }, ic = n => `<svg class="cic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  const ASK = ['It\'s raining. What can I do indoors instead?', 'I only have 45 minutes today', 'How did my last run go?'];

  const F = document.createElement('button'); F.id = 'cbtn'; F.type = 'button'; F.setAttribute('aria-haspopup', 'dialog'); F.innerHTML = FACE + '<i class="c-dot" hidden></i><span class="cl" aria-hidden="true">Coach</span>';
  const W = document.createElement('section'); W.id = 'chat'; W.hidden = true; W.setAttribute('role', 'dialog'); W.setAttribute('aria-labelledby', 'chat-t'); W.tabIndex = -1;
  W.innerHTML = `<header><span class="c-av">${FACE}</span><div class="c-who"><h2 id="chat-t">${NAME}</h2><p id="chat-s" aria-live="polite"></p></div><button type="button" class="c-ib" data-c="new" aria-label="New conversation" title="New conversation">${ic('new')}</button><button type="button" class="c-ib" data-c="close" aria-label="Close the chat">${ic('x')}</button></header>
<div class="c-log" tabindex="0" aria-label="Messages"><div class="c-in" role="log"></div></div><form class="c-say" novalidate><label class="sr" for="chat-i">Message to ${NAME}</label><textarea id="chat-i" rows="1" maxlength="2000" placeholder="Message ${NAME}" enterkeyhint="send"></textarea><button type="submit" class="c-go" aria-label="Send">${ic('send')}</button><p class="c-err" role="alert"></p></form>`;
  // on a phone the coach is in the menu, in the middle; on a bigger screen a round button in the corner
  const bar = document.querySelector('nav.tabs'), place = () => { if (phone() !== (F.parentNode === bar)) phone() ? bar.insertBefore(F, bar.querySelectorAll('a')[2]) : body.append(F); }; body.append(F, W); place(); addEventListener('resize', place);
  if (A.D.cloud) {   // in the cloud the talk is in the Claude app
    W.remove(); const talk = () => window.open('https://claude.ai/new', '_blank', 'noopener'), tile = () => { const T = document.querySelector('.wco'); if (T && !T.firstChild) { T.innerHTML = `<span>${FACE}</span><div><b>${esc(NAME)}</b><em>Talk in Claude</em></div>`; T.dataset.mood = 'calm'; } };
    F.dataset.mood = 'calm'; F.removeAttribute('aria-haspopup'); F.setAttribute('aria-label', `Talk to ${NAME} (opens Claude)`); F.addEventListener('click', talk); document.addEventListener('click', e => { if (e.target.closest('.wco,[data-coach]')) talk(); }); window.FX.onRoute.push(tile); tile(); setInterval(tile, 2000); return;
  }

  let open = false, conv = null, since = '', timer = 0, online = true, failed = false, stale = false, happy = 0, stop = 0, held = [], drafts = 0; const M = new Map(), log = $('.c-log'), box = $('.c-in'), input = $('#chat-i'), form = $('form');
  const last = () => [...M.values()].at(-1), busy = () => [...M.values()].some(m => m.state === 'queued' || m.state === 'working' || ['queued', 'applying'].includes(m.pstate));
  const read = () => +localStorage.chatRead || 0, newest = () => Math.max(0, ...[...M.values()].filter(m => m.role === 'coach' && m.state !== 'working').map(m => m.id));

  // ---------- text and cards
  const inline = t => esc(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|\s)\*([^*\s][^*]*)\*(?=\s|[.,;:!?)]|$)/g, '$1<em>$2</em>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]{1,80})\]\((#route-[a-z0-9.-]{1,40})\)/g, '<button type="button" class="btn sm c-rt" data-c="go" data-to="$2">$1</button>');
  function md(t) { // only what the coach uses: paragraphs, lists, bold, a button to the routes
    let o = '', list = ''; const shut = () => { if (list) o += `</${list}>`; list = ''; };
    for (const b of t.split(/\n{2,}/)) { const para = []; const flush = () => { if (para.length) o += `<p>${para.map(inline).join('<br>')}</p>`; para.length = 0; };
      for (const l of b.split('\n')) { const m = /^\s*(?:([-•*])|(\d+)[.)])\s+(.*)/.exec(l); if (!m) { if (list) shut(); if (l.trim()) para.push(l.replace(/^#+\s*/, '')); continue; } flush(); const k = m[1] ? 'ul' : 'ol'; if (list !== k) { shut(); o += k === 'ol' ? `<ol start="${+m[2]}">` : '<ul>'; list = k; } o += `<li>${inline(m[3])}</li>`; } flush(); shut(); }
    return o; }
  const day = d => d === A.todayISO() ? 'Today' : d === A.addDays(A.todayISO(), 1) ? 'Tomorrow' : A.wday(d), sp = s => (A.SPORT?.[s]?.name || A.SPORT?.[s] || s) + '', cap = t => String(t).replace(/^./, c => c.toUpperCase());
  const name = s => { const p = String(s.title || '').split(' — '); return cap(p.length > 1 && s.sport !== 'strength' ? p.slice(1).join(' — ') : s.title || cap(s.sport)); };
  const sess = (s, c = '') => `<div class="cs ${c && 'c-' + c}" style="--c:var(--${esc(s.sport)})"><i></i><div><b>${c === 'was' ? `<s>${esc(name(s))}</s>` : esc(name(s))}</b><span>${[cap(s.sport), s.duration_min && s.duration_min + ' min', s.distance, c !== 'was' && s.time_hint].filter(Boolean).map(esc).join(', ')}</span></div></div>`;
  const step = s => s.repeat ? `<li class="c-rep"><b>${+s.repeat}×</b><ol>${(s.steps || []).map(step).join('')}</ol></li>` : `<li style="--z:var(--z-${esc(s.zone)},var(--edge))"><i></i><div><b>${esc(s.name)}</b> <span>${esc(s.dur)}</span><p>${esc(s.target)}${s.note ? `. ${esc(s.note)}` : ''}</p></div></li>`;
  function item(i) { const a = i.after, b = i.before;
    return `<div class="c-ci"><h4>${esc(day(i.date))}</h4>${i.op === 'move' ? sess(a) + `<p class="s">Moves here from ${esc(day(b.date))}.</p>` : (b ? sess(b, 'was') : '') + (a ? sess(a) : '<p class="s">Goes out of your plan.</p>')}${a?.purpose ? `<p class="s">${esc(a.purpose)}</p>` : ''}${a?.steps?.length ? `<details><summary>Full workout</summary><ol class="c-st">${a.steps.map(step).join('')}</ol>${a.fueling ? `<p class="s">Fuel: ${esc(a.fueling)}</p>` : ''}${a.notes ? `<p class="s">${esc(a.notes)}</p>` : ''}</details>` : ''}${i.test ? '<p class="c-warnl">This is a test. Changing it moves your new training zones.</p>' : ''}</div>`; }
  function card(m) { const c = m.card, d = c.minutes[1] - c.minutes[0], p = m.pstate, first = c.items.find(i => i.after) || c.items[0];
    const foot = p === 'open' ? `<div class="c-cb"><button type="button" class="btn sm" data-c="apply" data-id="${m.id}">Use this</button><button type="button" class="btn sm ln" data-c="dismiss" data-id="${m.id}">Keep my plan</button></div>` : p === 'applied' ? `<p class="c-done">${ic('ok')}<span><b>In your plan and on Garmin.</b> ${m.note ? esc(m.note) : 'Sync your watch.'}</span></p><button type="button" class="btn sm ln" data-c="show" data-to="#day-${esc(first.date)}">Show my plan</button>` : p === 'failed' ? `<p class="c-warnl">${esc(m.note || 'That didn\'t work. Your plan stays as it was.')}</p>` : p === 'dismissed' ? '<p class="s">Not used. Your plan stays as it was.</p>' : `<p class="c-prog"><i></i>${esc(p === 'queued' ? (online ? 'Starting' : 'Waiting for your PC') : m.note || 'Changing your plan')}</p>`;
    return `<div class="c-card ${p}">${c.items.map(item).join('')}<p class="s c-tot">This week: ${esc(A.hm ? A.hm(c.minutes[1]) : c.minutes[1] + ' min')}${d ? ` (${d > 0 ? '+' : '−'}${Math.abs(d)} min)` : ', same as before'}</p>${foot}</div>`; }
  const bubble = m => m.role === 'me' ? `<div class="c-b">${esc(m.text).replace(/\n/g, '<br>')}</div>${m.state === 'queued' && !online ? '<p class="c-wait">Your PC is off. I answer when it is on again.</p>' : ''}` :
    `${m.text ? `<div class="c-b${m.state === 'error' ? ' c-bad' : ''}">${md(m.text)}</div>` : ''}${m.state === 'working' && !m.text ? `<div class="c-b c-think"><i></i><i></i><i></i><span>${esc(m.note || 'Thinking')}</span></div>` : ''}${m.card ? card(m) : ''}`;

  // on the big screen the coach is a small glass tile (sky-wall.js makes the empty one)
  function tile(mood, n, s) { const T = document.querySelector('.wco'); if (!T) return; if (!T.firstChild) { T.innerHTML = `<span>${FACE}<i class="c-dot" hidden></i></span><div><b>${NAME}</b><em></em></div>`; T.setAttribute('aria-haspopup', 'dialog'); }
    const t = n ? 'New answer for you' : s || (S.live ? 'Sign in to chat' : 'No connection'), e = T.querySelector('em'); T.dataset.mood = mood; T.querySelector('.c-dot').hidden = !n; T.setAttribute('aria-expanded', open); if (e.textContent !== t) e.textContent = t; }
  function paint() {
    const low = log.scrollHeight - log.scrollTop - log.clientHeight < 90, l = last();
    if (!S.owner) { box.innerHTML = `<div class="c-hello"><p>${S.live ? `This chat is private. Sign in with your PIN to talk to ${NAME}.` : 'No connection. Try again when you are online.'}</p>${S.live ? '<form class="c-pin" novalidate><label class="sr" for="chat-p">PIN</label><input id="chat-p" type="password" inputmode="numeric" autocomplete="current-password" placeholder="Your PIN"><button class="btn sm" type="submit">Sign in</button><p class="c-err" role="alert"></p></form>' : ''}</div>`; form.hidden = true; $('[data-c=new]').hidden = true; }
    else {
      form.hidden = false; $('[data-c=new]').hidden = !M.size; box.querySelectorAll('.c-pin').forEach(e => e.closest('.c-hello').remove());
      let h = $('.c-hello', box); if (!M.size) { if (!h) box.innerHTML = `<div class="c-hello"><p>Hi${A.D?.athlete?.name ? ' ' + esc(A.D.athlete.name) : ''}. Bad weather, short on time, tired legs? Tell me and I'll adapt your training.</p><div class="c-ask">${ASK.map(q => `<button type="button" data-c="ask">${esc(q)}</button>`).join('')}</div></div>`; } else h?.remove();
      for (const m of M.values()) { let e = box.querySelector(`[data-m="${m.id}"]`); const k = JSON.stringify([m, m.state === 'queued' || m.pstate === 'queued' ? online : 0]); if (!e) { e = document.createElement('div'); e.dataset.m = m.id; e.className = 'c-m c-' + m.role; const after = [...box.querySelectorAll('[data-m]')].find(x => +x.dataset.m > m.id); box.insertBefore(e, after || null); } if (e.k !== k) { const was = [...e.querySelectorAll('details')].map(d => d.open); e.k = k; e.innerHTML = bubble(m); e.querySelectorAll('details').forEach((d, i) => d.open = was[i] || false); } }
      box.querySelectorAll('[data-m]').forEach(e => M.has(+e.dataset.m) || e.remove());
    }
    const b = S.owner && busy(), mood = failed || !online && S.owner ? 'sleep' : b ? 'think' : Date.now() < happy ? 'happy' : 'calm'; W.dataset.mood = F.dataset.mood = mood;
    const s = !S.owner ? '' : failed ? 'No connection' : !online ? 'Asleep: your PC is off' : b ? (l?.role === 'coach' && l.state === 'working' ? l.note || 'Writing' : ['queued', 'applying'].includes(l?.pstate) ? 'Changing your plan' : 'Reading') : 'Ready when you are'; if ($('#chat-s').textContent !== s) $('#chat-s').textContent = s;
    const n = S.owner && !open && newest() > read(); $('.c-dot', F).hidden = !n; F.setAttribute('aria-label', n ? `Talk to ${NAME}, new message` : `Talk to ${NAME}`); tile(mood, n, s);
    if (open && S.owner) localStorage.chatRead = Math.max(read(), newest()); if (low || stop) { log.scrollTop = log.scrollHeight; stop = 0; }
  }

  // ---------- server
  async function pull() {
    clearTimeout(timer); if (!S.owner || document.visibilityState !== 'visible') return paint(); const my = ++drafts;
    try { const r = await A.send('GET', 'chat?since=' + encodeURIComponent(since)); if (my !== drafts) return; failed = false; online = r.online; if (conv !== r.conv) { conv = r.conv; if (since) { since = ''; M.clear(); box.innerHTML = ''; return pull(); } M.clear(); }
      for (const m of r.messages) { const o = M.get(m.id); if (o && o.pstate !== 'applied' && m.pstate === 'applied') { stale = true; happy = Date.now() + 6000; setTimeout(paint, 6100); } M.set(m.id, m); }
      const s = [...M.entries()].sort((a, b) => a[0] - b[0]); M.clear(); s.forEach(([k, v]) => M.set(k, v)); if (r.messages.length) since = r.messages.reduce((a, m) => m.updated_at > a ? m.updated_at : a, since);
    } catch (e) { if (my !== drafts) return; if (/sign in/i.test(e.message)) S.owner = false; else failed = true; }
    paint(); if (open || busy()) timer = setTimeout(pull, failed ? 5000 : busy() && online ? (open ? 900 : 4000) : 6000); else if (body.dataset.v === 'wall') timer = setTimeout(pull, 60000);
  }
  async function send(t) {
    t = t.trim(); const err = $('.c-say .c-err'); err.textContent = ''; if (!t) return; const b = $('.c-go'); if (b.disabled) return; b.disabled = true;
    try { await A.send('POST', 'chat', { text: t, view: location.hash }); if (input.value.trim() === t) input.value = ''; grow(); stop = 1; await pull(); } catch (e) { err.textContent = /fetch/i.test(e.message) ? 'No connection. Your message is still here.' : e.message; if (!input.value) { input.value = t; grow(); } } finally { b.disabled = false; }
  }

  // ---------- open and close (on a phone the back button closes the chat)
  const REST = () => ['.hero', '#main', 'nav.tabs', '#pop', '#scrim', '#sheet'].map(s => document.querySelector(s)).filter(Boolean);
  function show() { if (open) return; open = true; W.hidden = false; W.offsetWidth; W.classList.add('on'); body.classList.add('has-chat'); F.setAttribute('aria-expanded', 'true');
    if (phone()) { held = REST().filter(e => !e.inert); held.forEach(e => e.inert = true); W.setAttribute('aria-modal', 'true'); history.pushState({ ...history.state, chat: 1 }, ''); } else W.removeAttribute('aria-modal');
    stop = 1; paint(); pull(); fit(); (phone() || !S.owner ? W : input).focus({ preventScroll: true }); }
  function hide() { if (!open) return; open = false; W.classList.remove('on'); body.classList.remove('has-chat'); F.setAttribute('aria-expanded', 'false'); held.forEach(e => e.inert = false); held = []; W.style.height = W.style.top = ''; setTimeout(() => { if (!open) W.hidden = true; }, 260); (document.querySelector('.wall:not(.flow) .wco') || F).focus({ preventScroll: true }); paint(); if (stale) setTimeout(() => location.reload(), 60); }
  function close(then) { if (then) after = then; if (history.state?.chat) history.back(); else { hide(); after?.(); after = null; } } let after = null;
  addEventListener('popstate', e => { if (open && !e.state?.chat) { hide(); after?.(); after = null; } });
  if (history.state?.chat) history.replaceState({ ...history.state, chat: undefined }, '');
  function grow() { input.style.height = 'auto'; input.style.height = Math.min(140, input.scrollHeight) + 'px'; }
  function fit() { const v = visualViewport; if (!open || !v) return; if (phone()) { W.style.height = v.height + 'px'; W.style.top = v.offsetTop + 'px'; } else W.style.height = W.style.top = ''; if (stop) log.scrollTop = log.scrollHeight; }
  visualViewport?.addEventListener('resize', () => { const low = log.scrollHeight - log.scrollTop - log.clientHeight < 90; fit(); if (low) log.scrollTop = log.scrollHeight; }); visualViewport?.addEventListener('scroll', fit);

  F.addEventListener('click', () => open ? close() : show()); document.addEventListener('click', e => { if (e.target.closest('.wco,[data-coach]')) open ? close() : show(); }); window.FX.onRoute.push(v => { if (v === 'wall') pull(); paint(); });
  W.addEventListener('click', async e => {
    const t = e.target.closest('[data-c]'); if (!t) return; e.stopPropagation(); const c = t.dataset.c;
    if (c === 'close') return close(); if (c === 'ask') return send(t.textContent); if (c === 'go') { const to = t.dataset.to; return close(() => { location.hash = to; }); } if (c === 'show') { const to = t.dataset.to; return close(() => { location.hash = to; stale = false; setTimeout(() => location.reload(), 50); }); }
    if (c === 'new') { t.disabled = true; try { await A.send('POST', 'chat/new'); await pull(); } catch (x) { $('.c-say .c-err').textContent = x.message; } t.disabled = false; return input.focus(); }
    t.parentNode.querySelectorAll('button').forEach(b => b.disabled = true); try { await A.send('PUT', 'chat/' + t.dataset.id, { do: c }); } catch (x) { $('.c-say .c-err').textContent = x.message; } stop = 1; const m = M.get(+t.dataset.id); if (m) box.querySelector(`[data-m="${m.id}"]`).k = ''; pull();
  });
  W.addEventListener('submit', async e => { e.preventDefault(); e.stopPropagation(); if (e.target.classList.contains('c-say')) return send(input.value);
    const f = e.target, b = $('button', f); b.disabled = true; try { await A.send('POST', 'login', { pin: $('input', f).value }); await A.load(); A.render(); stop = 1; await pull(); if (!phone()) input.focus(); } catch (x) { $('.c-err', f).textContent = x.message; b.disabled = false; } });
  W.addEventListener('input', e => { e.stopPropagation(); if (e.target === input) { grow(); $('.c-say .c-err').textContent = ''; } });
  W.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); return close(); } if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.target === input && matchMedia('(pointer:fine)').matches) { e.preventDefault(); send(input.value); } });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pull(); });
  window.Chat = { open: show, close, pull, get on() { return open; } };
  paint(); let n = 0; const wait = setInterval(() => { if (S.live || ++n > 40) { clearInterval(wait); pull(); } }, 250); // the app itself loads who is signed in
})();
