"""Route library: one-lap loops from the front door, for every run and ride distance. The site picks from it (web_next/public/routes.js).
  make_routes.py [run|bike] [--from=<id of starts.json>] [--quick]     needs <root>/routes/{home.json, tracks.json, places.json, light.json, brouter/}; starts.json = other starting points for runs
Everything is worked out on this PC: BRouter (open source) with OpenStreetMap roads. Roads that were run or ridden before count as familiar.
Per route: len, climb, steepest 100 m, share of busy roads / car-free / unpaved / cobbles / familiar / cycle network, traffic lights, villages."""
import hashlib, json, math, os, socket, subprocess, sys, time, urllib.request
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
ROOT = Path(os.environ.get("COACH_ROOT") or Path.home() / ".training") / "routes"; BR = ROOT / "brouter"; PORT = 17777; WORK = max(2, min(10, (os.cpu_count() or 4) - 4))
H = json.loads((ROOT / "home.json").read_text(encoding="utf-8")); HOME = (H["lat"], H["lon"]); STARTS = json.loads((ROOT / "starts.json").read_text(encoding="utf-8")) if (ROOT / "starts.json").exists() else []
FROM = next((a[7:] for a in sys.argv if a.startswith("--from=")), os.environ.get("ROUTE_FROM", "")); START = next((s for s in STARTS if s["id"] == FROM), None); assert START or not FROM, "unknown start"; os.environ["ROUTE_FROM"] = FROM   # the worker processes read it too
H0 = (START["lat"], START["lon"]) if START else HOME; KX = 111320 * math.cos(math.radians(H0[0])); KY = 111200; STEP = 15
xy = lambda la, lo: ((lo - H0[1]) * KX, (la - H0[0]) * KY); ll = lambda x, y: (H0[0] + y / KY, H0[1] + x / KX)
SPORT = {"run": {"profiles": ("hiking-mountain", "trekking"), "km": [3, *range(4, 23), 24, 26, 28, 30, 32], "vias": 3, "twice": .13},
         "bike": {"profiles": ("fastbike-verylowtraffic", "fastbike-lowtraffic"), "km": [*range(20, 105, 5), 110, 120, 130, 140, 150, 160, 180], "vias": 4, "twice": .07}}

def server():
    try: socket.create_connection(("127.0.0.1", PORT), 1).close(); return None
    except OSError: pass
    p = subprocess.Popen([str(BR / "jre/bin/java"), "-Xmx2500M", "-cp", "brouter.jar", "btools.server.RouteServer", "segments4", "profiles2", "custom", str(PORT), str(WORK), "127.0.0.1"], cwd=BR, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, creationflags=0x08004000 if os.name == "nt" else 0)
    for _ in range(60):
        try: socket.create_connection(("127.0.0.1", PORT), 1).close(); return p
        except OSError: time.sleep(.2)
    raise SystemExit("the route maker does not start")

def ask(profile, pts):
    q = "|".join(f"{b:.6f},{a:.6f}" for a, b in pts)
    try: return json.load(urllib.request.urlopen(f"http://127.0.0.1:{PORT}/brouter?lonlats={q}&profile={profile}&alternativeidx=0&format=geojson", timeout=60))["features"][0]
    except Exception: return None

def walk(f):
    """the route as a point every 15 m: x, y, height, road (tags); and the traffic lights on it"""
    g = f["geometry"]["coordinates"]; ms = f["properties"]["messages"][1:]; tag = [None] * len(g); k = i0 = lights = 0
    for i, c in enumerate(g):
        while k < len(ms) and abs(int(ms[k][0]) - round(c[0] * 1e6)) <= 1 and abs(int(ms[k][1]) - round(c[1] * 1e6)) <= 1:
            for j in range(i0, i + 1): tag[j] = tag[j] or ms[k][9]
            lights += "traffic_signals" in ms[k][10]; i0 = i + 1; k += 1
    P, last = [], None; rest = 0.0; tag = [t or "" for t in tag]
    for i in range(len(g) - 1):
        (a, b), (c, d) = xy(g[i][1], g[i][0]), xy(g[i + 1][1], g[i + 1][0]); za = g[i][2] if len(g[i]) > 2 else 0; zb = g[i + 1][2] if len(g[i + 1]) > 2 else za; L = math.hypot(c - a, d - b); s = rest
        while s < L: t = s / L; P.append((a + (c - a) * t, b + (d - b) * t, za + (zb - za) * t, tag[i + 1])); s += STEP
        rest = s - L
    return P, lights

def trim(P):
    """cut the spurs: down a road, turn, and the same road back"""
    for _ in range(12):
        G = defaultdict(list); cut = None; n = len(P)
        for i, p in enumerate(P): G[int(p[0] // 20), int(p[1] // 20)].append(i)
        for i, p in enumerate(P):
            if not 2 < i < n - 5: continue
            for j in [j for a in (-1, 0, 1) for b in (-1, 0, 1) for j in G.get((int(p[0] // 20) + a, int(p[1] // 20) + b), ())]:
                if 5 < j - i < min(n * .22, 180) and math.hypot(P[j][0] - p[0], P[j][1] - p[1]) < 14:
                    h = (j - i) // 2
                    if sum(math.hypot(P[i + q][0] - P[j - q][0], P[i + q][1] - P[j - q][1]) < 18 for q in range(h)) > h * .8 and (not cut or j - i > cut[1] - cut[0]): cut = (i, j)
            if cut: break
        if not cut: return P
        P = P[:cut[0] + 1] + P[cut[1] + 1:]
    return P

CARFREE = {"path", "track", "footway", "cycleway", "pedestrian", "bridleway", "steps"}; SOFT = {"dirt", "ground", "grass", "mud", "unpaved", "sand", "earth", "gravel", "fine_gravel", "compacted", "pebblestone", "woodchips"}; STONES = {"cobblestone", "sett", "unhewn_cobblestone", "cobblestone:flattened"}
def road(t):
    d = dict(x.split("=", 1) for x in t.split() if "=" in x); h, s = d.get("highway", ""), d.get("surface", ""); own = any(k.startswith("cycleway") and v in ("track", "opposite_track") for k, v in d.items()) or d.get("bicycle") == "use_sidepath"
    big = h in ("trunk", "primary", "secondary", "primary_link", "secondary_link"); tr = int(d.get("estimated_traffic_class", 0) or 0)
    shut = d.get("access") in ("no", "private") and not any(d.get(k) in ("yes", "designated", "permissive") for k in ("foot", "bicycle"))
    return {"busy": 0 if own and not big else .6 if own else 1 if big else .5 if h.startswith("tertiary") or tr >= 4 else 0, "free": h in CARFREE, "soft": s in SOFT or (not s and h in ("track", "path") and d.get("tracktype", "") not in ("grade1",)), "mud": s in ("mud", "grass", "sand") or d.get("tracktype") in ("grade4", "grade5"), "stones": s in STONES, "net": any(k.startswith("route_bicycle_") for k in d), "shut": shut, "steps": h == "steps"}

class Known:
    """the roads that were run or ridden before"""
    def __init__(s, sport):
        s.c = Counter(); s.loops = []
        for a in json.loads((ROOT / "tracks.json").read_text(encoding="utf-8")):
            q = [xy(*p) for p in a["pts"]]; w = 1 if a["s"] == sport else .5; seen = set()
            for (a1, b1), (a2, b2) in zip(q, q[1:]):
                L = math.hypot(a2 - a1, b2 - b1)
                if L < 400:
                    for i in range(int(L // 10) + 1): t = i * 10 / max(L, 1); seen.add((round((a1 + (a2 - a1) * t) / 25), round((b1 + (b2 - b1) * t) / 25)))
            for k in seen: s.c[k] += w
            if a["s"] == sport and math.hypot(*q[0]) < 400 and math.hypot(*q[-1]) < 400: s.loops.append((a, q, seen))
        s.near = set((a + i, b + j) for a, b in s.c for i in (-1, 0, 1) for j in (-1, 0, 1)); s.hot = [(a * 25, b * 25) for (a, b), n in s.c.items() if n >= 2] or [(a * 25, b * 25) for a, b in s.c]
    def share(s, P): return sum((round(p[0] / 25), round(p[1] / 25)) in s.near for p in P) / len(P)

PLACES = [(*xy(p["lat"], p["lon"]), p["name"], p["w"]) for p in json.loads((ROOT / "places.json").read_text(encoding="utf-8"))]
def via(P):
    """the villages on the way, in the order you pass them; the first and the last kilometre say nothing"""
    n = len(P); out = []; X = [p[0] for p in P]; Y = [p[1] for p in P]; a, b, c, d = min(X) - 1500, max(X) + 1500, min(Y) - 1500, max(Y) + 1500
    for x, y, name, w in PLACES:
        if not (a < x < b and c < y < d): continue
        r = 900 * w
        if math.hypot(x, y) < 1100: continue
        i, d = min(((i, math.hypot(P[i][0] - x, P[i][1] - y)) for i in range(0, n, 6)), key=lambda q: q[1])
        if d < r and n * .05 < i < n * .95: out.append((i, name, w * 1000 - d + math.hypot(x, y) * .25))
    best = sorted(out, key=lambda q: -q[2])[:3]; return [q[1] for q in sorted(best)]

class Light:
    """where a headlamp is needed: roads marked unlit, and paths and roads outside the villages without a known street light"""
    def __init__(s):
        d = json.loads((ROOT / "light.json").read_text(encoding="utf-8")); s.c = {k: set() for k in ("lit", "unlit", "built")}
        for p in d["lamps"]: x, y = xy(*p); s.c["lit"] |= {(int(x // 20) + i, int(y // 20) + j) for i in range(-2, 3) for j in range(-2, 3) if i * i + j * j < 6}   # a lamp shines some 40 m along the road
        for k in ("lit", "unlit"):
            for w in d[k]:
                for (a, b), (c, e) in zip([xy(*p) for p in w], [xy(*p) for p in w][1:]):
                    n = int(math.hypot(c - a, e - b) // 8) + 1; s.c[k] |= {(int((a + (c - a) * t / n) // 20), int((b + (e - b) * t / n) // 20)) for t in range(n + 1)}
        for w in d["built"]:   # fill the built-up areas, cells of 20 m
            Q = [(x / 20, y / 20) for x, y in (xy(*p) for p in w)]; 
            for row in range(int(min(q[1] for q in Q)) - 1, int(max(q[1] for q in Q)) + 2):
                X = sorted(a + (row + .5 - b) * (c - a) / (e - b) for (a, b), (c, e) in zip(Q, Q[1:]) if (b <= row + .5) != (e <= row + .5))
                for lo, hi in zip(X[::2], X[1::2]): s.c["built"] |= {(i, row) for i in range(math.floor(lo), math.floor(hi) + 1)}
    def dark(s, p):
        k = (int(p[0] // 20), int(p[1] // 20)); h = dict(x.split("=", 1) for x in p[3].split() if "=" in x).get("highway", "")
        if k in s.c["unlit"]: return True
        if k in s.c["lit"]: return False
        near = any((k[0] + i, k[1] + j) in s.c["built"] for i in (-1, 0, 1) for j in (-1, 0, 1))
        return h in ("track", "path", "bridleway") or not near
    def parts(s, P):
        """[from, to] in metres; lit gaps under 120 m count as dark, dark bits under 60 m are left out"""
        D = [s.dark(p) for p in P]; out = []; i = 0
        while i < len(D):
            j = i
            while j < len(D) and D[j] == D[i]: j += 1
            if D[i]: 
                if out and (i - out[-1][1]) * STEP < 120: out[-1][1] = j
                else: out.append([i, j])
            i = j
        return [[a * STEP, min(b, len(P) - 1) * STEP] for a, b in out if (b - a) * STEP >= 60]

def judge(P, lights, S, K):
    n = len(P); L = n * STEP; z = [p[2] for p in P]; z = [sum(z[max(0, i - 3):i + 4]) / len(z[max(0, i - 3):i + 4]) for i in range(n)]; up = 0; low = high = z[0]
    for v in z:   # climbs of 2 m and more
        if v > high: high = v
        elif high - v > 2: up += max(0, high - low); low = high = v
        if v < low and high == low: low = high = v
        if v < low: low = v
    up += max(0, high - low); steep = max(((z[i + 7] - z[i]) / (7 * STEP) for i in range(n - 7)), default=0)
    seen, tw = {}, 0
    for i, p in enumerate(P):
        k = (int(p[0] // 22), int(p[1] // 22)); near = [seen[q] for q in ((k[0] + a, k[1] + b) for a in (-1, 0, 1) for b in (-1, 0, 1)) if q in seen]
        if near and i - min(near) > 14: tw += 1
        seen.setdefault(k, i)
    area = abs(sum(P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1] for i in range(n))) / 2; R = [road(t) for t in (p[3] for p in P)]; av = lambda k: sum(r[k] for r in R) / n
    return {"km": L / 1000, "up": up, "steep": steep, "twice": tw / n, "round": area * 4 * math.pi / (L * L), "lights": lights, "fam": K.share(P), **{k: av(k) for k in ("busy", "free", "soft", "mud", "stones", "net", "shut", "steps")}, "z": z}

def fine(m, sport, S): return m["twice"] <= S["twice"] and m["round"] > .13 and m["shut"] < .004 and (m["busy"] < .30 and m["mud"] < .22 and m["steps"] < .01 if sport == "run" else m["busy"] < .42 and m["soft"] < .012 and m["stones"] < .025 and m["steps"] == 0)
def quality(m, sport): return 1 - 1.1 * m["busy"] - 1.5 * m["twice"] + .25 * min(m["round"], .7) + (.30 * m["free"] - .5 * m["mud"] - .25 * m["stones"] if sport == "run" else .15 * m["net"] - 4 * m["stones"] - 6 * m["soft"]) - (.02 if sport == "run" else .09) * m["lights"] / max(1, m["km"] / 5)

W = {}
def ready(sport): W.update(sport=sport, S=SPORT[sport], K=Known(sport))
def one(job):
    """a loop in one direction: a ring of points, made larger or smaller until the distance is right"""
    km, deg, prof, hot, turn = job; sport, S, K = W["sport"], W["S"], W["K"]; r = km * 1000 / (7.4 if sport == "run" else 7.6); best = None; short = sport == "run" and km < 7; slack = .12 if short else .055   # few roads fit a short loop
    for go in range(3):
        a = math.radians(deg); cx, cy = math.sin(a) * r, math.cos(a) * r; V = []
        for q in range(1, S["vias"] + 1):
            b = a + math.pi + turn * 2 * math.pi * q / (S["vias"] + 1); x, y = cx + math.sin(b) * r, cy + math.cos(b) * r
            if hot:   # take the nearest road that was used before
                c = min(K.hot, key=lambda h: (h[0] - x) ** 2 + (h[1] - y) ** 2)
                if math.hypot(c[0] - x, c[1] - y) < r * .55: x, y = c
            V.append(ll(x, y))
        f = ask(prof, [H0, *V, H0])
        if not f: r *= .93; continue
        P, li = walk(f); P = trim(P)
        if len(P) < 60: break
        m = judge(P, li, S, K); off = m["km"] / km
        if abs(off - 1) < slack and fine(m, sport, S) and (not best or quality(m, sport) > quality(best[1], sport)): best = (P, m)
        if abs(off - 1) < .035: break
        r /= max(.6, min(1.6, off))
    return (km, *best, None) if best else None
def loops(sport, S, quick):
    jobs = [(km, d + (km * 7) % 24, S["profiles"][(i + km) % 2], h, 1 if (i + km) % 4 < 2 else -1) for km in S["km"] for i, d in enumerate(range(0, 360, 45 if quick else 24)) for h in (False, True)]
    if sport == "run" and not quick: jobs += [(km, d, S["profiles"][(d // 8) % 2], False, t) for km in range(3, 7) for d in range(4, 360, 8) for t in (1, -1)]
    with ProcessPoolExecutor(WORK, initializer=ready, initargs=(sport,)) as ex: return [x for x in ex.map(one, jobs, chunksize=3) if x], len(jobs)

def mine(sport, S, K):
    """loops that really were done from this door, laid on the map again; the same loop on another day counts as one more time"""
    out = []
    for a, q, cells in K.loops:
        km = a["distance"] / 1000; n = min(40, max(8, int(km * (2.2 if sport == "run" else .7)))); cum = [0]
        for p, r in zip(q, q[1:]): cum.append(cum[-1] + math.hypot(r[0] - p[0], r[1] - p[1]))
        V = [ll(*q[min(range(len(q)), key=lambda i: abs(cum[i] - cum[-1] * k / n))]) for k in range(1, n)]; f = ask(S["profiles"][0], [H0, *V, H0])
        if not f: continue
        P, li = walk(f); T = trim(P); P = T if len(T) > len(P) * .88 else P; m = judge(P, li, S, K); on = sum(any((round(p[0] / 25) + i, round(p[1] / 25) + j) in cells for i in (-1, 0, 1) for j in (-1, 0, 1)) for p in P) / len(P)
        if abs(m["km"] / km - 1) > .12 or on < .8 or m["twice"] > .16 or m["round"] < .12: continue   # there and back is not a loop
        cl = {(int(p[0] // 60), int(p[1] // 60)) for p in P}; twin = next((o for o in out if len(cl & o[4]) / len(cl | o[4]) > .7), None); day = a["startTimeLocal"][:10]
        if twin: twin[3]["n"] += 1; twin[3]["last"] = max(twin[3]["last"], day)
        else: out.append((min(S["km"], key=lambda k: abs(k - m["km"])), P, m, {"n": 1, "last": day}, cl))
    return [o[:4] for o in out]

def enc(P, slack=3):
    """Google polyline, 5 decimals, after leaving out points that a straight line can do without (slack in metres)"""
    def dp(a, b, keep):
        st = [(a, b)]
        while st:
            a, b = st.pop(); ax, ay = P[a][:2]; bx, by = P[b][:2]; L = math.hypot(bx - ax, by - ay) or 1; w, k = 0, 0
            for i in range(a + 1, b):
                d = abs((bx - ax) * (ay - P[i][1]) - (ax - P[i][0]) * (by - ay)) / L if L > 1 else math.hypot(P[i][0] - ax, P[i][1] - ay)
                if d > w: w, k = d, i
            if w > slack: keep.add(k); st += [(a, k), (k, b)]
    keep = {0, len(P) - 1, len(P) // 2}; dp(0, len(P) // 2, keep); dp(len(P) // 2, len(P) - 1, keep); s = ""; pa = po = 0
    for i in sorted(keep):
        la, lo = ll(*P[i][:2]); la, lo = round(la * 1e5), round(lo * 1e5)
        for v in (la - pa, lo - po):
            v = ~(v << 1) if v < 0 else v << 1
            while v >= 32: s += chr((32 | v & 31) + 63); v >>= 5
            s += chr(v + 63)
        pa, po = la, lo
    return s

def choose(C, sport, per=9):
    """per distance the best ones that really differ from each other, with room for the flattest, the most familiar and the newest"""
    by = defaultdict(list); out = []
    for c in C: by[c[0]].append(c)
    for km, L in sorted(by.items()):
        L = [(c, {(int(p[0] // 60), int(p[1] // 60)) for p in c[1]}) for c in L]; got = []
        def take(key, n, ok=lambda c: True):
            for c, s in sorted((q for q in L if ok(q[0])), key=lambda q: -key(q[0])):
                if n <= 0 or len(got) >= per: return
                if all(len(s & t) / min(len(s), len(t)) < .62 for _, t in got): got.append((c, s)); n -= 1
        q = lambda c: quality(c[2], sport)
        take(lambda c: c[3]["n"], 3, lambda c: c[3]); take(lambda c: q(c) - c[2]["up"] / c[2]["km"] * .08, 2); take(lambda c: q(c) + c[2]["fam"] * .8, 2); take(lambda c: q(c) - c[2]["fam"] * .8, 2); take(lambda c: q(c) + c[2]["up"] / c[2]["km"] * .05, 1); take(q, per)
        out += [c for c, _ in got]
    return out

def starts():
    """the list for the site: every starting point, and the ride there and back"""
    out = [{"id": "home", "name": "home", "at": HOME}]
    for s in STARTS:
        p = (s["lat"], s["lon"]); a, b = ask("trekking", [HOME, p]), ask("trekking", [p, HOME]); g = lambda f, k: int(f["properties"][k])
        out.append({"id": s["id"], "name": s["name"], "at": p, "km": round(g(a, "track-length") / 1000, 1), "up": g(a, "filtered ascend"), "back": g(b, "filtered ascend")})
    (ROOT / "routes-starts.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"); print("starts:", [(s["id"], s.get("km"), s.get("up"), s.get("back")) for s in out])

def main():
    quick = "--quick" in sys.argv; which = ["run"] if START else [s for s in SPORT if s in sys.argv] or list(SPORT); sv = server()
    try:
        if STARTS and not START: starts()
        for sport in which:
            t = time.time(); S = SPORT[sport]; K = Known(sport); LT = Light() if sport == "run" else None; own = mine(sport, S, K); C, asked = loops(sport, S, quick); R = choose(C + own, sport); rows = []
            for km, P, m, me in R:
                n = len(P); z = m["z"]; p = enc(P, 3 if sport == "run" else 6)
                rows.append({**({"from": START["id"]} if START else {}), "id": sport[0] + hashlib.sha1(p.encode()).hexdigest()[:6], "s": sport, "km": round(m["km"], 1), "up": round(m["up"]), "st": round(m["steep"] * 100), "tw": round(m["twice"] * 100), "busy": round(m["busy"] * 100), "free": round(m["free"] * 100), "soft": round(m["soft"] * 100), "mud": round(m["mud"] * 100), "cob": round(m["stones"] * 100), "net": round(m["net"] * 100), "li": m["lights"], "fam": round(m["fam"] * 100), "q": round(quality(m, sport), 3), "via": via(P), **({"me": me} if me else {}), **({"dk": LT.parts(P)} if LT else {}), "p": p, "z": [round(z[min(n - 1, round(i * (n - 1) / 79))]) for i in range(80)]})
            f = ROOT / (f"routes-{sport}-{START['id']}.json" if START else f"routes-{sport}.json"); f.write_text(json.dumps({"home": list(H0), "routes": rows}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
            print(f"{sport}: {asked} asked, {len(C)} good, {len(own)} done before, {len(rows)} kept, {time.time() - t:.0f} s, {f.stat().st_size // 1024} kB", flush=True)
    finally:
        if sv: sv.kill()
if __name__ == "__main__": sys.stdout.reconfigure(encoding="utf-8"); main()
