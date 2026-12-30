"""See the dashboard with an invented athlete:  python demo/run.py   then open http://localhost:8791 (PIN 2468). Needs Python and Node. Stop with Ctrl+C."""
import json, shutil, subprocess, sys, time, urllib.request
from pathlib import Path
import make_demo
port = sys.argv[1] if len(sys.argv) > 1 else "8791"; node = shutil.which("node")
if not node: raise SystemExit("Node.js 18 or newer is needed: https://nodejs.org/")
out = make_demo.make(Path(__file__).resolve().parent / ".data")   # a new athlete without history: make_demo.py --fresh
srv = subprocess.Popen([node, str(make_demo.APP / "web_next/tools/serve_test.js"), str(out / "snapshot"), port, str(out / "site")])
def chat():   # a short talk with the coach, so the chat isn't empty
    tomorrow = make_demo.today() + make_demo.D(1); s = make_demo.easy_ride(50, "Bike — easy indoor ride"); r = make_demo.easy_run(45)
    msgs = [{"role": "me", "text": "It will rain all evening tomorrow. Can I train inside instead?", "state": "done"}, {"role": "coach", "state": "done", "text": "Yes. Swap the run for **50 easy minutes on the trainer** at 143–158 W. It trains the same thing: your aerobic base. Keep the cadence around 90 and you'll be fresh for the weekend.",
            "card": {"summary": "Easy indoor ride instead of the run", "minutes": [430, 435], "items": [{"op": "replace", "date": str(tomorrow), "before": r, "after": s}]}, "pstate": "open"}]
    urllib.request.urlopen(urllib.request.Request(f"http://127.0.0.1:{port}/__chat", data=json.dumps({"add": msgs}).encode(), method="POST"), timeout=5).read()
for _ in range(50):
    try: chat(); break
    except OSError: time.sleep(.1)
print(f"Demo: http://localhost:{port}   (sign in with PIN 2468 to see notes, reports and the chat; Ctrl+C stops it)", flush=True)
try: srv.wait()
except KeyboardInterrupt: srv.terminate()
