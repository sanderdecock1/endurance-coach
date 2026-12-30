"""Let the coach work by itself. Windows: makes the tasks in Task Scheduler. macOS/Linux: prints the lines for `crontab -e` (not tested there).
  python install_tasks.py list | install [chat] [checkin] [report] | remove [chat] [checkin] [report]      without names: all of them
chat     the program behind the chat: at sign-in, and again every 10 minutes when it is not running
checkin  Sunday 18:00 a reminder when the form is empty, Sunday 20:00 plan the week
report   Monday 06:00 the weekly report
The computer has to be on (asleep is fine for checkin and report: Windows wakes it)."""
import os, shutil, subprocess, sys, tempfile
from datetime import datetime, timedelta
from pathlib import Path
from xml.sax.saxutils import escape
CODE = Path(__file__).resolve().parent; WIN = os.name == "nt"
JOBS = {"chat": [("Endurance Coach chat", "coachchat/live.sh run", None)],
        "checkin": [("Endurance Coach check-in reminder", "sunday_checkin.sh remind", ("Sunday", "18:00", 0)), ("Endurance Coach Sunday check-in", "sunday_checkin.sh plan --if-needed", ("Sunday", "20:00", 0))],
        "report": [("Endurance Coach weekly report", "weekly_report.sh", ("Monday", "06:00", 1))]}
def bash():
    for p in (os.environ.get("ProgramFiles", "C:/Program Files") + "/Git/bin/bash.exe", os.path.expandvars("%LOCALAPPDATA%/Programs/Git/bin/bash.exe")):
        if Path(p).exists(): return str(Path(p))
    raise SystemExit("Git Bash not found: install Git for Windows")
def xml(cmd, when):
    script, *rest = cmd.split(); arg = f'"{(CODE / script).as_posix()}" {" ".join(rest)}'.strip(); now = datetime.now()
    if when:
        at = f"{now:%Y-%m-%d}T{when[1]}:00"; trig = f"<CalendarTrigger><StartBoundary>{at}</StartBoundary><ScheduleByWeek><WeeksInterval>1</WeeksInterval><DaysOfWeek><{when[0]}/></DaysOfWeek></ScheduleByWeek></CalendarTrigger>"
    else:
        trig = f"<LogonTrigger><UserId>{escape(os.environ['USERDOMAIN'] + chr(92) + os.environ['USERNAME'])}</UserId></LogonTrigger><TimeTrigger><StartBoundary>{now + timedelta(minutes=1):%Y-%m-%dT%H:%M:%S}</StartBoundary><Repetition><Interval>PT10M</Interval></Repetition></TimeTrigger>"
    exe, args = str(Path(os.environ["SystemRoot"]) / "System32/conhost.exe"), f'--headless "{bash()}" {arg}'   # no window
    return f"""<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task"><Triggers>{trig}</Triggers>
<Principals><Principal id="A"><LogonType>InteractiveToken</LogonType><RunLevel>LeastPrivilege</RunLevel></Principal></Principals>
<Settings><MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy><DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries><StopIfGoingOnBatteries>false</StopIfGoingOnBatteries><StartWhenAvailable>true</StartWhenAvailable><WakeToRun>{"true" if when else "false"}</WakeToRun><ExecutionTimeLimit>{"PT3H" if when else "PT0S"}</ExecutionTimeLimit></Settings>
<Actions Context="A"><Exec><Command>{escape(exe)}</Command><Arguments>{escape(args)}</Arguments></Exec></Actions></Task>"""
def main():
    cmd, *names = sys.argv[1:] or ["list"]; names = names or list(JOBS)
    if cmd not in ("list", "install", "remove", "xml") or set(names) - set(JOBS): raise SystemExit(__doc__)
    for n in names:
        for name, c, when in JOBS[n]:
            if not WIN:
                path = f'{CODE}/{c}'; print(f"{when[1][3:]} {int(when[1][:2])} * * {when[2]} bash {path}" if when else f"*/10 * * * * bash {path}"); continue
            if cmd == "xml": print(xml(c, when)); continue
            if cmd == "install":
                f = Path(tempfile.mkdtemp()) / "task.xml"; f.write_text(xml(c, when), encoding="utf-16"); r = subprocess.run(["schtasks", "/create", "/tn", name, "/xml", str(f), "/f"], capture_output=True, text=True); shutil.rmtree(f.parent)
            elif cmd == "remove": r = subprocess.run(["schtasks", "/delete", "/tn", name, "/f"], capture_output=True, text=True)
            else: r = subprocess.run(["schtasks", "/query", "/tn", name], capture_output=True, text=True)
            print(f"{name}: {('on' if cmd == 'list' else 'ok') if r.returncode == 0 else ('off' if cmd == 'list' else r.stderr.strip())}")
if __name__ == "__main__": main()
