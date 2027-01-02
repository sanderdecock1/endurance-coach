#!/usr/bin/env python3
"""Endurance Coach: the mechanical part of the setup. Safe to run again; it is also how you update.

  python setup.py            install everything that needs no account: Garmin tool, coach skill, ~/.training with the dashboard and tools
  python setup.py --check    only look: what is there, what is still to do (changes nothing)
  python setup.py --window <step>   open a window of its own where you type something that must not go through a chat:
                             login (Garmin, then the coach starts), pin, cloudflare, garmin-site, claude-token,
                             garmin-cloud (the coach in the cloud, docs/cloud.md)
  python setup.py --force    also take over a ~/.training that was not made by this script (its code is backed up first)

It never changes your training data: files that exist in ~/.training/{config.json,plans,metrics,...} stay as they are.
Things that need you (the Garmin login, a Cloudflare account) are in SETUP.md. Only the Python standard library is used."""
import argparse, filecmp, getpass, json, os, secrets, shlex, shutil, subprocess, sys, tempfile, urllib.request
from datetime import datetime
from pathlib import Path

REPO = Path(__file__).resolve().parent; HOME = Path.home(); ROOT = HOME / ".training"; SKILL = HOME / ".claude/skills/adaptive-endurance-coach"; MARK = ROOT / ".endurance-coach.json"
# A fixed version of the Garmin tool, so an update of somebody else's project never lands on your computer by itself.
GARMIN = "git+https://github.com/Taxuspt/garmin_mcp@a2ca5fcac34524b83814fe2fcf3d479f8a75983f"
CURL = "curl_cffi==0.15.0"   # its network part, which it takes at the newest version by itself: 0.18.0 often could not find Garmin
WRANGLER = "wrangler@4.50.0"   # also runs on Node.js 20 to 23, where the newest one stops
PROFILE = {"GARMIN_TOOL_PROFILE": "health,activities,workouts,training", "GARMIN_DISABLED_TOOLS": "delete_activity,delete_course,upload_course,delete_weigh_ins,create_manual_activity"}
CODE = ("tools", "web", "web_next"); KEEP = {"wrangler.toml", "ntfy_topic.txt", "workers_subdomain.txt"}   # made on this computer, never replaced
WIN = os.name == "nt"

def run(*cmd, **k):
    exe = shutil.which(cmd[0])
    if not exe: return None
    return subprocess.run([exe, *cmd[1:]], capture_output=True, text=True, encoding="utf-8", errors="replace", **k)
def garmin_exe(): return shutil.which("garmin-mcp") or next((str(p) for p in (HOME / ".local/bin/garmin-mcp.exe", HOME / ".local/bin/garmin-mcp") if p.exists()), None)
def git_bash(): return not WIN or any(Path(os.path.expandvars(p)).exists() for p in ("%ProgramFiles%/Git/bin/bash.exe", "%LOCALAPPDATA%/Programs/Git/bin/bash.exe"))
def node_ok():
    r = run("node", "--version"); return bool(r and r.returncode == 0 and int(r.stdout.strip().lstrip("v").split(".")[0]) >= 18)
def full(p): return p.exists() and p.stat().st_size > 0
def same(a, b): return b.exists() and filecmp.cmp(a, b, shallow=False)

def tools():
    """(name, is there, needed now, how to get it)"""
    return [("Python 3.10 or newer", sys.version_info >= (3, 10), True, "winget install Python.Python.3.12" if WIN else "https://www.python.org/downloads/"),
            ("git", bool(shutil.which("git")), True, "winget install Git.Git" if WIN else "https://git-scm.com/downloads"),
            ("Claude Code", bool(shutil.which("claude")), True, "https://code.claude.com/docs"),
            ("uv", bool(shutil.which("uv")), True, "winget install astral-sh.uv" if WIN else "https://docs.astral.sh/uv/getting-started/installation/"),
            ("Git Bash", git_bash(), False, "winget install Git.Git"),
            ("Node.js 18 or newer (online dashboard)", node_ok(), False, "winget install OpenJS.NodeJS.LTS" if WIN else "https://nodejs.org/")]

def copy_code(stamp):
    """tools, web and web_next from the repo; a file you changed yourself goes to backups first"""
    n = moved = 0; old = json.loads(MARK.read_text(encoding="utf-8")).get("files", {}) if MARK.exists() else {}; files = {}
    for d in CODE:
        for f in sorted((REPO / "app" / d).rglob("*")):
            if not f.is_file() or "__pycache__" in f.parts or "node_modules" in f.parts: continue
            rel = f.relative_to(REPO / "app"); to = ROOT / rel; files[rel.as_posix()] = f.stat().st_size
            if rel.name in KEEP or same(f, to): continue
            if to.exists(): b = ROOT / "backups" / stamp / rel; b.parent.mkdir(parents=True, exist_ok=True); shutil.copy2(to, b); moved += 1
            to.parent.mkdir(parents=True, exist_ok=True); shutil.copy2(f, to); n += 1
    return n, moved, files

def install(force):
    missing = [t for t in tools() if t[2] and not t[1]]
    if missing: print("Install these first, then run setup.py again:"); [print(f"  - {t[0]}: {t[3]}") for t in missing]; return 1
    if ROOT.exists() and any((ROOT / d).exists() for d in CODE) and not MARK.exists() and not force:
        print(f"{ROOT} already holds a coach that was not made by this script. Nothing was changed.\nLook at what is in it. With --force its code is replaced (a backup is kept in {ROOT / 'backups'}); training data always stays."); return 2
    stamp = f"{datetime.now():%Y%m%d-%H%M%S}"
    # 1 the Garmin tool
    if garmin_exe(): print("ok   Garmin tool is there")
    else:
        print("...  installing the Garmin tool (a minute or so)"); r = run("uv", "tool", "install", "--python", "3.12", "--with", CURL, GARMIN)
        if r.returncode or not garmin_exe(): print(r.stderr[-1500:]); print("FAIL the Garmin tool did not install"); return 1
        print("ok   Garmin tool installed")
    # 2 tell Claude Code about it
    if run("claude", "mcp", "get", "garmin").returncode == 0: print("ok   Claude Code knows the Garmin tool")
    else:
        r = run("claude", "mcp", "add", "--scope", "user", "garmin", *[x for k, v in PROFILE.items() for x in ("-e", f"{k}={v}")], "--", garmin_exe())
        if r.returncode: print(r.stderr or r.stdout); print("FAIL could not add the Garmin tool to Claude Code"); return 1
        print("ok   Garmin tool added to Claude Code (restart Claude Code to use it)")
    # 3 the coach
    src = REPO / "skills/adaptive-endurance-coach"; changed = [f for f in src.rglob("*") if f.is_file() and "__pycache__" not in f.parts and not same(f, SKILL / f.relative_to(src))]
    if changed and SKILL.exists(): shutil.copytree(SKILL, ROOT / "backups" / stamp / "skill", ignore=shutil.ignore_patterns("__pycache__"))
    for f in changed: to = SKILL / f.relative_to(src); to.parent.mkdir(parents=True, exist_ok=True); shutil.copy2(f, to)
    print(f"ok   coach skill in {SKILL}" + (f" ({len(changed)} files new)" if changed else ""))
    # 4 ~/.training
    for d in ("plans", "race_plans", "conversations", "progress_reviews", "metrics", "dashboard", "library", "proposals", "reports", "secrets", "routes"): (ROOT / d).mkdir(parents=True, exist_ok=True)
    if not WIN: (ROOT / "secrets").chmod(0o700)
    n, moved, files = copy_code(stamp); print(f"ok   dashboard and tools in {ROOT}: {n} files new" + (f", {moved} older ones kept in backups/{stamp}" if moved else ""))
    made = []
    for base, sub in ((REPO / "templates", ""), (REPO / "app/library", "library")):
        for f in base.rglob("*"):
            to = ROOT / sub / f.relative_to(base)
            if f.is_file() and not to.exists(): to.parent.mkdir(parents=True, exist_ok=True); shutil.copy2(f, to); made.append(to.name)
    if not (ROOT / "dashboard/index.html").exists(): shutil.copy2(src / "assets/dashboard/index.html", ROOT / "dashboard/index.html")
    if not (ROOT / "coaching_notes.md").exists(): (ROOT / "coaching_notes.md").write_text("# Coaching notes\n", encoding="utf-8")
    t = ROOT / "tools/ntfy_topic.txt"
    if not t.exists(): t.write_text("coach-" + secrets.token_hex(9), encoding="utf-8")   # nobody can guess it, so nobody else reads the messages
    MARK.write_text(json.dumps({"installed": stamp, "repo": str(REPO), "files": files}, indent=1), encoding="utf-8")
    print(f"ok   empty plan and settings: {', '.join(made) if made else 'all there, left alone'}"); print(); return check()

def state():
    c = json.loads((ROOT / "config.json").read_text(encoding="utf-8")) if full(ROOT / "config.json") else {}; p = json.loads((ROOT / "plans/sessions.json").read_text(encoding="utf-8")) if full(ROOT / "plans/sessions.json") else {}; S = ROOT / "secrets"
    mcp = run("claude", "mcp", "get", "garmin")
    return [("basis", "Garmin tool installed", bool(garmin_exe()), "python setup.py"), ("basis", "Garmin tool in Claude Code", bool(mcp and mcp.returncode == 0), "python setup.py"), ("basis", "coach skill installed", (SKILL / "SKILL.md").exists(), "python setup.py"), ("basis", "~/.training made", MARK.exists(), "python setup.py"),
            ("basis", "signed in to Garmin", full(HOME / ".garminconnect/garmin_tokens.json") or full(HOME / ".garminconnect/oauth2_token.json"), "python setup.py --window login"),
            ("basis", "onboarding with the coach", bool(c.get("name") and p.get("days")), "in a new Claude Code session: \"Coach, let's do my onboarding\""),
            ("online", "Cloudflare token", full(S / "cloudflare_token.txt"), "python setup.py --window cloudflare"), ("online", "PIN for the site", full(S / "coach_pin.txt"), "python setup.py --window pin"), ("online", "Garmin login of the site", full(S / "garmin_server/garmin_tokens.json"), "python setup.py --window garmin-site"), ("online", "dashboard published", full(ROOT / "tools/workers_subdomain.txt"), "bash ~/.training/tools/deploy_web.sh"),
            ("auto", "long-lived Claude sign-in", full(S / "claude_token.txt"), "python setup.py --window claude-token")]
def check():
    names = {"basis": "The coach", "online": "Online dashboard (optional, free)", "auto": "Working by itself (optional)"}; last = None
    print("Programs"); [print(f"  [{'x' if ok else ' '}] {n}" + ("" if ok else f"   -> {how}")) for n, ok, _, how in tools()]
    for part, n, ok, how in state():
        if part != last: print(names[part]); last = part
        print(f"  [{'x' if ok else ' '}] {n}" + ("" if ok else f"   -> {how}"))
    return 0

# ---- things that only you type, in a window of their own: they never pass through Claude
STEPS = ("login", "pin", "cloudflare", "garmin-site", "claude-token", "garmin-cloud")
def window(step):
    cmd = [sys.executable, str(Path(__file__).resolve()), "--step", step]; line = " ".join(shlex.quote(c) for c in cmd)
    env = {k: v for k, v in os.environ.items() if not k.startswith(("CLAUDECODE", "CLAUDE_CODE_"))}   # so Claude Code can start there as a normal new session
    try:
        if WIN: subprocess.Popen(cmd, cwd=REPO, env=env, creationflags=subprocess.CREATE_NEW_CONSOLE)
        elif sys.platform == "darwin": subprocess.run(["osascript", "-e", f'tell application "Terminal" to do script {json.dumps("cd " + shlex.quote(str(REPO)) + " && " + line)}', "-e", 'tell application "Terminal" to activate'], check=True, capture_output=True)
        else:
            term = next((t for t in (["gnome-terminal", "--"], ["konsole", "-e"], ["x-terminal-emulator", "-e"]) if shutil.which(t[0])), None)
            if not term: raise OSError("no terminal program found")
            subprocess.Popen([*term, *cmd], cwd=REPO, env=env)
        print(f"A new window is open for: {step}. Continue there.")
    except (OSError, subprocess.CalledProcessError) as e: print(f"Could not open a window ({e}). Run this yourself in a terminal:\n  {line}"); return 1
    return 0
def save(name, text):
    f = ROOT / "secrets" / name; f.parent.mkdir(parents=True, exist_ok=True); f.write_text(text, encoding="utf-8")
    if not WIN: f.chmod(0o600)
    print("Saved. Go back to Claude Code and say: done"); return 0
def garmin_login(*a):
    if not garmin_exe() and shutil.which("uv"): return subprocess.run([shutil.which("uv"), "tool", "run", "--python", "3.12", "--from", GARMIN, "--with", CURL, "garmin-mcp-auth", *a]).returncode   # the coach in the cloud: used once, nothing is installed
    exe = Path(garmin_exe() or "garmin-mcp"); return subprocess.run([str(exe.with_name("garmin-mcp-auth" + exe.suffix)), *a]).returncode
def step(name):
    if name == "login":
        print("Sign in to Garmin Connect. Your password goes to Garmin only.\n")
        if garmin_login(): print("\nThat did not work. Try again: python setup.py --window login"); return 1
        print("\nSigned in. Your coach starts now."); return subprocess.run([shutil.which("claude"), "Continue with step 3 of SETUP.md: my onboarding with the coach."], cwd=REPO).returncode
    if name == "garmin-site":
        print("One more Garmin sign-in, only for your online dashboard. It needs its own, or the two would push each other out.\n"); (ROOT / "secrets/garmin_server").mkdir(parents=True, exist_ok=True)
        rc = garmin_login("--token-path", str(ROOT / "secrets/garmin_server"), "--force-reauth"); print("Go back to Claude Code and say: done" if not rc else "That did not work, try again."); return rc
    if name == "garmin-cloud":   # the coach in the cloud: the sign-in goes straight from this computer into the vault of your own Cloudflare
        npx = shutil.which("npx")
        if not npx or not (garmin_exe() or shutil.which("uv")): print(("Node.js (https://nodejs.org/)" if not npx else "uv (https://docs.astral.sh/uv/)") + " is missing. Install it and try again."); return 1
        with tempfile.TemporaryDirectory() as d:   # Cloudflare first: a Garmin sign-in is scarce, so it only starts when the rest works
            wr = lambda *a, **k: subprocess.run([npx, "--yes", WRANGLER, *a], cwd=d, text=True, **k).returncode
            print("1 of 2. A browser opens for Cloudflare. Sign in and allow it.\n")
            if wr("login") or wr("secret", "list", "--name", "coach", stdout=subprocess.DEVNULL): print("Cloudflare did not let you in, or it has no Worker called coach. Garmin was not asked for anything. Try again."); return 1
            print("\n2 of 2. Sign in to Garmin Connect. Your password goes to Garmin only.\n")
            if garmin_login("--token-path", d, "--force-reauth"): print("That did not work. Wait a while before you try again."); return 1
            t = json.loads((Path(d) / "garmin_tokens.json").read_text(encoding="utf-8")); seed = json.dumps({k: t[k] for k in ("di_token", "di_refresh_token", "di_client_id")})
            while wr("secret", "put", "GARMIN_TOKENS_SEED", "--name", "coach", input=seed):
                if input("\nCloudflare did not take it. The Garmin sign-in is still here as long as this window is open. Press Enter to try again, or type stop: ").strip().lower() == "stop": return 1
        print("\nDone. Your coach in the cloud reads Garmin within five minutes."); return 0
    if name == "pin":
        while True:
            a = getpass.getpass("Choose a PIN for your dashboard, 6 to 12 digits (you will not see it while typing): ").strip()
            if not (a.isascii() and a.isdigit() and 6 <= len(a) <= 12): print("6 to 12 digits, please."); continue
            if getpass.getpass("Once more: ").strip() == a: return save("coach_pin.txt", a)
            print("Not the same. Again.")
    if name == "cloudflare":
        t = getpass.getpass("Paste the Cloudflare token and press Enter (you will not see it): ").strip()
        try: good = json.load(urllib.request.urlopen(urllib.request.Request("https://api.cloudflare.com/client/v4/user/tokens/verify", headers={"Authorization": "Bearer " + t, "user-agent": "coach-setup"}), timeout=20))["result"]["status"] == "active"
        except Exception as e: good = False; print("Cloudflare says no:", e)
        if not good: print("This token does not work. Nothing was saved."); return 1
        return save("cloudflare_token.txt", t)
    print("A browser opens. Sign in, and copy the token that is shown here afterwards.\n"); subprocess.run([shutil.which("claude"), "setup-token"])
    t = getpass.getpass("\nPaste the token and press Enter (you will not see it): ").strip()
    if not t.startswith("sk-ant-"): print("That is not a Claude token. Nothing was saved."); return 1
    return save("claude_token.txt", t)

if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument("--check", action="store_true"); a.add_argument("--force", action="store_true"); a.add_argument("--window", choices=STEPS); a.add_argument("--step", choices=STEPS, help=argparse.SUPPRESS); a = a.parse_args()
    if a.step:
        try: rc = step(a.step)
        except KeyboardInterrupt: rc = 1
        if a.step != "login" or rc: input("\nPress Enter to close this window.")
        sys.exit(rc)
    sys.exit(window(a.window) if a.window else check() if a.check else install(a.force))
