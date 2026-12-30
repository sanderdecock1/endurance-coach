"""python stamp.py <dir>: give every file address in a copy of the app a stamp of its content, so a phone or a Cloudflare server
can never mix an old file with new ones. Run on the copy that is published, never on web_next/public itself."""
import hashlib, pathlib, re, sys
out = pathlib.Path(sys.argv[1]).resolve(); assert out != pathlib.Path(__file__).resolve().parents[1] / 'public'
DATA = {'data.js', 'pmc.js', 'reports.js', 'leaderboard.js', 'season.js', 'routes-run.json', 'routes-bike.json', 'routes-starts.json'}  # made again at every deploy, after the stamping
def stamp(f, pat):
    p = out / f; s = p.read_text('utf-8'); done = 0
    def one(m):
        nonlocal done; t = out / m[2]
        if m[2] in DATA: return m[0]
        assert t.is_file(), f'{f} asks for {m[2]}, which is not there'
        done += 1; return f'{m[1]}{m[2]}?v={hashlib.md5(t.read_bytes()).hexdigest()[:8]}{m[3]}'
    s = re.sub(pat, one, s); assert done, f; p.write_text(s, 'utf-8', newline='\n')
stamp('sky-scene.js', r"(')(relief(?:-s)?(?:-[abc])?\.(?:webp|json))(')")
stamp('routes.js', r"(')(lib/maplibre-gl\.(?:js|css))(')")
stamp('moves.js', r"(')(moves(?:3d)?\.(?:js|json))(')")
for f in ('sky.css', 'app.css'): stamp(f, r'(url\(["\']?)(fonts/[\w-]+\.woff2)(["\']?\))')
for f in ('index.html', 'reports.html', 'leaderboard.html'): stamp(f, r'((?:src|href)=")([\w/-]+\.(?:js|css|webp|woff2))(")')
