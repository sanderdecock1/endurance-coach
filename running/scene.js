// The landscape: crest height = weekly training hours, x = time (1 unit = 1 week). Plain WebGL2, no libraries.
window.Scene = (function () {
  const K = 0.29; // height per training hour; contour lines on the ridge sit exactly one hour apart
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), u = ss(0, 1, x - xi), v = ss(0, 1, y - yi);
    return mix(mix(hash(xi, yi), hash(xi + 1, yi), u), mix(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v); };
  const ridged = (x, y) => { let s = 0, a = .55, f = 1; for (let i = 0; i < 4; i++) { s += a * (1 - Math.abs(2 * noise(x * f + i * 17, y * f - i * 9) - 1)); a *= .5; f *= 2.03; } return s; };
  let H = [];
  function hours(x) {
    const n = H.length, p = x - .5;
    if (p <= 0) return mix(2.2, H[0], ss(-4, 0, p));
    if (p >= n - 1) return H[n - 1] * (1 - ss(n - 1, n + .4, p));
    const i = Math.floor(p); return mix(H[i], H[i + 1], ss(0, 1, p - i));
  }
  const zc = x => 1.25 * Math.sin(x * .33 + .6) + .22 * Math.sin(x * .81);
  const crest = x => [x, hours(x) * K + .16, zc(x)];
  function ground(x, z) {
    const d = z - zc(x), a = Math.abs(d), h = hours(x) * K;
    const w = d < 0 ? 1.55 : 1.3;
    let y = .16 + h / (1 + Math.pow(a / w, 1.9));
    y += (ridged(x * .55, z * .55) - .55) * .95 * ss(.25, 2.4, a) * (d > 0 ? ss(13, 3, a) * .8 + .2 : 1) * (.35 + h * .3);
    y += ss(4.5, 13, -d) * (ridged(x * .16 + 3, z * .16) * 8.2 - 2.3) * (.55 + .45 * ss(-6, 14, x)); // the high Alps behind
    y += ss(7, 24, d) * ridged(x * .1, z * .1 + 8) * 1.1;
    const n = H.length, lx = (x - (n + 5.2)) / 5.4, lz = (z - 1.5) / 8; // lake at the finish
    y = mix(y, -.7, ss(1.25, .8, Math.hypot(lx, lz)));
    const px = x - (n + 9.5), pz = z + 5.5, pd = Math.abs(px) * .8 + Math.abs(pz) * .75; // a Niesen-like pyramid beside it
    y = Math.max(y, 6.4 - pd * 1.15 + (ridged(x * .7, z * .7) - .5) * .7);
    return y;
  }
  // ---------- matrices
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function viewProj(eye, at, fov, asp) {
    const f = norm(sub(at, eye)), s = norm(cross(f, [0, 1, 0])), u = cross(s, f), t = 1 / Math.tan(fov / 2), n = .1, r = 140;
    const V = [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1];
    const P = [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0], M = [];
    for (let c = 0; c < 4; c++) for (let q = 0; q < 4; q++) M[c * 4 + q] = P[q] * V[c * 4] + P[4 + q] * V[c * 4 + 1] + P[8 + q] * V[c * 4 + 2] + P[12 + q] * V[c * 4 + 3];
    return M;
  }
  const COMMON = `#version 300 es
precision highp float;
uniform float uT; uniform vec3 uEye; uniform float uFog;
vec3 horizon(){ return mix(vec3(.93,.62,.52), vec3(.90,.94,.93), smoothstep(.1,.9,uT)); }
vec3 zenith(){ return mix(vec3(.045,.085,.14), vec3(.10,.38,.62), smoothstep(.15,1.,uT)); }
vec3 middle(){ return mix(vec3(.27,.32,.47), vec3(.42,.68,.82), smoothstep(.1,.95,uT)); }
vec3 haze(vec3 c, vec3 p){ float d=distance(p,uEye); float f=1.-exp(-pow(d*uFog,1.5)); f*=mix(1.,.62,smoothstep(1.,9.,p.y));
  return mix(c, mix(middle(),horizon(),.45), clamp(f,0.,.93)); }
`;
  const VS_T = COMMON + `in vec3 aP; in vec2 aD; uniform mat4 uM; out vec3 vP; out float vD; flat out float vN; flat out vec3 vF; void main(){ vP=aP; vF=aP; vD=aD.x; vN=aD.y; gl_Position=uM*vec4(aP,1.); }`;
  const FS_T = COMMON + `in vec3 vP; in float vD; flat in float vN; flat in vec3 vF; out vec4 o; uniform float uK; uniform float uN;
void main(){
  vec3 n=normalize(cross(dFdx(vP),dFdy(vP))); if(n.y<0.) n=-n;
  float season=smoothstep(9.,27.,vF.x);
  vec3 L=normalize(vec3(-.62,mix(.34,.72,uT),.55));
  float lam=max(dot(n,L),0.);
  vec3 rock=mix(vec3(.24,.27,.33),vec3(.47,.44,.40),season);
  vec3 grass=mix(vec3(.33,.37,.36),vec3(.33,.56,.20),season);
  grass=mix(grass,vec3(.60,.70,.26),season*smoothstep(.35,.8,vN)*.7);
  vec3 c=mix(rock,grass,smoothstep(mix(.62,.40,season),mix(.86,.66,season),n.y));
  float line=mix(-.8,4.6,smoothstep(8.,26.,vF.x))+(vN-.5)*2.4;
  float snow=smoothstep(line-.1,line+.35,vF.y)*smoothstep(.34,.66,n.y);
  c=mix(c,vec3(.90,.94,1.),snow);
  vec3 sun=mix(vec3(1.40,.86,.66),vec3(1.62,1.44,1.12),smoothstep(.05,.8,uT));
  vec3 amb=mix(vec3(.24,.35,.60),vec3(.40,.54,.68),uT);
  c*=amb+sun*pow(lam,1.15); c=1.-exp(-c*1.5);
  float y=(vP.y-.16)/uK, w=fwidth(y); float l=abs(fract(y-.5)-.5)/max(w,1e-4);
  float near=smoothstep(3.6,1.2,abs(vD))*step(-.5,vP.x)*step(vP.x,uN);
  c=mix(c,mix(vec3(.05,.09,.14),vec3(.08,.16,.10),season),(1.-smoothstep(.5,1.5,l))*near*.5*smoothstep(.6,.15,w));
  o=vec4(haze(c,vP),1.); }`;
  const VS_S = `#version 300 es
in vec2 aP; out vec2 v; void main(){ v=aP; gl_Position=vec4(aP,.9999,1.); }`;
  const FS_S = COMMON + `in vec2 v; out vec4 o; uniform vec2 uR; uniform float uH; uniform float uTime;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ float y=(v.y-uH)*.9; vec3 c=mix(horizon(),middle(),smoothstep(0.,mix(.42,.16,smoothstep(.3,.8,uT)),y)); c=mix(c,zenith(),smoothstep(.2,1.1,y));
  c=mix(c,mix(middle(),horizon(),.45),smoothstep(.02,-.3,y));
  vec2 g=floor(v*uR/3.2); float s=step(.9972,h(g))*(.45+.55*sin(uTime*1.3+h(g+3.)*40.)); c+=s*smoothstep(.45,1.1,y)*(1.-smoothstep(.05,.4,uT))*.75;
  o=vec4(c+(h(v*uR)-.5)/255.,1.); }`;
  const VS_W = COMMON + `in vec2 aP; uniform mat4 uM; out vec3 vP; void main(){ vP=vec3(aP.x,.02,aP.y); gl_Position=uM*vec4(vP,1.); }`;
  const FS_W = COMMON + `in vec3 vP; out vec4 o; uniform float uTime;
void main(){ vec3 e=normalize(uEye-vP); float f=pow(1.-max(e.y,0.),3.);
  float r=sin(vP.z*7.+sin(vP.x*.9+uTime*.5)*1.7+sin(vP.x*2.7-uTime*.3)*.6)*sin(vP.x*.7+vP.z*1.9+uTime*.2);
  vec3 c=mix(vec3(.03,.36,.47),mix(middle(),horizon(),.55),clamp(f+r*.05,0.,1.)); c+=smoothstep(.55,1.,r)*.07;
  o=vec4(haze(c,vP),1.); }`;
  const VS_L = COMMON + `in vec3 aP; in vec3 aQ; in float aS; uniform mat4 uM; uniform vec2 uR; uniform float uW; out float vX; out vec3 vP;
void main(){ vec4 a=uM*vec4(aP,1.), b=uM*vec4(aQ,1.); vec2 d=normalize((b.xy/b.w-a.xy/a.w)*uR+1e-5); vec2 n=vec2(-d.y,d.x);
  float w=uW*clamp(9./a.w,.45,1.7); a.xy+=n*aS*w/uR*a.w; a.z-=.012*min(a.w,3.); vX=aP.x; vP=aP; gl_Position=a; }`;
  const FS_L = COMMON + `in float vX; in vec3 vP; out vec4 o; uniform float uNow; void main(){
  if(vX>uNow && fract(vX*6.)>.6) discard; vec3 c=vX<uNow?vec3(.98,.78,.13):vec3(1.); o=vec4(mix(c,haze(c,vP),.35),1.); }`;
  const VS_P = `#version 300 es
in vec3 aP; uniform float uTime; uniform vec2 uR; uniform float uA; out float vA; void main(){ float z=.35+.65*aP.z;
  vec2 p=vec2(fract(aP.x+sin(uTime*.25+aP.y*30.)*.02+uTime*.012*z),fract(aP.y-uTime*.035*z)); vA=uA*z; gl_Position=vec4(p*2.-1.,0.,1.); gl_PointSize=(1.5+3.*z)*uR.y/900.+.8; }`;
  const FS_P = `#version 300 es
precision mediump float; in float vA; out vec4 o; void main(){ float d=length(gl_PointCoord-.5); o=vec4(1.,1.,1.,smoothstep(.5,.15,d)*vA); }`;

  function init(canvas, heights, now, onFrame, onLost) {
    H = heights;
    const gl = canvas.getContext('webgl2', { antialias: true, powerPreference: 'low-power' }); if (!gl) return null;
    const prog = (v, f, names) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(q)); gl.attachShader(p, q); }
      names.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
      const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
    let trash = [];
    const mesh = (arr, sizes, idx) => { const va = gl.createVertexArray(), vb = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, vb); trash.push(() => { gl.deleteVertexArray(va); gl.deleteBuffer(vb); }); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
      const st = sizes.reduce((a, b) => a + b) * 4; let o = 0; sizes.forEach((s, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, st, o); o += s * 4; });
      if (idx) { const eb = gl.createBuffer(); trash.push(() => gl.deleteBuffer(eb)); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(idx), gl.STATIC_DRAW); } gl.bindVertexArray(null); return { va, n: idx ? idx.length : arr.length * 4 / st }; };
    const N = H.length;
    let terrain, water, sky, route, flakes;
    function build() {
    const xs = [], zs = []; for (let x = -26; x < N + 40;) { xs.push(x); x += x > -5 && x < N + 14 ? .2 : .8; }
    for (let z = -34; z < 34;) { zs.push(z); z += Math.abs(z) < 4.5 ? .2 : Math.abs(z) < 12 ? .42 : 1.1; }
    const v = [], ix = [], nz = zs.length;
    xs.forEach((x, i) => zs.forEach((z, j) => { const near = Math.abs(z) < 4.5 ? .07 : .2, X = x + (hash(i, j) - .5) * near, Z = z + (hash(j + 999, i) - .5) * near; v.push(X, ground(X, Z), Z, Z - zc(X), noise(X * .75 + 40, Z * .75 + 40) * .6 + noise(X * 2.1, Z * 2.1 + 70) * .4); if (i && j) { const a = i * nz + j, b = a - 1, c = a - nz, d = c - 1; (i + j) % 2 ? ix.push(a, b, d, a, d, c) : ix.push(a, b, c, b, d, c); } }));
    terrain = mesh(v, [3, 2], ix); sky = mesh([-1, -1, 3, -1, -1, 3], [2]); water = mesh([N - 4, -14, N + 22, -14, N - 4, 18, N - 4, 18, N + 22, -14, N + 22, 18], [2]);
    const ln = [], step = .04, end = N - .02;
    for (let x = 0; x < end; x += step) { const a = lift(x), b = lift(x + step), b2 = lift(x + 2 * step); const A = [...a, ...b, -1], B = [...a, ...b, 1], C = [...b, ...b2, -1], D = [...b, ...b2, 1]; ln.push(...A, ...B, ...C, ...C, ...B, ...D); }
    route = mesh(ln, [3, 3, 1]); const fl = []; for (let i = 0; i < 260; i++) fl.push(hash(i, 1), hash(i, 2), hash(i, 3)); flakes = mesh(fl, [3]);
    }
    const lift = x => { const c = crest(x); return [c[0], Math.max(c[1], ground(x, c[2])) + .05, c[2]]; };
    build();
    const pT = prog(VS_T, FS_T, ['aP', 'aD']), pS = prog(VS_S, FS_S, ['aP']), pW = prog(VS_W, FS_W, ['aP']), pL = prog(VS_L, FS_L, ['aP', 'aQ', 'aS']), pP = prog(VS_P, FS_P, ['aP']);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let mode = 'today', u = now, cur = null, W = 1, Hh = 1, dpr = 1, M = null, last = 0, visible = true, t0 = performance.now();
    function pose() {
      const tall = W / Hh < .95, c = crest(u), f = crest(u + (tall ? 5 : 6));
      if (mode === 'over') return tall ? { e: [-6.5, 14.5, 14.5], a: [16.4, 2.3, .6], fov: 2 * Math.atan(.325 / Math.min(.62, W / Hh)), fog: .0085, t: .8 } : { e: [12, 11.5, 23], a: [18.2, 1.2, -3.4], fov: W / Hh > 1.7 ? .72 : .92, fog: .0085, t: .82 };
      const T = clamp((u - 6) / (N - 7), 0, 1);
      if (mode === 'today') return { e: [now - (tall ? 2.6 : 2.9), c[1] + 1.05, zc(now) + (tall ? 1.5 : 2.6)], a: [now + 5, c[1] + (tall ? 1.4 : .75), zc(now + 5) - (tall ? 1.7 : .9)], fov: tall ? .98 : .74, fog: .03, t: .05 };
      if (mode === 'stage') { const q = clamp(u, 1.5, N - 3), up = crest(q + 1.5)[1]; return { e: [q - 1.9, crest(q)[1] - .1, zc(q - 1.5) + 2.7], a: [q + 2.1, up + .02, zc(q + 1.5) - .2], fov: tall ? .9 : .66, fog: .03, t: Math.max(.16, T * .9) }; }
      const fin = ss(N - 2.4, N, u); // arriving at the lake
      return { e: [mix(u - (tall ? 4.2 : 4.6), N - (tall ? 7.5 : 5), fin), mix(c[1] + (tall ? 2.3 : 1.9), tall ? 4.6 : 3.6, fin), mix(zc(u) + (tall ? 4 : 5.4), tall ? 9.5 : 7.5, fin)], a: [mix(f[0] - 1.6, N + (tall ? 5.2 : 4), fin), mix((c[1] + f[1]) / 2 - (tall ? .9 : .1), tall ? .9 : 1.5, fin), mix((c[2] + f[2]) / 2 - .3, -1.6, fin)], fov: tall ? .92 : .74, fog: .023, t: T };
    }
    function project(p) { const x = M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], y = M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13], w = M[3] * p[0] + M[7] * p[1] + M[11] * p[2] + M[15]; return w > .2 ? { x: (x / w * .5 + .5) * W, y: (.5 - y / w * .5) * Hh, w } : null; }
    function size() { const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); Hh = Math.max(1, r.height); dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(W * dpr); canvas.height = Math.round(Hh * dpr); }
    function set(p, t) { const x = p.u; gl.useProgram(p.p); if (x.uM) gl.uniformMatrix4fv(x.uM, false, M); if (x.uT) gl.uniform1f(x.uT, cur.t); if (x.uEye) gl.uniform3fv(x.uEye, cur.e); if (x.uFog) gl.uniform1f(x.uFog, cur.fog); if (x.uTime) gl.uniform1f(x.uTime, t); if (x.uR) gl.uniform2f(x.uR, canvas.width, canvas.height); if (x.uK) gl.uniform1f(x.uK, K); if (x.uN) gl.uniform1f(x.uN, N); if (x.uNow) gl.uniform1f(x.uNow, now); }
    function draw(ts) {
      const dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts; const g = pose(), t = still ? 0 : (ts - t0) / 1000;
      if (!cur || still) cur = g; else { const k = 1 - Math.exp(-dt * (mode === 'road' ? 5 : 2.6)), m = (a, b) => a.map((q, i) => mix(q, b[i], k)); cur = { e: m(cur.e, g.e), a: m(cur.a, g.a), fov: mix(cur.fov, g.fov, k), fog: mix(cur.fog, g.fog, k), t: mix(cur.t, g.t, k) }; }
      const floor = ground(cur.e[0], cur.e[2]) + .35, e = [cur.e[0], Math.max(cur.e[1], floor), cur.e[2]]; cur.e = e;
      M = viewProj(e, cur.a, cur.fov, W / Hh);
      const f = norm(sub(cur.a, e)), hz = -Math.tan(Math.asin(clamp(f[1], -1, 1))) / Math.tan(cur.fov / 2);
      gl.viewport(0, 0, canvas.width, canvas.height); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.depthFunc(gl.LEQUAL);
      set(pT, t); gl.bindVertexArray(terrain.va); gl.drawElements(gl.TRIANGLES, terrain.n, gl.UNSIGNED_INT, 0);
      set(pW, t); gl.bindVertexArray(water.va); gl.drawArrays(gl.TRIANGLES, 0, water.n);
      set(pL, t); gl.uniform1f(pL.u.uW, 5.5 * dpr); gl.bindVertexArray(route.va); gl.drawArrays(gl.TRIANGLES, 0, route.n);
      set(pS, t); gl.uniform1f(pS.u.uH, hz); gl.bindVertexArray(sky.va); gl.drawArrays(gl.TRIANGLES, 0, 3);
      const sn = (1 - ss(.12, .34, cur.t)) * .75; if (sn > .01 && !still) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); set(pP, t); gl.uniform1f(pP.u.uA, sn); gl.bindVertexArray(flakes.va); gl.drawArrays(gl.POINTS, 0, flakes.n); }
      onFrame && onFrame(p => project(p), { mode, u, W, H: Hh, crest: lift });
    }
    let raf = 0; const loop = ts => { raf = 0; draw(ts); if (visible && !document.hidden) raf = requestAnimationFrame(loop); }, kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    new ResizeObserver(() => { size(); kick(); }).observe(canvas); new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) kick(); }).observe(canvas); document.addEventListener('visibilitychange', kick);
    size(); kick();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; onLost && onLost(); });
    return { update(h, nw) { if (h.length === H.length && h.every((q, i) => Math.abs(q - H[i]) < .02) && nw === now) return; H = h; now = nw; trash.forEach(f => f()); trash = []; build(); kick(); }, go(m, w) { mode = m; if (w != null) u = w; kick(); }, jump() { cur = null; kick(); }, get u() { return u; }, get mode() { return mode; } };
  }
  return { init };
})();
