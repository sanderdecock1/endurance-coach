# Routes from home (optional)
One-lap loops from the front door for every run (3-32 km) and ride (20-180 km). The site picks three that fit the workout. The rules are in `web_next/public/route-pick.js`; the coach in the chat uses the same ones through `pick_cli.js`. Without the files below the site simply has no routes.

**Privacy:** the result files hold your home address. They go to your site. That is fine while the site needs the PIN (`"public": false`, the default). Don't make routes for a public site.

## What you need, all in `~/.training/routes/`
| File | What | How |
|---|---|---|
| `home.json` | `{"lat": 50.1234, "lon": 4.1234}` | your front door |
| `tracks.json` | GPS lines of past runs and rides, so loops prefer roads you know: read `make_routes.py` for the shape. An empty list works too | your coach can make it from Garmin (read only) |
| `places.json` | towns and villages with names, for the names of the loops | OpenStreetMap (Overpass) |
| `light.json` | street lights and unlit roads | `python get_light.py` |
| `brouter/` | BRouter 1.7.x, a portable Java 11 or newer, and the map tile(s) of your area from brouter.de/brouter/segments4 | free download |
| `starts.json` | optional: other starting points for runs, `[{"id": "park", "name": "City park", "lat": 0, "lon": 0}]`. An id is 2 to 20 lowercase letters | you |

Then `python make_routes.py run` (half a minute) and `python make_routes.py bike` (about 4 minutes), `python make_routes.py run --from=park` for another start, and `bash ~/.training/tools/deploy_web.sh`.

Ask your coach: "Set up the routes from tools/routes/README.md". It was made for Belgium; the road rules work elsewhere, but look at the first loops with care.

## How it works
- **Headlamp** (`dk`, metres from-to): marked unlit in OpenStreetMap, or a path/track, or outside the built-up area, and no known lamp or lit road there. An estimate; lamps that switch off at night are not in it.
- Loops: a ring of points in 15 directions, half of them on roads used before; spurs cut; refused when more than 13% (bike 7%) is ridden twice, on private roads, steps, or (bike) unpaved and cobbled. Traffic lights weigh heavily on the bike.
- The map in the browser comes from openfreemap.org (free, no key). MapLibre 5 on purpose: version 6 needs a very new browser.
- Sending a loop to a watch or bike computer goes through the chat program on your computer (`coachchat/courses.py`); the course on Garmin is private.
