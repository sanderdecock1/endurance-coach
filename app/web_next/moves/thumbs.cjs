// node thumbs.cjs <packed folder> <part> <parts> [ids,comma,separated]: a picture of every exercise for the catalogue, drawn by the player itself -> <packed>/v1/thumbs/<id>-<sex>.webp
// Transparent, so it fits the light and the dark page. Existing pictures are kept: delete one to draw it again. Run several parts side by side.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), D = require('../tools/cdp.js'), [out, part = '0', of = '1', only] = process.argv.slice(2), dir = path.join(path.resolve(out), 'v1/thumbs'), http = require('http');
const list = JSON.parse(fs.readFileSync(path.join(__dirname, '../public/moves.json'), 'utf8')).list; fs.mkdirSync(dir, { recursive: true });
const jobs = list.flatMap(e => ['male', 'female'].map(s => [e, s])).filter(([e], i) => only ? only.split(',').includes(e.i) : i % +of === +part).filter(([e, s]) => only || !fs.existsSync(path.join(dir, `${e.i}-${s}.webp`)));
const T = { js: 'text/javascript', jpg: 'image/jpeg' }, srv = http.createServer((q, r) => { const p = q.url.split('?')[0], f = p === '/moves3d.js' ? path.join(__dirname, '../public/moves3d.js') : p.startsWith('/v1/') ? path.join(path.resolve(out), p) : null; if (p === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!DOCTYPE html><body style="margin:0"><canvas id="c" style="width:240px;height:240px;display:block"></canvas><script src="moves3d.js"></script>'); } if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
srv.listen(0, '127.0.0.1', async () => {
  const b = await D.open(9700 + +part + (only ? 40 : 0)), p = await b.tab(); await p.size(240, 240, { dpr: 1.5 }); await p.cmd('Page.navigate', { url: `http://127.0.0.1:${srv.address().port}/` }); await p.until(() => !!window.Moves3D);
  await p.ev(() => { window.pl = new Moves3D.ExercisePlayer(document.getElementById('c'), { data: '/v1', calm: true, accent: '#e0287e' }); pl.pause(); });
  let n = 0; for (const [e, s] of jobs) { try {
    const u = await p.ev(async (id, sex, w) => { await pl.load(id, sex, w); pl.pause(); // the clearest moment: where the movement is furthest from its start
      const d = pl.loaded.skin.depth, a = d[0]; let k = 0, m = 0; for (let i = 0; i < d.length; i++) if (Math.abs(d[i] - a) > m + 1e-4) { m = Math.abs(d[i] - a); k = i; } pl.seek(Math.round(k * .82)); pl.renderer.render(pl.scene, pl.camera); return pl.canvas.toDataURL('image/webp', .86); }, e.i, s, e.m.map(m => m[1]));
    fs.writeFileSync(path.join(dir, `${e.i}-${s}.webp`), Buffer.from(u.split(',')[1], 'base64')); n++; } catch (x) { console.log('PROBLEM', e.i, s, x.message.split('\n')[0]); } }
  console.log(`part ${part}: ${n} of ${jobs.length} pictures`, p.errs.slice(0, 3).join(' | ')); await b.close(); srv.close(); process.exit(0);
});
