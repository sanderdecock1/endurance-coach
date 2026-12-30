// The little athlete on the edge of the card (Today and the big screen): does today's training along the edge, back and forth (swimming: in the lake), and rests now and then.
// Pick it up with the mouse or a finger: it kicks, falls on the first card below and goes on there; between the cards it falls in the lake and comes back where it was.
// Light on purpose: every figure is drawn once as a strip of pictures (about 55 a second when running), after that only transforms move; it stands still when it is out of view.
// It also moves when the device asks for less motion: it is very small, and the owner asked for it. Other ideas: web_next/sky/ideas/egg.
(function () {
  const A = window.App, V = window.Views, TAU = Math.PI * 2, rad = Math.PI / 180, { sin, cos, max, min, abs, round, hypot, acos, atan2 } = Math, f1 = n => +n.toFixed(2);
  const L = (w, c, ...p) => `<path d="M${p.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L')}" stroke="${c}" stroke-width="${w}"/>`, O = (x, y, r, c) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}" stroke="${c}" stroke-width="0"/>`;
  const at = (o, a, l) => [o[0] + sin(a * rad) * l, o[1] + cos(a * rad) * l]; // angle from straight down, forward is plus
  const knee = (h, f, a, b, s = 1) => { const dx = f[0] - h[0], dy = f[1] - h[1], d = min(a + b - .01, hypot(dx, dy)), t = atan2(dy, dx) - s * acos(max(-1, min(1, (a * a + d * d - b * b) / (2 * a * d)))); return [h[0] + cos(t) * a, h[1] + sin(t) * a]; };
  // ---------- the figures: ground or water at y 0, about 24 high, facing right
  const draw = {
    run(p, c) {
      const leg = q => { const th = 10 + 36 * cos(TAU * q), kn = 14 + 88 * max(0, cos(TAU * (q - .74))) ** 1.6, k = at([0, 0], th, 5.3), a = at(k, th - kn, 5.4), t = at(a, th - kn + 78, 1.9); return [[0, 0], k, a, t]; }, arm = (s, q) => { const u = -6 + 42 * cos(TAU * q), e = at(s, u, 3.9); return [s, e, at(e, u + 95, 3.5)]; };
      const a = leg(p), b = leg(p + .5), low = Math.log([a[2], a[3], b[2], b[3]].reduce((s, q) => s + Math.exp(3 * q[1]), 0)) / 3, y = -low - .75 - 1.3 * (.5 + .5 * cos(2 * TAU * (p - .46))) ** 2, mv = P => P.map(q => [q[0], q[1] + y]), sh = [1.3, -7.2];
      return L(1.9, c.far, ...mv(b)) + L(1.7, c.far, ...mv(arm(sh, p))) + L(3.3, c.kit, ...mv([[0, -.4], [1.1, -6.6]])) + L(2.1, c.body, ...mv(a)) + L(1.8, c.body, ...mv(arm(sh, p + .5))) + O(2.5, -11 + y, 2.15, c.body);
    },
    bike(p, c) {
      const R = [-6.4, -4.7], F = [6.6, -4.7], B = [-.7, -4.5], S = [-2.9, -12], H = [4.7, -12.2], hip = [-3.1, -13.6], sh = [3.7, -17], ped = q => [B[0] + 2 * cos(TAU * q), B[1] + 2 * sin(TAU * q)], leg = q => { const f = ped(q); return [hip, knee(hip, f, 6.1, 6.5), f, [f[0] + 1.6, f[1] + .1]]; }, w = p * Math.PI;
      return L(1.8, c.far, ...leg(p + .5)) + `<circle cx="-6.4" cy="-4.7" r="4.2" fill="${c.far}" fill-opacity=".55" stroke="${c.body}" stroke-width="1"/><circle cx="6.6" cy="-4.7" r="4.2" fill="none" stroke="${c.body}" stroke-width="1"/>` + L(.7, c.body, [F[0] - 4 * cos(w), F[1] - 4 * sin(w)], [F[0] + 4 * cos(w), F[1] + 4 * sin(w)]) + L(1.1, c.kit, R, B, S, H, B) + L(1.1, c.kit, S, R) + L(1.1, c.kit, H, F) + L(3.1, c.kit, [-2.6, -14.2], [3, -16.8]) + L(2, c.body, ...leg(p)) + L(1.6, c.body, sh, [4.9, -13.2], [8.2, -13.7]) + O(6, -18.6, 2, c.body) + L(1.5, c.kit, [3.6, -19.9], [6.4, -20.3]);
    },
    swim(p, c) {
      const s = [2.6, -.9], arm = q => { q = (q % 1 + 1) % 1; if (q > .52) return null; const u = q / .52, h = [s[0] - 6.2 + 13.6 * u, -.2 - 4.4 * sin(Math.PI * u) * (1 - .35 * u)]; return [s, knee(s, h, 4, 4.1), h]; }, a = arm(p), b = arm(p + .5), k = i => { const v = sin(TAU * (p * 3 + i)); return O(-8.6 - i, -.7 - 1.1 * max(0, v), .55 + .25 * max(0, v), c.foam); }, r = .35 * sin(TAU * p);
      return (b ? L(1.7, c.far, ...b) : '') + L(2.3, c.body, [-6.6, .3], [2.4, -.5 + r * .3]) + (a ? L(1.9, c.body, ...a) : '') + O(5.4, -1.1 + r, 2, c.kit) + k(0) + k(.9) + k(1.7);
    },
    lift(p, c) {
      const u = .5 - .5 * cos(TAU * p), y = -8.6 - 1.8 * u, sh = y - 6.6, hy = sh - 1.2 - 5.4 * u, leg = s => [[s * .6, y], [s * (2.6 - 1 * u), y / 2 - .3], [s * 2, -.9]], arm = s => [[s * 1.4, sh], [s * (4.2 - 1.2 * u), sh + 1.4 - 4 * u], [s * 3.2, hy]];
      return L(2, c.body, ...leg(-1)) + L(2, c.body, ...leg(1)) + L(3.8, c.kit, [0, y - .4], [0, sh + .6]) + O(0, sh - 3.3, 2.1, c.body) + L(1.1, c.body, [-8.6, hy], [8.6, hy]) + L(2, c.kit, [-7.4, hy - 2.3], [-7.4, hy + 2.3]) + L(2, c.kit, [7.4, hy - 2.3], [7.4, hy + 2.3]) + L(1.7, c.body, ...arm(-1)) + L(1.7, c.body, ...arm(1));
    },
    sit(p, c) { // on the edge, legs hanging over it
      const a = 1.1 * sin(TAU * p), b = -a, n = .3 * sin(TAU * p); return L(1.8, c.far, [-1.2, -6.8], [-3.6, -4], [-3.9, -.6]) + L(1.8, c.far, [1.2, -6.8], [3.6, -4], [3.9, -.6]) + L(3.6, c.kit, [0, -1.6], [0, -6.4]) + O(n, -10.4, 2.15, c.body) + L(2.2, c.body, [-1.1, -1.1], [-1.6, .6], [-1.6 + a * .5, 5.4 + a * .5]) + L(2.2, c.body, [1.1, -1.1], [1.6, .6], [1.6 + b * -.5, 5.4 + b * .5]);
    },
    leap(p, c) { // over the gap: legs wide, one arm up
      const h = [0, -11.6], sh = [1.6, -18.7]; return L(1.9, c.far, h, [-4.6, -10], [-9.2, -11.4], [-10.4, -10.2]) + L(1.7, c.far, sh, [-1.8, -16.6], [-4.6, -18.4]) + L(3.3, c.kit, [0, -12], [1.4, -18.1]) + L(2.1, c.body, h, [4.8, -10.6], [9.6, -7.6], [11.2, -8.8]) + L(1.8, c.body, sh, [5, -20], [7.4, -22.8]) + O(2.9, -22.6, 2.15, c.body);
    },
    flail(p, c) { // held in the air: everything kicks, mouth open
      const y = 0, arm = (o, f) => { const u = 118 + 48 * sin(TAU * (p + f)), v = u + 55 * sin(TAU * (p * 2 + f)), e = at([o * 1.5, -15.2], o * u, 3.9); return [[o * 1.4, -15.2], e, at(e, o * v, 3.7)]; }, leg = (o, f) => { const u = 14 + 40 * sin(TAU * (p + f)), k = at([o * .9, -9.2], o * u, 4.8); return [[o * .8, -9.2], k, at(k, o * (u - 42 - 40 * cos(TAU * (p + f))), 4.6)]; }, n = 1.1 * sin(TAU * p * 2);
      return L(2.1, c.body, ...leg(-1, 0)) + L(2.1, c.body, ...leg(1, .45)) + L(3.6, c.kit, [n * .3, -9.6], [0, -15]) + L(1.8, c.body, ...arm(-1, .2)) + L(1.8, c.body, ...arm(1, .7)) + O(n, -19, 2.3, c.body) + O(n, -18.4, .8, c.mouth);
    },
    cheer(p, c) {
      const j = 1.3 * max(0, sin(TAU * p)), w = 1.1 * sin(TAU * p * 2), leg = s => [[s * .6, -9.2 - j], [s * 1.5, -5 - j], [s * 1.8, -.9 - j]], arm = s => [[s * 1.3, -15.4 - j], [s * 4, -17.8 - j], [s * (4.4 + w * .5), -21.4 - j]]; return L(2.1, c.body, ...leg(-1)) + L(2.1, c.body, ...leg(1)) + L(3.6, c.kit, [0, -9.6 - j], [0, -15 - j]) + L(1.8, c.body, ...arm(-1)) + L(1.8, c.body, ...arm(1)) + O(0, -19 - j, 2.15, c.body);
    }
  };
  // the small habits in between (sky-egg-acts.js): coffee in the morning, a camp fire in the evening, asleep at night
  const ACT = window.EggActs({ L, O, knee }); Object.assign(draw, ACT.draw);
  // ---------- a strip of pictures, made once per figure, for day and night
  const BW = 30, BH = 34, GY = 27, made = {}, NF = { run: 40, bike: 44, swim: 48, lift: 48, sit: 40, cheer: 36, flail: 34, leap: 1, ...ACT.NF }, FULL = { ...NF }, FEW = { run: 14, bike: 16, swim: 34, cheer: 22, flail: 12, wave: 18, dance: 22, juggle: 28, spark: 26 }; /* so many pictures for one round; FEW: about 20 a second, in light mode */ const count = () => Object.assign(NF, FULL, Sky.lite ? FEW : {}); count(); function strip(k, tone, dir = 1) { const night = tone === 'night', ink = tone === 'ink';
    return made[k + tone + dir + NF[k]] ??= (() => { const N = NF[k], c = night ? { body: '#d5e0f5', far: '#8ea0c2', kit: '#ff9d57', foam: '#c3d2ee', mouth: '#1b2a4a', air: '#e8f0ff', glow: '#ffd98a', snow: '#e9f0fc', ink: '#1b2a4a' } : ink ? { body: '#22375c', far: '#7486a6', kit: '#ef6c14', foam: '#fff', mouth: '#fff', air: '#6d80a3', glow: '#f0a81c', snow: '#b4c5de', ink: '#22375c' } : { body: '#ffffff', far: '#c4cfdf', kit: '#ff8a3d', foam: '#ffffff', mouth: '#1b2a4a', air: '#ffffff', glow: '#ffd35c', snow: '#ffffff', ink: '#1b2a4a' }, dark = { body: '#0a1830', far: '#0a1830', kit: '#0a1830', foam: 'none', mouth: 'none', air: 'none', glow: '#0a1830', snow: '#0a1830', ink: '#0a1830' }; let s = ''; for (let i = 0; i < N; i++) { const m = draw[k](i / N, c), e = draw[k](i / N, dark).replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${f1(+w + 1.5)}"`), clip = k === 'swim' || k === 'float' ? 'clip-path="url(#w)"' : ''; s += `<g transform="translate(${i * BW + BW / 2} ${GY})" ${clip}><g transform="scale(${dir} 1)"><g opacity="${ink ? 0 : night ? .55 : .4}">${e}</g>${m}</g></g>`; } return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${BW * N} ${BH}" width="${BW * N * 2}" height="${BH * 2}" fill="none" stroke-linecap="round" stroke-linejoin="round"><clipPath id="w"><rect x="-15" y="-27" width="30" height="27.4"/></clipPath>${s}</svg>`)}")`; })();
  }
  document.head.insertAdjacentHTML('beforeend', `<style>
#egg{position:absolute;left:0;top:0;width:100%;height:0;z-index:1;pointer-events:none;overflow-x:clip}#egg.hand{z-index:12}#egg .egg-see{position:absolute;left:0;width:100%;height:20px}
#egg .eg{position:absolute;left:0;top:0;width:0;height:0;will-change:transform}#egg .egg-in{position:absolute;left:0;top:0;width:0;height:0}
#egg .egg-f{position:absolute;overflow:hidden;width:calc(${BW}px*var(--k));height:calc(${BH}px*var(--k));left:calc(${-BW / 2}px*var(--k));top:calc(${-GY}px*var(--k))}
#egg .egg-f i{display:block;width:calc(var(--n)*100%);height:100%;background:var(--day) 0 0/100% 100% no-repeat}html.night #egg .egg-f i{background-image:var(--dark)}
#egg .egg-wk{position:absolute;right:calc(7px*var(--k));top:-1.5px;width:calc(40px*var(--k));height:1.5px;background:linear-gradient(to left,rgba(255,255,255,.7),transparent)}#egg .egg-l .egg-wk{right:auto;left:calc(7px*var(--k));transform:scaleX(-1)}
#egg .egg-lp{display:none;position:absolute;left:calc(3px*var(--k));top:calc(-28px*var(--k));width:calc(60px*var(--k));height:calc(30px*var(--k));background:radial-gradient(ellipse at 0 30%,rgba(255,232,170,.75),rgba(255,220,140,.22) 38%,transparent 70%);clip-path:polygon(0 28%,100% 0,100% 100%,0 36%)}html.night #egg .egg-lp{display:block}#egg .egg-l .egg-lp{left:auto;right:calc(3px*var(--k));transform:scaleX(-1)}
#egg .egg-h{position:absolute;left:-21px;width:42px;top:-32px;height:36px;pointer-events:auto;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}body.egg-hold,body.egg-hold *{cursor:grabbing!important;-webkit-user-select:none!important;user-select:none!important}
#egg .egg-r{position:absolute;width:34px;height:10px;margin:-5px 0 0 -17px;border:1.5px solid #fff;border-radius:50%;opacity:0}#egg .egg-d{position:absolute;width:3px;height:3px;margin:-1.5px;border-radius:50%;background:#fff;opacity:0}
@media(pointer:coarse){#egg .egg-h{left:-29px;width:58px;top:-38px;height:46px}}
@media print{#egg{display:none!important}}</style>`);
  const box = document.createElement('div'); box.id = 'egg'; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
  const TEMPO = { run: .72, bike: .8, swim: 1.7, lift: 2.6, sit: 3.4, cheer: 1.1, flail: .62, ...ACT.TEMPO }, SPEED = { run: 36, bike: 74, swim: 14 };
  let run = 0, sig = '', still = false, seen = true, hand = null, see = null, W = null, P = null, here = null; // here: the lane it is on and the way it faces
  const eye = 'IntersectionObserver' in window ? new IntersectionObserver(L => { seen = L[L.length - 1].isIntersecting; calmly(); }) : null, all = () => box.getAnimations?.({ subtree: true }) || [];
  function calmly() { const s = !hand && (document.hidden || !seen || document.body.classList.contains('has-mv')); if (s === still) return; still = s; all().forEach(a => s ? a.pause() : a.play()); }
  const hush = () => { if (still) all().forEach(a => a.pause()); };
  // a figure, facing right (1) or left (-1); ink: dark on the light page. Everything but the one you hold can be picked up
  // once: { back } plays the strip one time (or backwards) and stays on its last picture
  function figure(k, K, dir = 1, ink = false, once = null) {
    const e = document.createElement('div'); e.className = 'eg' + (dir < 0 ? ' egg-l' : ''); e.dataset.k = k; e.dataset.dir = dir; e.innerHTML = `<div class="egg-in">${k === 'swim' ? '<div class="egg-wk"></div>' : (k === 'run' || k === 'bike') && K > .9 ? '<div class="egg-lp"></div>' : ''}<div class="egg-f"><i></i></div></div>${k === 'flail' ? '' : '<div class="egg-h"></div>'}`;
    e.style.setProperty('--k', round(BW * K) / BW); e.style.setProperty('--n', NF[k]); tint(e, k, dir, ink); e.style.setProperty('--dark', k in ACT.NF && !document.documentElement.classList.contains('night') ? 'var(--day)' : strip(k, 'night', dir)); box.append(e); const F = [{ transform: 'translateX(0)' }, { transform: `translateX(${once ? f1(100 / NF[k] - 100) : -100}%)` }]; e.querySelector('i').animate(once?.back ? F.reverse() : F, { duration: TEMPO[k] * 1000, ...(once ? { fill: 'forwards', easing: `steps(${NF[k]},jump-none)` } : { iterations: Infinity, easing: `steps(${NF[k]})` }) }); const h = e.querySelector('.egg-h'); if (h) h.onpointerdown = q => grab(q, e, K); return e;
  }
  const tint = (e, k, dir, ink) => { if (e.ink === ink) return; e.ink = ink; const n = k in ACT.NF && document.documentElement.classList.contains('night'); e.style.setProperty('--day', n ? 'var(--dark)' : strip(k, ink ? 'ink' : 'day', dir)); };
  const spot = e => { const m = new DOMMatrix(getComputedStyle(e).transform); return [m.e, m.f]; };

  // ---------- where it can go: lanes = tops of cards, the first one is its own; water = the lake, for swimming
  const rows = (R, pad) => { const G = []; R.slice().sort((a, b) => a.top - b.top || a.left - b.left).forEach(q => { let g = G.find(g => abs(g.t - q.top) < 3); if (!g) G.push(g = { t: q.top, R: [] }); g.R.push(q); }); return G.map(g => ({ y: round(g.t + scrollY), parts: g.R.sort((a, b) => a.left - b.left).map(q => [round(q.left) + pad, round(q.right) - pad]), ext: g.R.map(q => [round(q.left) - 4, round(q.right) + 4]) })); };
  function world() {
    const wall = document.querySelector('.wall'), w = document.documentElement.clientWidth, sc = document.querySelector('.scape'); if (!sc || !wall && document.body.dataset.v !== 'today') return null;
    const wl = round(sc.getBoundingClientRect().bottom + scrollY - (parseFloat(getComputedStyle(sc).getPropertyValue('--water')) || 40)), box4 = s => [...document.querySelectorAll(s)].map(e => e.getBoundingClientRect()).filter(q => q.width > 60 && q.height > 30), lake = (x1, y, K) => { const a = round(w * .08), b = round(min(w * .92, x1)), l = min(b - a, 900), s = a + round((b - a - l) * .45); return { y, K, water: true, parts: [[s, s + l]], ext: [[0, x1]] }; };
    if (!wall) {
      const s = document.getElementById('sheet'), hero = document.getElementById('hero'); if (!s || !hero) return null; const y = round(s.getBoundingClientRect().top + scrollY); let free = 40; const rg = document.createRange(), tw = document.createTreeWalker(hero, NodeFilter.SHOW_TEXT); for (let n; n = tw.nextNode();) { if (!n.data.trim()) continue; rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width) free = min(free, y - (q.bottom + scrollY - 4)); }
      const K = f1(max(.7, min(1, free / 24.5))); return { w, K, lanes: [{ y, home: true, parts: [[26, w - 26]], ext: [[0, w]] }, ...rows(box4('#main .grid>:not(.pair),#main .pair>*'), 14).map(l => ({ ...l, ink: true }))], water: lake(w, wl + 16, max(K, .9)), sheet: y };
    }
    const K = wall.classList.contains('desk') ? 1.15 : 1, L = rows(box4('.wall .wg>*'), 24), note = document.querySelector('.wcr')?.getBoundingClientRect(), pill = document.querySelector('.wcall')?.getBoundingClientRect(); if (!L.length) return null; const top = L[0].y - scrollY, near = note?.width && note.bottom > top - 27 * K, stop = near ? note.left - 20 : w;
    L[0].home = true; L[0].parts = L[0].parts.map(p => [p[0], round(min(p[1], stop))]).filter(p => p[1] - p[0] > 60); if (!L[0].parts.length) return null; if (pill?.width) L.push({ y: round(pill.top + scrollY), parts: [[round(pill.left) + 18, round(pill.right) - 18]], ext: [[round(pill.left), round(pill.right)]] });
    return { w, K, lanes: L, water: lake(note?.width && note.top < wl + 20 ? note.left - 24 : w, min(wl + 13, L[0].y - 5), K), wall: true };
  }
  // what today asks for: the open sessions, or what was done
  function plan() {
    const T = V.items(A.todayISO()), fam = s => /swim/.test(s) ? 'swim' : /bike|cycl|ride/.test(s) ? 'bike' : /run/.test(s) ? 'run' : /streng/.test(s) ? 'lift' : null, open = T.filter(i => !i.a).map(i => fam(i.sp)).filter(Boolean), done = T.filter(i => i.a).map(i => fam(i.sp)).filter(Boolean);
    return { acts: true, ...(open.length ? { L: open, rest: 'sit' } : done.length ? { L: done, rest: 'cheer' } : { L: ['run'], rest: 'sit', free: true }) };
  }
  function start(force) {
    if (hand && !force) return; const g = world(), p = g && (Egg.test || plan()), s = JSON.stringify([g, p]); if (!force && s === sig) return; sig = s; W = g; P = p; hand = null; document.body.classList.remove('egg-hold'); box.className = ''; const me = ++run; all().forEach(a => a.cancel()); eye?.disconnect(); box.textContent = ''; if (!g) return;
    see = document.createElement('div'); see.className = 'egg-see'; see.style.top = g.lanes[0].y - 20 + 'px'; box.append(see); eye?.observe(see); wait(.6).then(() => { if (me === run) live(me, g.lanes[0], null, 1, p.free); });
  }
  const wait = s => new Promise(r => { const t = document.createElement('i'); box.append(t); const a = t.animate([{ opacity: 1 }, { opacity: 1 }], s * 1000); a.onfinish = () => { t.remove(); r(); }; hush(); }); // on the same clock as the figures, so all stop together

  // ---------- its day: along the lane, turning at the ends, hopping between cards of one row, resting now and then
  function move(e, k, lane, x, dir, K, stop = null) { // stop: not to the end but to here
    const v = SPEED[k] * K, y = lane.y, C = (dir > 0 ? lane.parts : lane.parts.map(q => [q[1], q[0]]).reverse()).filter(q => stop === null || (stop - q[0]) * dir > 0).map(q => stop !== null && (q[1] - stop) * dir > 0 ? [q[0], stop] : q), Q = [[0, x, 0]], J = []; let t = 0, cx = x; const past = q => (q - cx) * dir > .5;
    C.forEach(([a, b], i) => {
      if (i) { const x0 = C[i - 1][1] + 9 * dir, x1 = a - 9 * dir; if (past(x1)) { if (past(x0)) { t += abs(x0 - cx) / v; Q.push([t, x0, 0]); cx = x0; } const w = abs(x1 - cx), T = max(.34, w / (v * 2.1)), h = 13 * K, t0 = t, s = cx; J.push([t0, t0 + T]); for (let j = 1; j <= 20; j++) { const f = j / 20; Q.push([t0 + T * f, s + (x1 - s) * f, -4 * h * f * (1 - f)]); } t += T; cx = x1; } }
      if (past(b)) { t += abs(b - cx) / v; Q.push([t, b, 0]); cx = b; }
    });
    e.style.transform = `translate(${f1(x)}px,${y}px)`; if (t < .05) return { sec: 0, x, end: Promise.resolve() }; const o = { duration: t * 1000, fill: 'forwards', ...(Sky.lite ? { easing: `steps(${max(1, round(t * 20))})` } : {}) }, at = q => max(0, min(1, q / t));
    const a = e.animate(Q.map(q => ({ transform: `translate(${q[1].toFixed(2)}px,${(y + q[2]).toFixed(2)}px)`, offset: at(q[0]) })), o);
    if (J.length) { // in the air: a leap for the runner, the front wheel up for the rider, a little give when it lands
      const f = e.querySelector('.egg-f'), tilt = k === 'bike' ? 13 : 4, B = [{ transform: 'none', offset: 0 }]; J.forEach(([p, q]) => B.push({ transform: 'none', offset: at(p - .12) }, { transform: 'scale(1.07,.88)', offset: at(p - .03) }, { transform: `rotate(${-tilt * dir}deg) scale(.96,1.05)`, offset: at(p + (q - p) * .25) }, { transform: `rotate(${tilt * .5 * dir}deg)`, offset: at(p + (q - p) * .85) }, { transform: 'scale(1.1,.84)', offset: at(q + .05) }, { transform: 'none', offset: at(q + .2) })); B.push({ transform: 'none', offset: 1 }); B.sort((m, n) => m.offset - n.offset); e.querySelector('.egg-in').animate(B, o);
      if (k === 'run') { const g = f.cloneNode(true), up = [], dn = []; g.classList.add('egg-j'); g.style.setProperty('--n', 1); g.style.setProperty('--day', strip('leap', lane.ink ? 'ink' : 'day', dir)); g.style.setProperty('--dark', strip('leap', 'night', dir)); f.after(g); const S = [[0, 0]]; J.forEach(([p, q]) => { const m = p + (q - p) * .1, n = q - (q - p) * .1; S.push([m, 0], [m, 1], [n, 1], [n, 0]); }); S.push([t, 0]); S.forEach(([c, u]) => { up.push({ opacity: u, offset: at(c) }); dn.push({ opacity: 1 - u, offset: at(c) }); }); g.animate(up, o); f.animate(dn, o); }
    }
    hush(); return { sec: t, x: cx, end: new Promise(r => a.onfinish = r) };
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  // the next habit: what fits the hour, or in a test the next one of Egg.test.act. The first one of a day is a wave
  const pick = k => { if (P.act) return P.act[W.i = ((W.i ?? -1) + 1) % P.act.length]; const T = A.todayISO(); if (k !== 'swim' && new Date().getHours() < 22 && localStorage.eggHi !== T) { localStorage.eggHi = T; ACT.note('wave'); return 'wave'; } return ACT.pick({ h: new Date().getHours(), m: +T.slice(5, 7), d: +T.slice(8, 10), dark: document.documentElement.classList.contains('night'), k, done: P.rest === 'cheer' }); };
  // a place to stop near x: on a card, not at the very edge
  const place = (l, x, K) => { const m = 17 * K, q = l.parts.reduce((a, b) => { const d = q => max(q[0] - x, x - q[1], 0); return d(b) < d(a) ? b : a; }); return q[1] - q[0] < 2 * m ? (q[0] + q[1]) / 2 : max(q[0] + m, min(q[1] - m, x)); };
  async function play(me, name, l, x, dir, soft) {
    const K = l.water ? l.K : W.K; here = { lane: l, dir, act: name }; see.style.top = l.y - 20 + 'px';
    for (const [k, n, once, back] of ACT.PLAY[name]) { if (me !== run) return x; const e = figure(k, K, dir, !!l.ink, once ? { back } : null); e.style.transform = `translate(${f1(x)}px,${l.y}px)`; if (soft) squash(e); soft = false; hush(); await wait(TEMPO[k] * (name === 'sleep' && !P.act && (new Date().getHours() + 2) % 24 < 8 ? 10 : n)); e.remove(); }
    return x + (ACT.SHIFT[name] || 0) * K * dir;
  }
  // now and then up on the back wheel
  const wheelie = (e, dir, sec) => { const t = 2.6; e.querySelector('.egg-f').animate([{ transform: 'none' }, { transform: `rotate(${-27 * dir}deg)`, offset: .25, easing: 'ease-in-out' }, { transform: `rotate(${-21 * dir}deg)`, offset: .45, easing: 'ease-in-out' }, { transform: `rotate(${-28 * dir}deg)`, offset: .7, easing: 'ease-in' }, { transform: `rotate(${2 * dir}deg)`, offset: .92 }, { transform: 'none' }], { duration: t * 1000, delay: rnd(1, max(1.1, sec - t - 1)) * 1000, easing: 'ease-out' }); e.querySelector('.egg-f').style.transformOrigin = `${f1((BW / 2 - 6.4 * dir) / BW * 100)}% ${f1(GY / BH * 100)}%`; hush(); };
  async function live(me, lane, x, dir, free, soft, now) {
    const ok = () => me === run, L = P.L, home = W.lanes[0], ends = l => [l.parts[0][0], l.parts[l.parts.length - 1][1]], put = async (k, l, x, sec) => { here = { lane: l, dir }; const e = figure(k, W.K, dir, !!l.ink); e.style.transform = `translate(${f1(x)}px,${l.y}px)`; if (soft) squash(e); soft = false; hush(); await wait(sec); e.remove(); };
    const middle = l => { const m = l.parts.reduce((a, b) => b[1] - b[0] > a[1] - a[0] ? b : a); return round(m[0] + (m[1] - m[0]) * .62); }; let n = 0, busy = 0, turned = false; const acts = P.acts || P.act, gap = () => P.act ? .8 : P.free ? rnd(11, 24) : rnd(18, 38); let due = P.act ? .8 : rnd(4, 9);
    if (now && acts) { const k = lane.water ? 'swim' : L.find(k => k !== 'swim') || 'walk'; let a = pick(k); for (let i = 0; i < 9 && (a === 'sleep' || lane.water && a !== 'float'); i++) a = lane.water ? 'float' : pick(k); x = await play(me, a, lane, x, dir, soft); soft = false; due = gap(); }
    else if (free) await put('sit', lane, x = x ?? middle(lane), acts ? 4 : 10);
    while (ok()) {
      let k = L[n++ % L.length], l = lane; if (k === 'swim') { if (lane.home || lane.water) l = W.water; else k = 'run'; } else if (lane.water) l = home; if (l !== lane) { x = null; if (lane.home || lane.water) lane = l; }
      if (k === 'lift') { x = x ?? middle(l); await put('lift', l, x, acts ? 13 : 21); if (ok()) { if (acts) await play(me, pick('lift'), l, x, dir); else await put(P.rest, l, x, 6); } continue; }
      const [a, b] = ends(l), K = l.water ? l.K : W.K; x = x ?? (dir > 0 ? a : b); if (dir > 0 && b - x < 9) dir = -1; else if (dir < 0 && x - a < 9) dir = 1;
      let stop = null; if (acts) { const T = abs((dir > 0 ? b : a) - x) / (SPEED[k] * K); if (due < T) stop = place(l, x + dir * due * SPEED[k] * K, K); else due -= T; if (stop !== null && (stop - x) * dir < 6) stop = null; }
      here = { lane: l, dir }; see.style.top = l.y - 20 + 'px'; const e = figure(k, K, dir, !!l.ink), m = move(e, k, l, x, dir, K, stop); if (acts && k === 'bike' && m.sec > 5 && Math.random() < .4) wheelie(e, dir, m.sec); if (soft) squash(e); else if (turned) e.querySelector('.egg-in').animate([{ transform: 'scaleX(.15)' }, { transform: 'none' }], { duration: 150, easing: 'ease-out' }); soft = false; turned = true; await m.end; if (!m.sec) await wait(1); e.remove(); if (!ok()) return; x = m.x;
      if (stop !== null) { // in the middle of it all: something else. A swimmer does most of it on land
        const a = pick(k); if (k === 'swim' && a !== 'float') { const h = rnd(ends(home)[0], ends(home)[1]); await play(me, a, home, place(home, h, W.K), dir, true); } else x = await play(me, a, l, x, dir); if (!ok()) return; due = gap(); busy = 0; n--; if (!P.act && Math.random() < .25) dir = -dir; else turned = false; continue;
      }
      dir = -dir; busy += m.sec;
      if (busy > 38 && !l.water) { busy = 0; await put(P.rest, l, x, P.rest === 'cheer' ? 4.4 : 8); if (ok() && P.free) await put('sit', l, x, 25); }
    }
  }
  const squash = e => e.querySelector('.egg-in').animate([{ transform: 'scale(1.3,.55)' }, { transform: 'scale(.9,1.14)', offset: .45 }, { transform: 'scale(1.05,.95)', offset: .72 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });

  // ---------- picked up: it hangs from the mouse or finger and kicks; let go and it falls on the first card below, or between the cards into the lake
  const HANG = 21;
  function grab(q, old, K) {
    if (q.button || hand) return; q.preventDefault(); q.stopPropagation(); const [x, y] = spot(old), me = ++run, from = { lane: here.lane, dir: here.dir, x }, swims = old.dataset.k === 'swim' || old.dataset.k === 'float'; K = max(K, 1); old.getAnimations({ subtree: true }).forEach(a => a.pause()); for (const c of [...box.children]) if (c !== old && c !== see) c.remove(); old.style.opacity = 0; try { old.setPointerCapture?.(q.pointerId); } catch { }
    const lift = q.pointerType === 'touch' ? 44 : 4, e = figure('flail', K); let px = x, py = y - HANG * K, tx = q.clientX + scrollX, ty = q.clientY + scrollY - lift, a = 0, va = 0, vx = 0, vy = 0, t = performance.now(), T = [[t, tx, ty]], down = true, bounced = false, tap = false; const t0 = t, c0 = [q.clientX, q.clientY];
    hand = { id: q.pointerId }; box.classList.add('hand'); document.body.classList.add('egg-hold'); calmly(); e.querySelector('.egg-in').style.transform = `translateY(${HANG * K}px)`;
    const ink = () => tint(e, 'flail', 1, !!W.sheet && py + HANG * K * .6 > W.sheet), show = () => { e.style.transform = `translate(${f1(px)}px,${f1(py)}px) rotate(${f1(a)}deg)`; ink(); };
    const mv = q => { if (q.pointerId !== hand?.id) return; tx = q.clientX + scrollX; ty = q.clientY + scrollY - lift; T.push([performance.now(), tx, ty]); if (T.length > 12) T.shift(); }, up = q => { if (q.pointerId !== hand?.id) return; down = false; tap = q.type === 'pointerup' && performance.now() - t0 < 320 && hypot(q.clientX - c0[0], q.clientY - c0[1]) < 9; const n = performance.now(), F = T.filter(c => n - c[0] < 90); if (F.length > 1) { const d = max(16, n - F[0][0]) / 1000, c = v => max(-900, min(900, v)); vx = c((tx - F[0][1]) / d); vy = c((ty - F[0][2]) / d); } else vx = vy = 0; px = tx; py = ty; off(); };
    const off = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); document.body.classList.remove('egg-hold'); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    const done = () => { hand = null; box.classList.remove('hand'); old.remove(); e.remove(); calmly(); };
    const floor = () => W.wall ? innerHeight + scrollY - 10 : innerHeight + scrollY + 50;
    show(); requestAnimationFrame(function step(now) {
      if (me !== run) { off(); return; } const dt = min(.034, (now - t) / 1000 || .016); t = now; if (tap && !down) { done(); live(me, from.lane, from.x, from.dir, false, true, true); return; }
      if (down) { const ox = px; px += (tx - px) * min(1, dt * 26); py += (ty - py) * min(1, dt * 26); va += ((-(px - ox) / dt * .09 - a) * 120 - va * 9) * dt; a = max(-75, min(75, a + va * dt)); show(); return requestAnimationFrame(step); }
      const f0 = py + HANG * K; vy = min(1500, vy + 1700 * dt); px += vx * dt; py += vy * dt; vx *= 1 - dt * 1.2; if (px < 8 || px > W.w - 8) { px = max(8, min(W.w - 8, px)); vx *= -.4; } a *= 1 - dt * 6; const f1y = py + HANG * K, way = abs(vx) > 60 ? Math.sign(vx) : from.dir;
      const hit = [...W.lanes, ...(swims ? [W.water] : [])].filter(l => l.y >= f0 - 3 && l.y <= f1y && l.ext.some(c => px >= c[0] && px <= c[1])).sort((p, q) => p.y - q.y)[0];
      if (hit && vy > 0) { if (vy > 620 && !bounced && !hit.water) { bounced = true; py = hit.y - HANG * K; vy *= -.3; show(); return requestAnimationFrame(step); } done(); if (hit.water) splash(px, hit.y); live(me, hit, px, way, false, !hit.water); return; }
      if (f1y > floor()) { done(); if (W.wall) splash(px, floor()); wait(W.wall ? .9 : .5).then(() => { if (me === run) back(me, from); }); return; }
      show(); requestAnimationFrame(step);
    });
  }
  // fallen between the cards: it drops in again where it was picked up
  function back(me, f) { if (f.lane.water) return live(me, f.lane, f.x, f.dir, false, false); const e = figure('flail', W.K, 1, !!f.lane.ink); see.style.top = f.lane.y - 20 + 'px'; e.style.transform = `translate(${f1(f.x)}px,${f.lane.y}px)`; e.animate([{ transform: `translate(${f1(f.x)}px,${f.lane.y - 70}px)`, opacity: 0 }, { opacity: 1, offset: .4 }, { transform: `translate(${f1(f.x)}px,${f.lane.y}px)`, opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.5,0,.9,.6)' }).onfinish = () => { e.remove(); if (me === run) live(me, f.lane, f.x, f.dir, false, true); }; hush(); }
  function splash(x, y) { const add = (c, K, o) => { const d = document.createElement('div'); d.className = c; d.style.left = x + 'px'; d.style.top = y + 'px'; box.append(d); d.animate(K, o).onfinish = () => d.remove(); }; for (const i of [0, 1]) add('egg-r', [{ transform: 'scale(.2)', opacity: .9 }, { transform: `scale(${1.5 + i * .7})`, opacity: 0 }], { duration: 850, delay: i * 170, easing: 'ease-out' }); for (const [dx, h] of [[-15, 20], [-6, 30], [5, 27], [14, 18]]) add('egg-d', [{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .6}px,${-h}px)`, opacity: 1, offset: .45, easing: 'ease-in' }, { transform: `translate(${dx}px,2px)`, opacity: 0 }], { duration: 620, easing: 'ease-out' }); }

  const Egg = window.Egg = { test: null, start, strip, NF, ACT, draw, get world() { return W; }, get here() { return here; } }; let ask = 0; const again = () => { clearTimeout(ask); ask = setTimeout(() => start(), 350); };
  FX.onRoute.push(again); addEventListener('resize', again); addEventListener('hashchange', again); document.addEventListener('visibilitychange', calmly); addEventListener('mv', calmly); addEventListener('lite', () => { count(); start(true); }); setInterval(() => { if (!document.hidden) start(); }, 30000); Sky.loaded.then(again); document.fonts?.ready.then(again);
})();
