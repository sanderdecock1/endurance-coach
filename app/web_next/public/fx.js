// Shared motion for the new designs. Honours "reduce motion" unless the person turns motion on.
window.FX = (function () {
  const root = document.documentElement, A = window.App, V = window.Views, calm = matchMedia('(prefers-reduced-motion: reduce)').matches && localStorage.motion !== '1';
  if (!calm) root.classList.add('motion');
  const FX = { calm, views: {}, onRoute: [], page: null }, TABS = { today: 0, wall: 0, load: 1, race: 2, road: 2, checkin: 3, more: 3, moves: 3, move: 3 };
  // ---------- each page may be extended by the design: add(arg, page) may return { hero, main, after }
  let last = ''; for (const k of ['today', 'week', 'load', 'race', 'more', 'checkin', 'road', 'print', 'moves']) { const old = V[k]; V[k] = arg => { const r = old(arg), key = k + (arg || ''), fresh = key !== last, x = FX.views[k]?.(arg, r) || {}; last = key; let first = fresh; return { ...r, ...x, after() { r.after?.(); x.after?.(first); FX.page = { v: k, arg }; FX.onRoute.forEach(f => f(k, arg, first)); if (first && !calm) enter(document.getElementById('main')); first = false; } }; }; }
  // ---------- charts draw themselves when they come into view
  const ease = 'cubic-bezier(.22,1,.3,1)', io = 'IntersectionObserver' in window ? new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); draw(e.target); } }), { threshold: .25 }) : null;
  function draw(sv) {
    sv.style.opacity = ''; let n = 0; sv.querySelectorAll('path[fill="none"]').forEach(p => { if (p.getAttribute('stroke-dasharray') || /hair|mute/.test(p.getAttribute('stroke') || '')) return; const l = p.getTotalLength(); if (l < 60) return; p.animate([{ strokeDasharray: `${l} ${l}`, strokeDashoffset: l }, { strokeDasharray: `${l} ${l}`, strokeDashoffset: 0 }], { duration: 1300, easing: 'cubic-bezier(.4,0,.1,1)' }); });
    sv.querySelectorAll('rect').forEach(r => { if (/band/.test(r.getAttribute('fill') || '')) return; r.style.transformBox = 'fill-box'; r.style.transformOrigin = '50% 100%'; r.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], { duration: 700, delay: Math.min(600, n++ * 28), easing: ease, fill: 'backwards' }); });
    sv.querySelectorAll('circle').forEach((c, i) => c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 200 + Math.min(900, i * 24), fill: 'backwards' }));
  }
  function enter(el) { el.querySelectorAll('.chart > svg').forEach(s => { if (io) { s.style.opacity = 0; io.observe(s); } }); }
  // ---------- moving to another page or into a workout
  let replay = 0, dropped = 0; const now = () => Date.now(); for (const t of ['pointerup', 'touchend']) addEventListener(t, () => { if (document.body.classList.contains('dragging')) dropped = now(); }, true);
  addEventListener('click', e => {
    if (replay || calm || !document.startViewTransition || e.button || e.metaKey || e.ctrlKey || e.shiftKey || now() - dropped < 400) return;
    const x = e.target.closest?.('[data-close]'), a = e.target.closest?.('a[href^="#"],.ws.mv,.wk[data-href]'), el = x || a; if (!el) return;
    const h = el.getAttribute('href') || el.dataset.go || el.dataset.href || '', inPop = !x && !!el.closest('#pop'); if (x && history.state?.over) return; if (!x && (h === location.hash || inPop || /^#(road|print)/.test(h) || FX.page?.v === 'road')) return;
    const from = TABS[FX.page?.v] ?? 0, to = TABS[(h.match(/^#(\w+)/) || [])[1]] ?? 0, day = /^#(day|week|move-|tips|weather)/.test(h), pre = !x && !day && from === to && h < location.hash; e.preventDefault(); e.stopImmediatePropagation();
    root.dataset.vt = x ? 'close' : day ? 'open' : from > to || pre ? 'prev' : 'next'; const m = FX.morph?.(x ? 'close' : day ? 'open' : '', el, h), back = !x || history.state?.app;
    const vt = document.startViewTransition(async () => { const settled = back ? new Promise(r => { const f = () => setTimeout(r, 0); addEventListener('hashchange', f, { once: true }); setTimeout(r, 350); }) : null; replay = 1; try { (x || a).click(); } finally { replay = 0; } await settled; m?.swap?.(); });
    vt.ready.catch(() => { }); vt.updateCallbackDone.catch(() => { }); vt.finished.catch(() => { }).finally(() => { delete root.dataset.vt; m?.end?.(); });
  }, true);
  // ---------- figures that roll like a counter: FX.roll(el, '7.2')
  FX.roll = (el, text) => {
    text = String(text); if (el.dataset.v === text) return; el.dataset.v = text; if (calm) { el.textContent = text; return; } let sr = el.querySelector('.sr'), box = el.querySelector('.od'); if (!box) { el.innerHTML = '<span class="sr"></span><span class="od" aria-hidden="true"></span>'; sr = el.firstChild; box = el.lastChild; } sr.textContent = text;
    const c = [...text]; while (box.children.length > c.length) box.firstChild.remove(); while (box.children.length < c.length) { const s = document.createElement('span'); s.innerHTML = '<i>' + [...'0123456789'].map(q => `<b>${q}</b>`).join('') + '</i><u></u>'; box.prepend(s); }
    c.forEach((q, i) => { const s = box.children[i], d = /\d/.test(q); s.className = d ? 'dg' : 'ch'; if (d) s.firstChild.style.transform = `translateY(${-10 * q}%)`; else s.lastChild.textContent = q; });
  };
  FX.item = h => { const m = String(h || '').match(/^#day-(\d{4}-\d\d-\d\d)(?:\.(\d+))?/); return m ? { ...(V.items(m[1])[+(m[2] || 0)] || {}), iso: m[1] } : null; };
  return FX;
})();
