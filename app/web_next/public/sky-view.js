// A view of your own instead of the mountains: photos side by side as one bank of a river. The sky is cut out, so the real one of this minute goes behind it (sky-scene.js), and the water below mirrors it.
// Which photos is in the database (kv "view"), never in this repo: { parts: [{ src, from, to, bank: [[x, y], …] }], at, credit: [{ text, href }] }. from, to, x and y are parts of the photo; bank is where the land meets the water.
window.SkyView = (function () {
  const W = 4096, H = 800, SOFT = 110, V = window.COACH_DATA?.view, { min, max, round } = Math, clamp = v => max(0, min(1, v)), step = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  async function picture(src) { // kept on the device, so the site with the photos is asked once
    let box = null, r = null; try { box = await caches.open('view'); r = await box.match(src); } catch { }
    if (!r) { const get = u => fetch(u, { referrerPolicy: 'no-referrer' }).catch(() => ({ ok: false, status: 0 })); r = await get(src); for (const ms of [1500, 5000]) if (!r.ok) { await new Promise(f => setTimeout(f, ms)); r = await get(src.replace('/1920px-', '/960px-')); } if (!r.ok) throw Error('photo ' + r.status); try { await box?.put(src, r.clone()); } catch { } } return createImageBitmap(await r.blob());
  }
  const bankAt = (B, x) => { let i = 0; while (i < B.length - 2 && x > B[i + 1][0]) i++; const [a, b] = [B[i], B[i + 1]]; return a[1] + (b[1] - a[1]) * clamp((x - a[0]) / (b[0] - a[0])); };
  // the land of one photo, w wide, with the water line on the lowest row; the sky is see-through
  function cut(im, p, w) {
    const c = document.createElement('canvas'), k = w / ((p.to - p.from) * im.width); c.width = w; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high';
    for (let x = 0; x < w; x += 2) { const f = p.from + (p.to - p.from) * (x + 1) / w, y = bankAt(p.bank, f) * im.height, h = min(y, H / k); g.drawImage(im, (p.from * im.width) + x / k, y - h, 2 / k, h, x, H - h * k, 2, h * k); }
    // the sky: bright or blue, and joined to the top of the photo; a gap between leaves counts only when it is clearly blue or white, and never low down (part.low rows), where walls can be white
    const D = g.getImageData(0, 0, w, H), d = D.data, N = w * H, land = new Float32Array(N), sky = new Uint8Array(N), S = [], put = i => { if (!sky[i] && land[i] < .55) { sky[i] = 1; S.push(i); } };
    for (let i = 0, j = 0; i < N; i++, j += 4) { const r = d[j], b = d[j + 2], l = r * .3 + d[j + 1] * .59 + b * .11, blue = b - r; land[i] = d[j + 3] < 250 ? 0 : 1 - max(step(118, 165, l) * step(-14, 2, blue), step(12, 34, blue) * step(60, 95, l), step(188, 212, l) * step(-42, -26, blue)); }
    const low = p.low ?? 120; for (let x = 0; x < w; x++) put(x); while (S.length) { const i = S.pop(), x = i % w; if (i >= w) put(i - w); if (i < N - w * low) put(i + w); if (x) put(i - 1); if (x < w - 1) put(i + 1); }
    // what hangs loose in the air is a cloud
    const G = new Uint8Array(N), up = i => { if (!G[i] && !sky[i]) { G[i] = 1; S.push(i); } }; for (let x = 0; x < w; x++) up(N - 1 - x); while (S.length) { const i = S.pop(), x = i % w; if (i >= w) up(i - w); if (i < N - w) up(i + w); if (x) up(i - 1); if (x < w - 1) up(i + 1); } for (let i = 0; i < N; i++) if (!G[i]) { sky[i] = 1; land[i] = 0; }
    for (let i = 0; i < N; i++) { const y = i / w | 0, x = i % w, near = sky[i] || (x && sky[i - 1]) || (x < w - 1 && sky[i + 1]) || (y && sky[i - w]) || (y < H - 1 && sky[i + w]), j = i * 4; let a = near ? land[i] : y < H - 200 && land[i] < .3 && d[j + 1] > 165 && d[j + 2] - d[j] > 6 ? land[i] : 1; if (a < .12) a = 0; if (a > 0 && a < .98) for (let q = 0; q < 3; q++) d[j + q] = max(0, min(d[j + q], (d[j + q] - (1 - a) * 225) / a)); d[j + 3] = 255 * a; }
    // a tree that goes on above the photo ends softly
    const y0 = max(0, round(H - max(...p.bank.map(b => b[1])) * im.height * k)); for (let y = y0; y < min(H, y0 + 70); y++) for (let x = 0; x < w; x++) d[(y * w + x) * 4 + 3] *= step(8, 70, y - y0);
    g.putImageData(D, 0, 0); return c;
  }
  async function load() {
    if (!V?.parts?.length) return null; const L = await Promise.all(V.parts.map(p => picture(p.src))), all = V.parts.reduce((s, p) => s + p.to - p.from, 0), out = document.createElement('canvas'); out.width = W; out.height = H; const o = out.getContext('2d', { willReadFrequently: true }); let x = 0;
    V.parts.forEach((p, i) => {
      const w0 = round(W * (p.to - p.from) / all), w = min(W - x, i < L.length - 1 ? w0 + SOFT : W), c = cut(L[i], p, w); L[i].close?.();
      if (i) { const g = c.getContext('2d'), m = g.createLinearGradient(0, 0, SOFT, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, w, H); o.save(); o.globalCompositeOperation = 'destination-out'; const n = o.createLinearGradient(x, 0, x + SOFT, 0); n.addColorStop(0, 'rgba(0,0,0,0)'); n.addColorStop(1, '#000'); o.fillStyle = n; o.fillRect(x, 0, SOFT, H); o.globalCompositeOperation = 'lighter'; o.drawImage(c, x, 0); o.restore(); } else o.drawImage(c, x, 0); x += w0;
    });
    const D = o.getImageData(0, 0, W, H), sky = []; let high = 0; for (let i = 0; i < W; i++) { let y = 0; while (y < H - 1 && D.data[(y * W + i) * 4 + 3] < 90) y++; sky.push((H - y) * 16); high = max(high, H - y); }
    return { pixels: D, meta: { az: 103, span: 100, sky, peaks: [], at: 103 + 100 * (V.at ?? .5), high } };
  }
  return { load, credit: V?.credit || [] };
})();
