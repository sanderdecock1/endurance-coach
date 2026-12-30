"""The live demo on GitHub Pages: a start page, a triathlete and a runner. No server, everything runs in the browser (demo/live/demo.js).
python demo/build_live.py <folder>            build it, then look at it with: python -m http.server 8790 --bind 127.0.0.1 -d <folder>
python demo/build_live.py <folder> --push     build it and put it on the branch gh-pages
MOVES=<folder with the 3D exercises, see app/web_next/moves> adds a small part of them."""
import gzip, json, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path
DAY = "2027-05-12"; os.environ["DEMO_TODAY"] = DAY; os.environ["MOVES_HOST"] = "../moves-data"
import make_demo
REPO, LIVE = make_demo.REPO, Path(__file__).resolve().parent / "live"; MOVES = os.environ.get("MOVES")
SHOW = """bodyweight-squat barbell-squat front-squat dumbbell-goblet-squat walking-lunge bodyweight-reverse-lunge bulgarian-split-squat bodyweight-step-up barbell-deadlift barbell-romanian-deadlift single-leg-dumbbell-romanian-deadlift
glute-bridge single-leg-glute-bridge dumbbell-single-leg-calf-raise standing-calf-raise-machine seated-calf-raise single-leg-standing-calf-raise push-up pike-push-up barbell-bent-over-row elbow-side-plank""".split()

def swap(p, *pairs):
    t = p.read_text(encoding="utf-8")
    for a, b in pairs:
        if t.count(a) != 1: raise SystemExit(f"{p.name}: '{a[:60]}' is there {t.count(a)} times, expected once")
        t = t.replace(a, b)
    p.write_text(t, encoding="utf-8", newline="\n")

def moves(out, ids):   # only the 3D files these exercises need; the whole set is 166 MB
    V = Path(MOVES) / "v1"; to = out / "moves-data/v1"; need = {f"skins/{s}.jpg" for s in ("male", "female")}; have = {p.name for p in (V / "equipment").glob("*.gz")} | {p.name for p in (V / "rigs").glob("*.gz")}
    for i in ids:
        for s in ("male", "female"):
            need |= {f"clips/{i}-{s}.gz", f"thumbs/{i}-{s}.webp"}; b = gzip.open(V / f"clips/{i}-{s}.gz").read(); head = b[8:int.from_bytes(b[4:8], "little")].decode()
            names = {x + ".gz" for x in re.findall(r'"([^"]+)"', head)} & have; need |= {("rigs/" if (V / "rigs" / n).exists() else "equipment/") + n for n in names}
    for n in need: (to / n).parent.mkdir(parents=True, exist_ok=True); shutil.copy2(V / n, to / n)
    for n in ("LICENSE.txt", "gym3d-LICENSE.txt"): shutil.copy2(Path(MOVES) / n, out / "moves-data" / n)

def build(out):
    out = Path(out).resolve()
    if out.exists() and any(out.iterdir()) and not (out / ".nojekyll").exists(): raise SystemExit(f"{out} holds something else")
    shutil.rmtree(out, ignore_errors=True); out.mkdir(parents=True); (out / ".nojekyll").touch(); used = set()
    for sport in ("triathlon", "running"):
        with tempfile.TemporaryDirectory(prefix="ec_live_") as tmp:
            d = make_demo.make(Path(tmp) / "t", runner=sport == "running"); to = out / sport; shutil.copytree(d / "site", to); (to / "_headers").unlink(missing_ok=True); (to / "demo").mkdir()
            for f in ("state", "health", "acts"): (to / f"demo/{f}.json").write_text(json.dumps(json.loads((d / f"snapshot/{f}.json").read_text(encoding="utf-8")), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
            (to / "demo/chat.json").write_text(json.dumps(make_demo.talk(d, sport == "running"), ensure_ascii=False), encoding="utf-8")
            for f in (d / "routes").glob("*.json"): shutil.copy2(f, to / f.name)
            used |= set(re.findall(r'"([a-z0-9-]+)"', " ".join(re.findall(r'"moves": ?\[([^\]]*)\]', (to / "data.js").read_text(encoding="utf-8")))))
        shutil.copy2(LIVE / "demo.js", to / "demo.js"); tag = f'<script src="demo.js" data-sport="{sport}" data-day="{DAY}"></script>'
        for f in ("index.html", "reports.html", "leaderboard.html"): swap(to / f, ('<head><meta charset="utf-8">', '<head><meta charset="utf-8">' + tag))
        swap(to / "index.html", ("<title>Coach</title>", f"<title>Endurance Coach demo, {sport}</title>"), ('<script src="data.js"></script>', '<script src="data.js"></script><script>DEMO.plan()</script>'))
    if MOVES:
        ids = sorted(used | set(SHOW)); moves(out, ids)
        for sport in ("triathlon", "running"):
            p = out / sport / "moves.json"; j = json.loads(p.read_text(encoding="utf-8")); j["list"] = [e for e in j["list"] if e["i"] in ids]; g = {e["g"] for e in j["list"]}; j["groups"] = [x for x in j["groups"] if x[0] in g]
            p.write_text(json.dumps(j, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"); swap(out / sport / "views.js", ("How to do them, 680 in all", f"{len(j['list'])} of the 680 in this demo"))
    shutil.copy2(LIVE / "index.html", out / "index.html"); shutil.copy2(REPO / "NOTICE.md", out / "NOTICE.txt")
    shutil.copy2(REPO / "docs/wall.webp", out / "triathlon.webp"); shutil.copy2(REPO / "docs/wall-runner.webp", out / "running.webp"); return out

def push(out):   # always one commit, so a clone of the repo stays small
    git = lambda *a, cwd=out: subprocess.run(["git", *a], cwd=cwd, check=True, capture_output=True, text=True).stdout.strip()
    url, who, mail = git("remote", "get-url", "origin", cwd=REPO), git("config", "user.name", cwd=REPO), git("config", "user.email", cwd=REPO)
    git("init", "-q", "-b", "gh-pages"); git("add", "-A"); git("-c", f"user.name={who}", "-c", f"user.email={mail}", "commit", "-q", "-m", "Live demo, made by demo/build_live.py"); git("push", "-q", "--force", url, "gh-pages:gh-pages"); shutil.rmtree(out / ".git", ignore_errors=True)

if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if x[:2] != "--"]
    if not a: raise SystemExit(__doc__)
    o = build(a[0]); print(o, f"{sum(p.stat().st_size for p in o.rglob('*') if p.is_file()) / 1e6:.0f} MB")
    if "--push" in sys.argv: push(o); print("pushed to gh-pages")
