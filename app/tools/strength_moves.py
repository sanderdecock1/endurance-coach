"""Give every strength step the 3D exercises that belong to it (`moves`: catalogue ids). Used by build_dashboard.py.
Try a name: python strength_moves.py "Bench press" """
import json, os, re, sys
from pathlib import Path
T = Path(os.environ.get("COACH_ROOT") or Path.home() / ".training"); CODE = Path(__file__).resolve().parents[1]
LIST = {e["i"]: e["n"] for e in json.loads((CODE / "web_next" / "public" / "moves.json").read_text(encoding="utf-8"))["list"]}
_f = json.loads((T / "library" / "strength_moves.json").read_text(encoding="utf-8")); RULES, NOTES = _f["rules"], _f["notes"]
_unknown = [i for v in RULES.values() for i in v if i not in LIST]; assert not _unknown, f"strength_moves.json: not in the catalogue: {_unknown}"
EXACTLY = {n.lower(): i for i, n in LIST.items()}
# not an exercise of its own
SKIP = re.compile(r"^(warm|cool)[- ]?(up|down)|^stretch|^mobility|^rest$", re.I)
KIND = ["", "barbell", "dumbbell", "bodyweight", "machine", "cable", "kettlebell", "band", "banded"]  # which version when the name does not say; any other difference is not a match

def words(t):
    t = re.sub(r"\([^)]*\)", " ", t.lower()).replace("-", " ").replace("’", "'"); t = re.sub(r"\b(push|pull|chin|step|sit) up", r"\1up", t)
    return [w[:-1] if len(w) > 3 and w.endswith("s") and not w.endswith("ss") else w for w in re.findall(r"[a-z0-9']+", t)]

def by_name(t):
    w = words(t)
    if not w: return []
    full = [(i, words(n)) for i, n in LIST.items()]
    for i, n in full:
        if n == w: return [i]
    hits = []
    for i, n in full:
        extra = [q for q in n if q not in w]
        if set(w) <= set(n) and len(extra) <= 1 and all(q in KIND for q in extra): hits.append((KIND.index(extra[0]) if extra else 0, i))
    return [min(hits)[1]] if hits else []

def find(name):
    """-> (ids, note) for the name of one step, for example 'Pull-ups + push-ups'"""
    whole = name.strip().lower()
    if whole in EXACTLY and whole not in RULES: return [EXACTLY[whole]], ""  # also names with "/" or brackets
    ids, note = [], ""
    for part in re.split(r"\+|/(?=\s)|\bsuperset\b", re.sub(r"^[^:+]+:\s*", "", name)):
        p = part.strip().lower()
        if not p or SKIP.search(p): continue
        rule = max((r for r in RULES if r in p), key=len, default=None); exact = by_name(p)
        # the catalogue's own full name wins from a general rule ("incline dumbbell bench press" is not the flat bench press)
        got = exact if exact and (not rule or len(words(p)) > len(words(rule))) else RULES[rule] if rule else []
        ids += [i for i in got if i not in ids]
        if rule and rule in NOTES and got == RULES[rule]: note = NOTES[rule]
    return ids, note

def tag(steps, missing):
    for st in steps:
        if "repeat" in st: tag(st["steps"], missing); continue
        if st.get("moves"):
            bad = [i for i in st["moves"] if i not in LIST]; assert not bad, f"{st['name']}: not in the catalogue: {bad}"; continue
        ids, note = find(st.get("name", ""))
        if ids: st["moves"] = ids
        elif not SKIP.search(st.get("name", "")): missing.add(st.get("name", ""))
        if note: st["moves_note"] = note

if __name__ == "__main__":
    for n in sys.argv[1:]: i, note = find(n); print(f"{n}: {', '.join(f'{LIST[x]} ({x})' for x in i) or 'NOTHING FOUND'}{'  | ' + note if note else ''}")
