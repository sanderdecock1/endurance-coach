"""Collect ~/.training/reports/*.md into dashboard/reports.js (all weeks, newest first).
Each report starts with front matter:
---
title: Week report — 7 Dec → 14 Dec
headline: one line for the phone notification
---
"""
import json, os, re
from pathlib import Path

ROOT = Path(os.environ.get("COACH_ROOT") or Path.home() / ".training")
out = []
for f in sorted((ROOT / "reports").glob("????-??-??.md"), reverse=True):
    txt = f.read_text(encoding="utf-8")
    meta, body = {}, txt
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n", txt, re.S)
    if m:
        body = txt[m.end():]
        for line in m.group(1).splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                meta[k.strip().lower()] = v.strip()
    out.append({"date": f.stem, "title": meta.get("title", f"Week report {f.stem}"),
                "headline": meta.get("headline", ""), "md": body.strip()})
(ROOT / "dashboard" / "reports.js").write_text("window.REPORTS = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
(ROOT / "dashboard" / "reports.json").write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")   # goes to the private store of the site (site_push.sh)
print(f"reports.js: {len(out)} report(s)")
if out:
    print("HEADLINE=" + out[0]["headline"])
