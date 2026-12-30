"""setup.py in an empty, made-up home folder with stand-ins for uv, claude and garmin-mcp. Your own files are not touched."""
import json, os, stat, subprocess, sys, tempfile
from pathlib import Path
REPO = Path(__file__).resolve().parents[1]; bad = 0; WIN = os.name == "nt"
def ok(n, c, more=""):
    global bad; bad += not c; print(("ok   " if c else "FAIL ") + n + ("" if c else f"  -> {more}"))
with tempfile.TemporaryDirectory(prefix="ec_home_") as h:
    H = Path(h); B = H / "bin"; B.mkdir(); log = H / "calls.txt"
    def stub(name, body_win, body_sh):
        p = B / (name + (".cmd" if WIN else "")); p.write_text("@echo off\r\n" + body_win if WIN else "#!/bin/sh\n" + body_sh); p.chmod(p.stat().st_mode | stat.S_IEXEC)
    stub("uv", f'echo uv %*>>"{log}"\r\necho @echo off>"{B}\\garmin-mcp.cmd"\r\nexit /b 0\r\n', f'echo "uv $*" >> "{log}"\nprintf "#!/bin/sh\\n" > "{B}/garmin-mcp"; chmod +x "{B}/garmin-mcp"\n')
    stub("claude", f'echo claude %*>>"{log}"\r\nif "%2"=="get" (if exist "{H}\\added" (exit /b 0) else (exit /b 1))\r\necho x>"{H}\\added"\r\nexit /b 0\r\n', f'echo "claude $*" >> "{log}"\nif [ "$2" = get ]; then [ -f "{H}/added" ]; exit $?; fi\ntouch "{H}/added"\n')
    keep = [p for p in os.environ["PATH"].split(os.pathsep) if not any((Path(p) / f).exists() for f in ("claude.exe", "claude.cmd", "claude", "uv.exe", "uv", "garmin-mcp.exe", "garmin-mcp"))]
    env = {**os.environ, "HOME": h, "USERPROFILE": h, "PATH": os.pathsep.join([str(B), *keep]), "PYTHONUTF8": "1"}
    go = lambda *a: subprocess.run([sys.executable, str(REPO / "setup.py"), *a], env=env, capture_output=True, text=True, encoding="utf-8")
    T = H / ".training"
    r = go("--check"); ok("--check works before anything is there and makes nothing", r.returncode == 0 and not T.exists(), r.stdout + r.stderr)
    r = go(); ok("first run", r.returncode == 0, r.stdout + r.stderr); calls = log.read_text()
    ok("Garmin tool: fixed version", "uv tool install" in calls and "garmin_mcp@a2ca5fc" in calls, calls); ok("Garmin tool added for this user, without the dangerous tools", "mcp add --scope user garmin" in calls and "delete_activity" in calls, calls)
    need = [T / p for p in ("config.json", "plans/sessions.json", "plans/season_outline.json", "metrics/daily_load.csv", "tools/env.sh", "tools/coachchat/bridge.py", "web/schema.sql", "web/wrangler.template.toml", "web_next/public/index.html", "library/swim_drills.json", "dashboard/index.html", "coaching_notes.md")] + [H / ".claude/skills/adaptive-endurance-coach/SKILL.md"]
    ok("everything is in place", all(p.exists() for p in need), [str(p) for p in need if not p.exists()]); topic = (T / "tools/ntfy_topic.txt").read_text(); ok("push address is random", len(topic) > 20)
    (T / "config.json").write_text('{"name": "Mine"}'); (T / "plans/sessions.json").write_text('{"days": [1]}'); (T / "tools/pool_check.py").write_text("# my own version"); (T / "web/wrangler.toml").write_text("mine")
    n = log.read_text().count("tool install"); r = go(); ok("second run", r.returncode == 0, r.stdout + r.stderr)
    ok("settings, plan and database id are left alone", json.loads((T / "config.json").read_text())["name"] == "Mine" and "[1]" in (T / "plans/sessions.json").read_text() and (T / "web/wrangler.toml").read_text() == "mine" and (T / "tools/ntfy_topic.txt").read_text() == topic)
    ok("a changed tool is replaced, with a backup", "my own" not in (T / "tools/pool_check.py").read_text() and any("my own" in p.read_text() for p in (T / "backups").rglob("pool_check.py"))); ok("nothing is installed twice", log.read_text().count("tool install") == n)
    (T / ".endurance-coach.json").unlink(); (T / "tools/pool_check.py").write_text("# someone else"); r = go(); ok("a coach that is not ours is refused", r.returncode == 2 and (T / "tools/pool_check.py").read_text() == "# someone else", r.stdout)
    # what you type yourself: checked and saved in the made-up home, never shown
    sys.path.insert(0, str(REPO)); sys.dont_write_bytecode = True; import contextlib, io, setup as S; S.ROOT = T; said = iter(["12", "12345678", "87654321", "12345678", "12345678"]); S.getpass.getpass = lambda *_: next(said); buf = io.StringIO()
    with contextlib.redirect_stdout(buf): rc = S.step("pin")
    ok("PIN: too short and not the same are refused, the good one is saved and not shown", rc == 0 and (T / "secrets/coach_pin.txt").read_text() == "12345678" and "12345678" not in buf.getvalue())
    S.getpass.getpass = lambda *_: "wrong"; S.subprocess = type("X", (), {"run": staticmethod(lambda *a, **k: None)})
    with contextlib.redirect_stdout(io.StringIO()): rc = S.step("claude-token")
    ok("a wrong Claude token is not saved", rc == 1 and not (T / "secrets/claude_token.txt").exists())
print("setup:", "all fine" if not bad else f"{bad} failed"); sys.exit(bool(bad))
