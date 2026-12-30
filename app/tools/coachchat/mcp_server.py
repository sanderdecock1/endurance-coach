"""The tools the coach has in the chat, next to reading Garmin: look at a week, and propose a change.
propose_change only checks and shows a card. It has no way to change the plan or Garmin. Runs with the Garmin tool's Python (it has mcp)."""
import json, os, shutil, subprocess, sys
from pathlib import Path
import engine as X
from mcp.server.fastmcp import FastMCP
JOB = Path(os.environ["COACH_JOB"]); job = X.C.rd(JOB / "job.json"); M = FastMCP("coach")
facts = lambda mon: X.week_facts(X.monday(mon), X.C.rd(JOB / "export.json"), said=job["text"])

@M.tool()
def week(date: str) -> str:
    """Everything about the week of this date (YYYY-MM-DD): every session with all its steps and key, limits, recovery, pain, pool hours, the check-in form and notes."""
    c = facts(date); return json.dumps({k: c[k] for k in ("week", "today", "sports", "suggested_week", "planned_now", "limits", "recovery", "recovery_signs", "pain", "pool", "form", "session_notes", "phase", "hours_range", "thresholds")}, ensure_ascii=False)

@M.tool()
def propose_change(week: str, summary: str, reason: str, changes: list[dict]) -> str:
    """Show the athlete a card with a change of the plan and a button "Use this". It is checked first; when a limit is broken you get the list back: fix it and call again.
    week: any date in the week that changes. summary: one line (10-140 characters) for the card, no health data. reason: private, for the coaching log.
    changes: [{"op": "replace", "key": "2027-01-06:run:0", "session": {...}} | {"op": "remove", "key": "..."} | {"op": "add", "date": "YYYY-MM-DD", "session": {...}} | {"op": "move", "key": "...", "to": "YYYY-MM-DD"}]. The session format is in your instructions."""
    c = facts(week); prop = {"week": c["week"], "summary": summary, "reason": reason, "changes": changes}; card, _, _, E = X.check(prop, c)
    if E: return "NOT shown. Fix this and call propose_change again:\n- " + "\n- ".join(E)
    X.C.wr(JOB / "proposal.json", {"prop": prop, "card": card, "mark": X.mark(prop, c), "text": job["text"]})
    return "The card is ready and appears under your answer, with the full workout and a button. Nothing has changed yet: it goes into the plan and onto Garmin only when the athlete taps the button. Do not repeat the steps of the workout in your answer."

@M.tool()
def routes(sport: str, km: float, wish: str = "", start: str = "home") -> str:
    """Three one-lap loops outdoors, from the front door or, for runs only, from another starting point. start: home, or an id from the list of starting points in your instructions; rides always start at home. sport: run or bike. km: run 3-32, bike 20-180. wish: empty = a mix that fits an easy workout, or flat, hilly, known (familiar roads), new, quiet.
    Gives the page with these loops on a map. unlit_km = kilometres without street lights (runs only)."""
    if sport not in ("run", "bike") or wish not in ("", "flat", "hilly", "known", "new", "quiet"): return "sport is run or bike; wish is empty, flat, hilly, known, new or quiet."
    ids = [s["id"] for s in X.C.rd(X.ROOT / "routes/routes-starts.json", [{"id": "home"}])]
    if start not in ids or (sport == "bike" and start != "home"): return f"start is one of {', '.join(ids)} for a run, and home for a ride."
    lo, hi = (3, 32) if sport == "run" else (20, 180); km = max(lo, min(hi, float(km)))
    node = shutil.which("node") or "C:/Program Files/nodejs/node.exe"; r = subprocess.run([node, str(Path(__file__).resolve().parents[1] / "routes/pick_cli.js"), str(X.ROOT / "routes"), sport, str(km), wish, start], capture_output=True, text=True, encoding="utf-8", timeout=30, stdin=subprocess.DEVNULL)
    return r.stdout.strip() if r.returncode == 0 else "The routes can't be read right now."

if __name__ == "__main__": M.run()
