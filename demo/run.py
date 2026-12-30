"""See the dashboard with an invented athlete:  python demo/run.py   then open http://localhost:8791 (PIN 2468). Needs Python and Node. Stop with Ctrl+C."""
import json, os, shutil, subprocess, sys, time, urllib.request
from pathlib import Path
import make_demo
port = sys.argv[1] if len(sys.argv) > 1 else "8791"; node = shutil.which("node")
if not node: raise SystemExit("Node.js 18 or newer is needed: https://nodejs.org/")
out = make_demo.make(Path(__file__).resolve().parent / ".data")   # a new athlete without history: make_demo.py --fresh
srv = subprocess.Popen([node, str(make_demo.APP / "web_next/tools/serve_test.js"), str(out / "snapshot"), port, str(out / "site")], env={**os.environ, "ROUTES": str(out / "routes")})
def chat():   # a short talk with the coach about the next real session, so the chat isn't empty
    now = str(make_demo.today()); days = json.loads((out / "plans/sessions.json").read_text(encoding="utf-8"))["days"]; mon = str(make_demo.today() - make_demo.D(make_demo.today().weekday())); sun = str(make_demo.date.fromisoformat(mon) + make_demo.D(6))
    day, old = next((d["date"], s) for d in days if d["date"] >= now for s in d["sessions"] if s["sport"] in ("bike", "run")); new = make_demo.easy_ride(50, "Bike — easy indoor ride"); total = sum(s["duration_min"] for d in days if mon <= d["date"] <= sun for s in d["sessions"])
    msgs = [{"role": "me", "text": "My legs feel heavy today. Can we make it easier?", "state": "done"}, {"role": "coach", "state": "done", "text": "Yes. Do **50 easy minutes on the bike** at 143–158 W instead. Your HRV and resting heart rate are normal, so this is normal tiredness from training. An easy day costs you nothing, and you'll be fresh for the weekend.",
            "card": {"summary": "An easy ride instead", "minutes": [total, total - old["duration_min"] + 50], "items": [{"op": "replace", "date": day, "before": old, "after": new}]}, "pstate": "open"}]
    urllib.request.urlopen(urllib.request.Request(f"http://127.0.0.1:{port}/__chat", data=json.dumps({"add": msgs}).encode(), method="POST"), timeout=5).read()
for _ in range(50):
    try: chat(); break
    except OSError: time.sleep(.1)
print(f"Demo: http://localhost:{port}   (sign in with PIN 2468 to see notes, reports and the chat; Ctrl+C stops it)", flush=True)
try: srv.wait()
except KeyboardInterrupt: srv.terminate()
