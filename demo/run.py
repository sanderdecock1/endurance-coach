"""See the dashboard with an invented athlete:  python demo/run.py   then open http://localhost:8791 (PIN 2468). Needs Python and Node. Stop with Ctrl+C. Someone who only runs: python demo/run.py --runner"""
import json, os, shutil, subprocess, sys, time, urllib.request
from pathlib import Path
import make_demo
args = [a for a in sys.argv[1:] if a[:2] != "--"]; port = args[0] if args else "8791"; runner = "--runner" in sys.argv; node = shutil.which("node")
if not node: raise SystemExit("Node.js 18 or newer is needed: https://nodejs.org/")
out = make_demo.make(Path(__file__).resolve().parent / (".data-runner" if runner else ".data"), runner=runner)   # a new athlete without history: make_demo.py --fresh
srv = subprocess.Popen([node, str(make_demo.APP / "web_next/tools/serve_test.js"), str(out / "snapshot"), port, str(out / "site")], env={**os.environ, "ROUTES": str(out / "routes")})
def chat():
    msgs = make_demo.talk(out, runner)
    urllib.request.urlopen(urllib.request.Request(f"http://127.0.0.1:{port}/__chat", data=json.dumps({"add": msgs}).encode(), method="POST"), timeout=5).read()
for _ in range(50):
    try: chat(); break
    except OSError: time.sleep(.1)
print(f"Demo: http://localhost:{port}   (sign in with PIN 2468 to see notes, reports and the chat; Ctrl+C stops it)", flush=True)
try: srv.wait()
except KeyboardInterrupt: srv.terminate()
