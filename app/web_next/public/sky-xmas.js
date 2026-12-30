// Winter dressing: a little snow on the cards, a string of lights, and a small tree with presents where there is free room. Shows in December and January.
// Light on purpose: everything is one still picture, made again only when the cards move; only the opacity of three thin layers of lights changes (in light mode in a few steps).
(function () {
  const on = () => ['12', '01'].includes(window.App.todayISO().slice(5, 7)); // December and January
  const { sin, max, min, round, sqrt, PI } = Math, f = n => +n.toFixed(1), box = document.createElement('div'); box.id = 'xmas'; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
  document.head.insertAdjacentHTML('beforeend', `<style>
#xmas{position:absolute;left:0;top:0;width:100%;height:0;z-index:0;pointer-events:none;overflow-x:clip;--sn:#fff;--s2:#c4d8ef;--sh:#9fb8d6;--wire:#2d5a4c}html.night #xmas{--sn:#e6edfa;--s2:#a5b7db;--sh:#5f7099;--wire:#7d92b8}#xmas>*{position:absolute;left:0}#xmas.in{animation:xin .5s both}@keyframes xin{from{opacity:0}}
#xmas .xl{opacity:1;animation:xtw 3.6s ease-in-out infinite;will-change:opacity}#xmas .xl:nth-of-type(3){animation-delay:-1.2s}#xmas .xl:nth-of-type(4){animation-delay:-2.4s}@keyframes xtw{0%,55%,100%{opacity:1}78%{opacity:.12}}html.lite #xmas .xl{animation-timing-function:steps(2)}
#xmas .hl{opacity:.26}html.night #xmas .hl{opacity:.5}body:is(.scene,.printing) #xmas{display:none}@media print{#xmas{display:none!important}}</style>`);
  const COL = ['#ff5b4c', '#ffd257', '#41cf86', '#63b4ff'];
  const wob = (x, s) => .5 + .27 * sin(x * .061 + s * 2.1) + .23 * sin(x * .137 + s * 5.3); // 0 to 1, always the same for the same card
  // snow on one card: follows the round corners, lies thicker in some places and hangs over the edge a little
  function snow(c, i) {
    const w = c.r - c.l, R = min(c.R, c.h / 2), a = R * .34, n = max(8, round((w - 2 * a) / 7)), up = [], dn = [], face = d => { const e = min(d, w - d); return e >= R ? 0 : R - sqrt(max(0, R * R - (R - e) ** 2)); };
    for (let j = 0; j <= n; j++) { const d = a + (w - 2 * a) * j / n, k = min(1, sin(PI * min(.5, min(j, n - j) / n * w / 60))), y = c.t + face(d); up.push([c.l + d, y - k * (1.4 + c.up * wob(d, i))]); dn.push([c.l + d, y + k * (1.2 + c.dn * wob(d * 1.7, i + 9) ** 1.6)]); }
    const line = P => { let s = `L${f(P[0][0])} ${f(P[0][1])}`; for (let j = 1; j < P.length - 1; j++) s += `Q${f(P[j][0])} ${f(P[j][1])} ${f((P[j][0] + P[j + 1][0]) / 2)} ${f((P[j][1] + P[j + 1][1]) / 2)}`; const z = P[P.length - 1]; return s + `L${f(z[0])} ${f(z[1])}`; }, b = dn.reverse();
    return `<path d="M${line(up).slice(1)}${line(b.map(q => [q[0], q[1] + 1.1]))}Z" fill="var(--sh)" opacity="${c.soft ? 0 : .5}"/><path d="M${line(up).slice(1)}${line(b)}Z" fill="url(#xsn)"/>`;
  }
  const lamps = [[], [], []]; let nr = 0; const lamp = (x, y, r = 1.9) => { const c = COL[nr % 4]; lamps[nr++ % 3].push(`<circle class="hl" cx="${f(x)}" cy="${f(y)}" r="${f(r * 2.6)}" fill="${c}"/><circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c}"/><circle cx="${f(x - r * .3)}" cy="${f(y - r * .35)}" r="${f(r * .35)}" fill="#fff"/>`); return `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c}" opacity=".45"/>`; };
  // lights in bows under the edge
  function string(x0, x1, y, deep) { const n = max(1, round((x1 - x0) / 84)), s = (x1 - x0) / n; let d = '', o = ''; for (let i = 0; i < n; i++) { const a = x0 + i * s; d += `M${f(a)} ${y}Q${f(a + s / 2)} ${y + deep * 2} ${f(a + s)} ${y}`; for (let j = 0; j < 5; j++) { const u = (j + .5) / 5; o += lamp(a + s * u, y + deep * 4 * u * (1 - u) + 1.7); } } return `<path d="${d}" fill="none" stroke="var(--wire)" stroke-width="1"/>` + o; }
  // the tree, foot at x, y; k: size (1 is 46 high)
  function tree(x, y, k) {
    const X = v => f(x + v * k), Y = v => f(y - v * k); let s = `<rect x="${X(-2.4)}" y="${Y(7)}" width="${f(4.8 * k)}" height="${f(7 * k)}" rx="1" fill="#8a5a3a"/>`;
    for (const [b, h, w, c, l] of [[5, 17, 15.5, '#1d6b47', 0], [15, 15.5, 12.2, '#23794f', 1], [25, 15, 8.8, '#2b8a5b', 2]]) { const sag = 2.2; s += `<path d="M${X(-w)} ${Y(b)}Q${X(-w * .42)} ${Y(b + h * .45)} ${X(0)} ${Y(b + h)}Q${X(w * .42)} ${Y(b + h * .45)} ${X(w)} ${Y(b)}Q${X(w * .5)} ${Y(b - sag)} ${X(0)} ${Y(b - sag)}Q${X(-w * .5)} ${Y(b - sag)} ${X(-w)} ${Y(b)}Z" fill="${c}"/>`;
      for (const q of [-1, 1]) s += `<path d="M${X(q * w)} ${Y(b - .2)}Q${X(q * w * .66)} ${Y(b + h * .27)} ${X(q * w * (l === 1 ? .3 : .4))} ${Y(b + h * .5)}Q${X(q * w * .5)} ${Y(b + h * .12)} ${X(q * w)} ${Y(b - .2)}Z" fill="var(--sn)"/>`; }
    for (const [a, b] of [[-9.5, 6.4], [-1.5, 8.6], [7.6, 7], [3.6, 14.4], [-6.6, 17], [1, 19.4], [6.4, 17.4], [-2.6, 25.6], [3.4, 27.2], [-.4, 33]]) s += lamp(x + a * k, y - b * k, f(1.25 * k + .25));
    const P = []; for (let i = 0; i < 10; i++) { const a = PI * i / 5, r = i % 2 ? 1.7 : 4; P.push(`${X(sin(a) * r)} ${Y(41.5 + Math.cos(a) * r)}`); } return s + `<path d="M${P.join('L')}Z" fill="#ffd257" stroke="#fff3c4" stroke-width=".5"/>`;
  }
  const gift = (x, y, w, h, c, r) => `<rect x="${f(x)}" y="${f(y - h)}" width="${w}" height="${h}" rx="1.2" fill="${c}"/><rect x="${f(x - .7)}" y="${f(y - h)}" width="${f(w + 1.4)}" height="${f(h * .3)}" rx="1" fill="${c}"/><rect x="${f(x - .7)}" y="${f(y - h * .72)}" width="${f(w + 1.4)}" height=".7" fill="#000" opacity=".16"/><rect x="${f(x + w / 2 - 1)}" y="${f(y - h)}" width="2" height="${h}" fill="${r}"/><path d="M${f(x + w / 2)} ${f(y - h)}q-3.4 -3.6 -3.6 -1.2q0 1.4 3.6 1.2q3.4 -3.6 3.6 -1.2q0 1.4 -3.6 1.2" fill="none" stroke="${r}" stroke-width="1.2"/>`;
  // room for the tree: the most to the right where no words, buttons or time line are in the way
  function room(parts, y, w, h, top) {
    const B = [], rg = document.createRange(), hero = document.getElementById('hero'), add = q => { if (q.width && q.bottom + scrollY > y - h - 1 && q.top + scrollY < y) B.push([q.left - 8, q.right + 8]); }; if (y - h < top) return null;
    if (hero) { const tw = document.createTreeWalker(hero, NodeFilter.SHOW_TEXT); for (let n; n = tw.nextNode();) if (n.data.trim()) { rg.selectNodeContents(n); for (const q of rg.getClientRects()) add(q); } } document.querySelectorAll('.wcall,.wco,.track .all,.track .dot').forEach(e => add(e.getBoundingClientRect()));
    for (const [a, b] of parts.slice().reverse()) for (let x = b - w; x >= a; x -= 6) if (!B.some(q => x < q[1] && x + w > q[0])) return x; return null;
  }
  let sig = '', tm = 0; const eyes = 'ResizeObserver' in window ? new ResizeObserver(() => soon(120)) : null, soon = (t = 380) => { clearTimeout(tm); tm = setTimeout(draw, t); };
  function clear() { sig = ''; box.className = ''; box.textContent = ''; }
  function draw() {
    if (!on() || document.body.matches('.scene,.printing')) return clear(); const wall = document.querySelector('.wall'), sheet = document.getElementById('sheet'), W = document.documentElement.clientWidth, rect = (e, o) => { const q = e.getBoundingClientRect(); return { l: round(q.left), r: round(q.right), t: round(q.top + scrollY), h: round(q.height), R: min(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, 40), up: 3.2, dn: 6, ...o }; };
    const cards = [...document.querySelectorAll(wall ? '.wall .wg>section' : '#main .grid>:not(.pair),#main .pair>*,#main .board')].map(e => rect(e, wall ? { up: 3, dn: 5 } : { up: 3.4, dn: e.matches('.board') ? 4 : 8, soft: 1 })).filter(c => c.r - c.l > 60 && c.h > 40), home = wall ? cards.filter(c => c.t < min(...cards.map(c => c.t)) + 4) : sheet ? [rect(sheet, { up: 2.4, dn: 2, soft: 1 })] : []; if (!home.length) return clear();
    for (const c of home) c.dn = 2; const notes = wall ? document.querySelectorAll('.wcall,.wco') : [], all = [...new Set([...home, ...cards])]; for (const n of notes) if (n.offsetWidth) all.push(rect(n, { up: 2, dn: 1.6 }));
    const key = JSON.stringify([W, all, document.body.dataset.v]); if (key === sig) return; sig = key; nr = 0; lamps.forEach(l => l.length = 0);
    const y = home[0].t, H = max(...all.map(c => c.t)) + 40, big = wall?.classList.contains('desk'); let s = '<defs><linearGradient id="xsn" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="var(--sn)"/><stop offset="1" stop-color="var(--s2)"/></linearGradient></defs>';
    if (wall || document.body.dataset.v === 'today') { const free = wall ? 999 : y - max(0, ...[...document.querySelectorAll('.track .all,.track .dot')].map(e => e.getBoundingClientRect().bottom + scrollY)) - 5, k = min(big ? 1.35 : wall ? 1.05 : .95, free / 46), wd = 62 * k; if (k > .55) { const x = room(home.map(c => [c.l + max(20, c.R), c.r - max(20, c.R)]), y, wd, 46 * k, 0); if (x !== null) { const g = (a, w, h, c, r) => gift(x + a * k, y - 1, f(w * k), f(h * k), c, r); s += tree(x + 27 * k, y, k) + g(39, 12, 10, '#d8463c', '#ffe08a') + g(4, 10, 8, '#e0609c', '#fff') + g(50.5, 9, 6.5, '#f0b429', '#c0362c') + g(12.5, 7.5, 5.5, '#8b5fc7', '#ffd257'); } } }
    s += all.map(snow).join(''); for (const c of home) s += string(c.l + max(14, c.R * .9), c.r - max(14, c.R * .9), c.t + 2.5, wall ? 6 : 4.4);
    const svg = (g, cl, t, h) => `<svg class="${cl}" style="top:${t}px" width="${W}" height="${h}" viewBox="0 ${t} ${W} ${h}">${g}</svg>`, T = max(0, y - 80); box.innerHTML = lamps.map(l => svg(l.join(''), 'xl', T, y - T + 26)).join('') + svg(s, 'xs', T, H - T); box.prepend(box.lastElementChild); if (!box.className) box.className = 'in';
    eyes?.disconnect(); for (const e of document.querySelectorAll(wall ? '.wg' : '#hero,#main,#main .grid>:not(.pair),#main .pair>*,#main .board')) eyes?.observe(e);
  }
  FX.onRoute.push(() => { clear(); soon(); }); addEventListener('resize', () => soon(150)); document.fonts?.ready.then(() => soon()); Sky.loaded.then(() => soon()); setInterval(() => { if (!document.hidden) draw(); }, 60000); soon();
  window.Xmas = { draw, on, get box() { return box; } };
})();
