"""A route from the dashboard to the athlete's watch (run) or bike computer (ride), as a private Garmin course.
This file can do three things on Garmin: list the devices, make a private course, send it to a device. It never changes or removes anything there.
A data folder other than ~/.training gets a stand-in, unless COACH_COURSES=garmin."""
import io, json, math, os
from xml.sax.saxutils import escape
import engine as X
C, CHAT = X.C, X.CHAT; REAL = X.LIVE or os.environ.get("COACH_COURSES") == "garmin"; KIND = {"run": ("running", 1), "bike": ("road_biking", 10)}

def points(r):
    """the polyline of the route as [lat, lon, height], a point at least every 30 m"""
    Q, i, la, lo = [], 0, 0, 0; s = r["p"]
    def num():
        nonlocal i; v = sh = 0
        while True:
            b = ord(s[i]) - 63; i += 1; v |= (b & 31) << sh; sh += 5
            if b < 32: return ~(v >> 1) if v & 1 else v >> 1
    while i < len(s): la += num(); lo += num(); Q.append((la / 1e5, lo / 1e5))
    d = lambda a, b: math.hypot((a[0] - b[0]) * 111200, (a[1] - b[1]) * 111320 * math.cos(math.radians(a[0]))); out, at = [Q[0]], [0.0]
    for a, b in zip(Q, Q[1:]):
        L = d(a, b); n = max(1, math.ceil(L / 30)); base = at[-1]
        for k in range(1, n + 1): out.append((a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)); at.append(base + L * k / n)
    z = r["z"]
    def high(f): v = f * (len(z) - 1); j = min(len(z) - 2, int(v)); return z[j] + (z[j + 1] - z[j]) * (v - j)
    return [(p[0], p[1], high(m / at[-1])) for p, m in zip(out, at)]
def gpx(r, name): return ('<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Coach" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>' + escape(name) + "</name><trkseg>" + "".join(f'<trkpt lat="{a:.6f}" lon="{b:.6f}"><ele>{h:.1f}</ele></trkpt>' for a, b, h in points(r)) + "</trkseg></trk></gpx>").encode()

class Garmin:
    def __init__(s): s.g = C.login(); s.c = s.g.client
    def devices(s): return [{"id": d["deviceId"], "name": d.get("productDisplayName") or "device", "bike": "DEDICATED_BIKE_COMPUTER" in (d.get("deviceCategories") or [])} for d in s.g.get_devices() if d.get("courseCapable") and d.get("deviceStatus") == "active"]
    def there(s, cid):
        try: return bool(s.g.connectapi(f"/course-service/course/{cid}"))
        except Exception as e:
            if "404" in str(e): return False
            raise
    def read(s, r, name):   # Garmin reads the file; nothing is saved yet. It drops the heights, so they are put back
        o = s.c.post("connectapi", "/course-service/course/import", files={"file": ("route.gpx", io.BytesIO(gpx(r, name)), "application/gpx+xml")}, api=True); P, Q = points(r), o["geoPoints"]
        for i, q in enumerate(Q): q["elevation"] = round(P[round(i * (len(P) - 1) / max(1, len(Q) - 1))][2], 1)
        return o
    def make(s, r, name, sport):
        from garmin_mcp.courses import _build_course_payload
        p = _build_course_payload(s.read(r, name), course_name=name, activity_type_id=KIND[sport][1]); assert p["rulePK"] == 2, "not private"
        p.update(elevationGainMeter=float(r["up"]), elevationLossMeter=float(r["up"])); return s.c.post("connectapi", "/course-service/course", json=p, api=True)["courseId"]
    def send(s, cid, name, dev): s.c.post("connectapi", "/device-service/devicemessage/messages", json=[{"deviceId": dev["id"], "messageUrl": f"course-service/course/fit/{cid}/{dev['id']}?elevation=true", "messageType": "courses", "messageName": name, "groupName": None, "priority": 1, "fileType": "FIT", "metaDataId": cid}], api=True)
class StandIn:
    """for tests; FAKE_COURSE=make|send lets that step fail"""
    def __init__(s): s.f = CHAT / "courses_standin.json"; s.d = C.rd(s.f) or {"courses": {}, "sent": []}; s.no = os.environ.get("FAKE_COURSE")
    def devices(s): return [{"id": 1, "name": "Forerunner 265", "bike": False}, {"id": 2, "name": "Edge 540", "bike": True}]
    def there(s, cid): return str(cid) in s.d["courses"]
    def make(s, r, name, sport):
        if s.no == "make": raise RuntimeError("stand-in: no")
        n = 9000 + len(s.d["courses"]); s.d["courses"][str(n)] = {"name": name, "sport": sport, "points": len(points(r))}; C.wr(s.f, s.d); return n
    def send(s, cid, name, dev):
        if s.no == "send": raise RuntimeError("stand-in: no")
        s.d["sent"].append([cid, dev["name"], name]); C.wr(s.f, s.d)

def deliver(job, say=print):
    """(state, note): done + the device, saved = on Garmin but not sent, failed = nothing there. The same route with the same name is made once"""
    r, name, sport = job["route"], job["name"], job["sport"]; f = CHAT / "courses.json"; had = C.rd(f) or {}; key = f"{r['id']}|{name}"; cid = None
    try:
        G = (Garmin if REAL else StandIn)(); cid = had.get(key)
        if cid and not G.there(cid): cid = None
        if not cid: cid = G.make(r, name, sport); had[key] = cid; C.wr(f, had)
    except Exception as e: say("  course FAILED:", repr(e)[:400]); return "failed", "Garmin didn't take the route. Try again later, or use the GPX file."
    try:
        D = [d for d in G.devices() if d["bike"] == (sport == "bike")]; assert D, "no device for " + sport
        for d in D: G.send(cid, name, d)
    except Exception as e: say("  course", cid, "saved, not sent:", repr(e)[:400]); return "saved", None
    say("  course", cid, "sent to", [d["name"] for d in D]); return "done", " and ".join(d["name"] for d in D)
