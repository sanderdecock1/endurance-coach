// node pack.mjs <data folder of talktofit-3d-exercises> <output folder> [public folder]
// Makes the files the app loads: <out>/v1/{clips,rigs,equipment}/<name>.gz (each one a gzipped TTF1 container), skins, licences and _headers,
// and <public>/moves.json, the list for the catalogue. Everything is checked on the way: a damaged or missing file stops the run.
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { createHash } from 'node:crypto'
import { promisify } from 'node:util'
const [src, out, pub] = process.argv.slice(2), V = path.join(out, 'v1'), gzip = promisify(zlib.gzip), NAME = /^[A-Za-z0-9][A-Za-z0-9-]*$/
const all = JSON.parse(fs.readFileSync(path.join(src, 'catalog.json'), 'utf8')), bad = [], need = { rigs: new Set(), equipment: new Set() }, hash = {}
for (const d of ['clips', 'rigs', 'equipment', 'skins']) fs.mkdirSync(path.join(V, d), { recursive: true })
const box = (json, bin) => { let n = 8 + json.length; n += (16 - n % 16) % 16; const b = Buffer.alloc(n + bin.length, 32); b.write('TTF1', 0); b.writeUInt32LE(n, 4); json.copy(b, 8); bin.copy(b, n); return b }
const many = async (L, n, f) => { const q = L.slice(); await Promise.all([...Array(n)].map(async () => { while (q.length) await f(q.shift()) })) }
const save = async (f, b) => fs.promises.writeFile(path.join(V, f + '.gz'), await gzip(b, { level: 9 }))
let clips = 0
await many(all.flatMap(e => ['male', 'female'].map(s => [e, s])), 8, async ([e, s]) => {
  const n = `${e.id}-${s}`; try {
    if (!NAME.test(e.id)) throw Error('strange name')
    const b = await fs.promises.readFile(path.join(src, 'clips', n + '.bin')), p = b.readUInt32LE(4), h = JSON.parse(b.subarray(8, p).toString()); if (b.toString('latin1', 0, 4) !== 'TTF1') throw Error('not a clip')
    for (const [k, [o, l]] of Object.entries(h.layout)) if (p + o + l > b.length) throw Error('too short: ' + k)
    const eq = [h.prop, h.stationary, ...(h.pieces || []).map(x => x[0]), ...(h.rigid || [])].filter(Boolean); for (const x of [h.rig, ...eq]) if (!NAME.test(x)) throw Error('strange part ' + x)
    if (h.counts.length - 1 !== e.muscles.length) throw Error('muscles do not match'); for (const m of e.mistakes) if (!h.guides?.[m.id]) throw Error('no view for ' + m.id)
    need.rigs.add(h.rig); eq.forEach(x => need.equipment.add(x)); (hash[h.rig] ||= new Set()).add(h.rigHash); await save('clips/' + n, b); clips++
  } catch (x) { bad.push(n + ': ' + x.message) }
})
for (const d of ['rigs', 'equipment']) await many([...need[d]], 8, async n => { try { const b = await fs.promises.readFile(path.join(src, d, n + '.bin')), j = await fs.promises.readFile(path.join(src, d, n + '.json')); JSON.parse(j); if (d === 'rigs' && [...hash[n]].join() !== createHash('sha256').update(b).digest('hex')) throw Error('body does not match its clips'); await save(`${d}/${n}`, box(j, b)) } catch (x) { bad.push(`${d}/${n}: ${x.message}`) } })
for (const s of ['male', 'female']) fs.copyFileSync(path.join(src, 'skins', s + '.jpg'), path.join(V, 'skins', s + '.jpg'))
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')); for (const f of ['LICENSE', 'gym3d-LICENSE.txt']) fs.copyFileSync(path.join(here, 'player', f), path.join(out, f === 'LICENSE' ? 'LICENSE.txt' : f))
fs.writeFileSync(path.join(out, '_headers'), '/*\n  Access-Control-Allow-Origin: *\n  X-Robots-Tag: noindex\n/v1/*\n  Cache-Control: public, max-age=31536000, immutable\n')
fs.writeFileSync(path.join(out, 'index.html'), '<!DOCTYPE html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Exercise files</title><p>Files for the 3D exercises in a private training app. Made by <a href="https://github.com/cihataykas/talktofit-3d-exercises">TalktoFit 3D Exercises</a> (<a href="LICENSE.txt">MIT licence</a>), gym machines by <a href="https://github.com/devteamdrew/gym3d">gym3d</a> (<a href="gym3d-LICENSE.txt">MIT licence</a>).</p>\n')
fs.writeFileSync(path.join(out, '404.html'), '<!DOCTYPE html><meta charset="utf-8"><title>Not found</title><p>Not found.</p>\n') // without this page Cloudflare answers a missing file with index.html
console.log(`${clips} clips, ${need.rigs.size} bodies, ${need.equipment.size} pieces of equipment`); if (bad.length) { console.log(bad.length + ' PROBLEMS\n' + bad.slice(0, 20).join('\n')); process.exitCode = 1 }
if (pub) (await import('./list.mjs')).write(all, path.join(pub, 'moves.json'))
