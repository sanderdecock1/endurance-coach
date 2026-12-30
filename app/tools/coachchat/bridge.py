"""The coach program on the PC: takes messages from the chat on the site, lets Claude Code answer, and carries out the changes that the athlete taps.
It only makes outgoing connections. Claude can read the training data and Garmin; it cannot run commands, write files or change Garmin.
  python bridge.py            keep running
  python bridge.py --once     handle what is waiting, then stop
Settings (environment): COACH_ROOT data folder, COACH_SITE address, COACH_MODEL, COACH_CLAUDE (stand-in for tests), COACH_DEPLOY (command that publishes the site), COACH_PUBLIC (the published files, to see when they are there)."""
import ctypes, json, os, re, shlex, shutil, socket, subprocess, sys, threading, time, urllib.request, uuid
from datetime import datetime, timedelta
from pathlib import Path
import courses, engine as X
C, ROOT, CHAT, HERE = X.C, X.ROOT, X.CHAT, X.HERE
MODEL, LIMIT_S = os.environ.get("COACH_MODEL", "sonnet"), 420
READ = "get_activities get_activities_by_date get_activities_fordate get_activity get_activity_splits get_activity_hr_in_timezones get_activity_power_in_timezones get_activity_weather get_hrv_data get_hrv_trend get_sleep_data get_sleep_summary get_sleep_summary_range get_rhr_day get_body_battery get_stress_summary get_training_readiness get_morning_training_readiness get_training_status get_training_load_balance get_training_load_trend get_recovery_time_remaining get_scheduled_workouts get_workout_by_id get_cycling_ftp get_lactate_threshold get_race_predictions".split()
NOTES = {"mcp__garmin__": "Looking at your Garmin data", "mcp__coach__week": "Looking at your week", "mcp__coach__routes": "Looking for a route", "mcp__coach__propose_change": "Checking the workout against your limits", "Read": "Reading your training notes", "Grep": "Reading your training notes", "Glob": "Reading your training notes"}
def say(*a): print(f"{datetime.now():%d/%m %H:%M:%S}", *a, flush=True)
def awake(on):   # the PC may not fall asleep in the middle of an answer
    if os.name == "nt": ctypes.windll.kernel32.SetThreadExecutionState(0x80000001 if on else 0x80000000)
def reply(i, **k):
    for n in range(4):
        try: return X.site("PUT", f"/api/coach/reply/{i}", k)
        except Exception as e:
            if n == 3: raise
            say("reply again:", e); time.sleep(1 + 2 * n)

def prompt(job, ex, new):
    now = datetime.now(); t = now.date().isoformat(); m = X.monday(t); a = X.week_facts(m, ex, now, said=job["text"]); b = X.week_facts(C.plus(m, 7), ex, now, said=job["text"]); th = a["thresholds"]
    full = (t, C.plus(t, 1)); body = "\n\n".join([X.brief(a, full), X.brief(b, full), "Thresholds: " + json.dumps(th)]); f = CHAT / "sent.json"; sent = C.rd(f, {})
    sent_at = datetime.fromisoformat(job["sent"].replace("Z", "+00:00")).astimezone(); late = (now.astimezone() - sent_at).total_seconds() > 900
    facts = [f"Now: {X.nice(t)} {now:%Y}, {now:%H:%M}." + (f" This message was sent at {sent_at:%A %H:%M}; your PC was off, so answer for the time it is now." if late else ""), X.weather()]
    if job.get("view"): facts.append(f"On the athlete's screen: {job['view']} (#day-<date>.<n> is a workout, counted from 0 on that day).")
    facts.append(body if new or sent.get(job["conv"]) != body else "The plan and the limits are the same as at the last message.")
    C.wr(f, {job["conv"]: body}); return "<facts>\n" + "\n\n".join(facts) + "\n</facts>\n\nThe athlete's message:\n" + job["text"]

def claude_cmd(d, sid, new):
    g = f"mcp__garmin__"; r = str(ROOT).replace("\\", "/"); r = "//" + r[0].lower() + r[2:] if r[1:2] == ":" else r   # permission rules write C:/x as //c/x
    C.wr(d / "mcp.json", {"mcpServers": {"coach": {"command": sys.executable, "args": [str(HERE / "mcp_server.py")], "env": {"COACH_ROOT": str(ROOT), "COACH_JOB": str(d), "PYTHONUTF8": "1"}}, "garmin": {"command": shutil.which("garmin-mcp") or str(Path.home() / ".local/bin/garmin-mcp"), "args": [], "env": {"GARMIN_ENABLED_TOOLS": ",".join(READ)}}}})   # only these load: safer, and far fewer tokens per chat
    text = (HERE / "prompt.md").read_text(encoding="utf-8"); loops = (ROOT / "routes/routes-run.json").exists()   # the part about routes only when there are routes
    text = re.sub(r"<routes>\n(.*?)</routes>\n", lambda m: m[1] if loops else "", text, flags=re.S); (CHAT / "prompt.md").write_text(C.settings.fill(text), encoding="utf-8")
    ok = [f"Read({r}/{p})" for p in ("*.md", "plans/**", "reports/**", "library/**", "race_plans/**", "progress_reviews/**", "metrics/**")] + ["mcp__coach__week", "mcp__coach__propose_change", "mcp__coach__routes"] + [g + t for t in READ]
    exe = shlex.split(os.environ["COACH_CLAUDE"]) if os.environ.get("COACH_CLAUDE") else [shutil.which("claude") or str(Path.home() / ".local/bin/claude")]
    return [*exe, "-p", "--model", MODEL, "--output-format", "stream-json", "--verbose", "--include-partial-messages", "--system-prompt-file", str(CHAT / "prompt.md"), "--tools", "Read,Grep,Glob", "--strict-mcp-config", "--mcp-config", str(d / "mcp.json"),
            "--setting-sources", "project", "--permission-mode", "dontAsk", "--allowedTools", *ok, "--disallowedTools", f"Read({r}/secrets/**)", "--max-turns", "30", "--session-id" if new else "--resume", sid]

def run(cmd, text, on_text, on_note):
    """one turn of Claude Code: (final text, error or None)"""
    env = {k: v for k, v in os.environ.items() if not k.startswith(("CLAUDECODE", "CLAUDE_CODE_"))}; tok = ROOT / "secrets/claude_token.txt"
    if tok.exists() and tok.stat().st_size: env["CLAUDE_CODE_OAUTH_TOKEN"] = tok.read_text().strip()   # the same sign-in as the Sunday check-in
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, cwd=CHAT, env=env, text=True, encoding="utf-8", errors="replace", creationflags=0x08000000 if os.name == "nt" else 0)
    err = []; threading.Thread(target=lambda: err.extend(p.stderr), daemon=True).start(); over = threading.Timer(LIMIT_S, p.kill); over.start(); cur, last, res = "", 0, None
    p.stdin.write(text); p.stdin.close()
    try:
        for line in p.stdout:
            try: e = json.loads(line)
            except ValueError: continue
            if e.get("type") == "stream_event":
                v = e["event"]
                if v.get("type") == "message_start": cur = ""
                elif v.get("type") == "content_block_start" and v["content_block"].get("type") == "tool_use": n = v["content_block"]["name"]; on_note(next((t for k, t in NOTES.items() if n.startswith(k)), "Thinking"))
                elif v.get("type") == "content_block_delta" and v["delta"].get("type") == "text_delta":
                    cur += v["delta"]["text"]
                    if time.time() - last > .7: last = time.time(); on_text(cur)
            elif e.get("type") == "result": res = e
    finally: over.cancel(); p.stdout.close(); p.wait(); 
    if res and not res.get("is_error") and res.get("result"): say(f"  {res.get('num_turns')} turns, {res.get('duration_ms', 0) / 1000:.0f} s, denied: {[x.get('tool_name') for x in res.get('permission_denials', [])]}"); return res["result"], None
    return None, (str(res.get("result") or res.get("errors") or res.get("subtype")) if res else f"exit {p.returncode}: " + "".join(err)[-400:])

def answer(job):
    i, d = job["id"], CHAT / f"jobs/{job['id']}"; d.mkdir(parents=True, exist_ok=True); C.wr(d / "job.json", job); say(f"message {i}")
    ex = X.site("GET", f"/api/export?since={C.plus(datetime.now().date().isoformat(), -28)}"); C.wr(d / "export.json", ex); ses = C.rd(CHAT / "sessions.json", {}); sid = ses.get(job["conv"])
    state = {"text": "", "note": "Reading your message"}
    def show(**k):
        state.update(k)
        try: X.site("PUT", f"/api/coach/reply/{i}", {**k, "state": "working"}, timeout=10)
        except Exception as e: say("  progress not sent:", e)
    for new in ([False, True] if sid else [True]):   # a conversation that Claude no longer has starts again
        if new: sid = str(uuid.uuid4())
        text, err = run(claude_cmd(d, sid, new), prompt(job, ex, new), lambda t: show(text=t, note=None), lambda n: show(text="", note=n))
        if text or not re.search(r"No conversation found|session", str(err), re.I) or new: break
    if not text:
        say("  FAILED:", err); limit = re.search(r"limit", str(err), re.I); sign = re.search(r"401|authenticat|/login|OAuth", str(err), re.I)
        return reply(i, state="error", note=None, text="My Claude limit is used up for now. " + (re.search(r"resets[^.\n]*", str(err)) or [""])[0] if limit else "I can't sign in to Claude on your PC. Run `claude setup-token` there and save the new token." if sign else "Something went wrong on your PC while I was answering. Please send it again.")
    ses[job["conv"]] = sid; C.wr(CHAT / "sessions.json", dict(list(ses.items())[-20:])); p = C.rd(d / "proposal.json")
    reply(i, state="done", note=None, text=text.strip(), **({"card": p["card"], "pstate": "open"} if p else {})); say("  answered" + (" with a proposal" if p else ""))

def deploy():
    X.rebuild(); cmd = os.environ.get("COACH_DEPLOY")
    if cmd: subprocess.run(shlex.split(cmd), check=True, timeout=300, stdout=subprocess.DEVNULL, creationflags=0x08000000 if os.name == "nt" else 0)
    pub = os.environ.get("COACH_PUBLIC"); good = 0   # the new files need some seconds to reach every server: only then is it done
    for n in range(40 if pub else 0):
        try: good = good + 1 if all(urllib.request.urlopen(urllib.request.Request(f"{X.SITE}/{f}?{time.time()}", headers={"user-agent": "coach-pc", "authorization": "Bearer " + X.KEY.read_text().strip()}), timeout=10).read() == (Path(pub) / f).read_bytes() for f in ("data.js", "season.js")) else 0
        except Exception: good = 0
        if good == 3: return say(f"  site shows it after {n + 1} checks")
        time.sleep(1)

def change(job):
    i = job["id"]; p = C.rd(CHAT / f"jobs/{i}/proposal.json"); say(f"change {i}"); lock = ROOT / "proposals/.lock"; lock.parent.mkdir(exist_ok=True)
    if not p: return reply(i, pstate="failed", note="I can't find this proposal any more. Ask me again.")
    for n in range(30):   # the Sunday check-in uses the same lock
        try: lock.mkdir(); break
        except FileExistsError:
            if n == 29: return reply(i, pstate="failed", note="The weekly check-in is busy with your plan. Try again in a few minutes.")
            time.sleep(2)
    try:
        reply(i, note="Putting it on Garmin"); ex = X.site("GET", f"/api/export?since={C.plus(datetime.now().date().isoformat(), -28)}")
        try: warn = X.apply(p["prop"], p["mark"], ex, say=say, asked=p["text"])
        except ValueError as e: say("  not used:", e); return reply(i, pstate="failed", note=str(e))
        except X.GarminError as e: say("  FAILED:", repr(e)); return reply(i, pstate="failed", note="Garmin didn't take the change, so your plan stays as it was. Try again later.")
        reply(i, note="On Garmin. Updating your dashboard")
        try: deploy()
        except Exception as e: say("  site not updated:", repr(e)); warn.append("The change is made, but the dashboard still shows the old plan.")
        reply(i, pstate="applied", note=" ".join(warn) or None); say("  done", warn)
    finally: lock.rmdir()

def course(job):   # a route for the watch or the bike computer
    say(f"route {job['id']}: {job['name']}")
    try: st, note = courses.deliver(job, say)
    except Exception as e: say("ERROR", repr(e)); st, note = "failed", "Something went wrong on your PC. Try again."
    for n in range(4):
        try: return X.site("PUT", f"/api/coach/course/{job['id']}", {"state": st, "note": note})
        except Exception as e: say("route result again:", e); time.sleep(1 + 2 * n)

def main():
    one = socket.socket()
    try: one.bind(("127.0.0.1", 47811 if X.LIVE else 47812)); one.listen(1)
    except OSError: say("already running"); return
    CHAT.mkdir(exist_ok=True); once = "--once" in sys.argv; hello = False; wait = 1
    for old in (CHAT / "jobs").glob("*"):   # private messages and data do not pile up
        if old.stat().st_mtime < time.time() - 30 * 86400: shutil.rmtree(old, ignore_errors=True)
    say("coach program started", "(live)" if X.LIVE else "(test copy, stand-in for Garmin)", X.SITE)
    while True:
        try:
            if not hello: X.site("POST", "/api/coach/hello", {}); hello = True
            job = X.site("GET", f"/api/coach/next?wait={0 if once else 8}")["job"]; wait = 1
        except Exception as e: say("site not reachable:", e); time.sleep(wait); wait = min(60, wait * 2); continue
        if not job:
            if once: return
            continue
        awake(True); stop = threading.Event()
        def beat():   # a long answer still counts as "online"
            while not stop.wait(25):
                try: X.site("POST", "/api/coach/beat", {})
                except Exception: pass
        threading.Thread(target=beat, daemon=True).start()
        try: {"message": answer, "apply": change, "course": course}[job["kind"]](job)
        except Exception as e:
            say("ERROR", repr(e))
            try: reply(job["id"], **({"state": "error", "note": None, "text": "Something went wrong on your PC while I was answering. Please send it again."} if job["kind"] == "message" else {"pstate": "failed", "note": "Something went wrong during this change. Check your plan and Garmin before you ask again."}))
            except Exception as e2: say("could not report it:", repr(e2))
        finally: stop.set(); awake(False)
if __name__ == "__main__": sys.stdout.reconfigure(encoding="utf-8", errors="replace"); main()
